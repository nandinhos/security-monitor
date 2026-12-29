<?php

namespace App\Services;

use App\Models\CveAlert;
use App\Models\MonitoredProject;
use App\Models\ScanRun;
use App\Notifications\CriticalCveAlertNotification;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Throwable;

class WorkspaceScannerService
{
    /** @var list<string> */
    private const SKIP_DIRS = [
        'node_modules', 'vendor', '.git', '.venv', 'venv', 'env', '__pycache__',
        'storage', 'cache', 'dist', 'build', '.next', '.nuxt', 'target', 'coverage',
        'public', 'bootstrap', 'tmp', 'logs',
    ];

    /** @var list<string> */
    private const LOCKFILES = [
        'composer.lock', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock',
        'bun.lockb', 'bun.lock', 'poetry.lock', 'uv.lock', 'Cargo.lock', 'go.sum', 'Gemfile.lock',
    ];

    public function scan(string $trigger = 'manual', bool $notify = false, ?string $basePath = null): ScanRun
    {
        $root = rtrim($basePath ?? (string) config('sentinel.projects_path', '/monitored-projects'), '/');

        $run = ScanRun::create([
            'trigger' => $trigger,
            'status' => 'running',
            'started_at' => now(),
        ]);

        if (! File::isDirectory($root)) {
            $run->update([
                'status' => 'failed',
                'summary' => "Diretório não encontrado: {$root}. Configure SENTINEL_HOST_PROJECTS_PATH no .env e recrie o container.",
                'finished_at' => now(),
            ]);

            return $run;
        }

        if (! is_readable($root)) {
            $run->update([
                'status' => 'failed',
                'summary' => "Sem permissão de leitura em {$root}. Verifique as permissões da pasta montada em modo :ro.",
                'finished_at' => now(),
            ]);

            return $run;
        }

        try {
            $dirs = collect(File::directories($root))
                ->filter(fn (string $dir) => ! str_starts_with(basename($dir), '.'))
                ->sort()
                ->values();

            $classifiedCount = 0;
            $alertsFound = 0;
            $newAlerts = collect();

            foreach ($dirs as $dir) {
                $info = $this->inspectProject($dir);
                if (! empty($info['stacks'])) {
                    $classifiedCount++;
                }

                $project = MonitoredProject::updateOrCreate(
                    ['slug' => Str::slug($info['name']) ?: md5($dir)],
                    [
                        'name' => $info['name'],
                        'path' => $dir,
                        'stacks' => $info['stacks'],
                        'primary_versions' => $info['versions'],
                        'docker_images' => $info['docker_images'],
                        'lockfiles_count' => $info['lockfiles_count'],
                        'last_scanned_at' => now(),
                    ],
                );

                $projectAlerts = $this->evaluateAdvisories($project, $info['versions'], $info['docker_images']);
                $hasCritical = false;
                $activeExternalIds = [];

                foreach ($projectAlerts as $payload) {
                    $alertsFound++;
                    $activeExternalIds[] = $payload['external_id'];
                    if ($payload['severity'] === 'critical') {
                        $hasCritical = true;
                    }

                    $alert = CveAlert::firstOrNew([
                        'monitored_project_id' => $project->id,
                        'external_id' => $payload['external_id'],
                    ]);

                    $isNew = ! $alert->exists;
                    $wasResolved = $alert->exists && $alert->status === 'resolved';
                    $alert->fill($payload);
                    if ($isNew || $wasResolved) {
                        $alert->status = 'open';
                    }
                    $alert->save();

                    if ($wasResolved) {
                        $this->appendExperienceLog('REABERTO (REGRESSÃO)', $project->name, $alert->external_id, "{$alert->package_name} ({$alert->detected_version})");
                    }

                    if ($isNew && $alert->status === 'open') {
                        $newAlerts->push($alert->loadMissing('project'));
                    }
                }

                // Resolução automática verificada pela varredura real (evita falso positivo manual)
                $staleQuery = CveAlert::query()
                    ->where('monitored_project_id', $project->id)
                    ->where('status', '!=', 'resolved');

                if (! empty($activeExternalIds)) {
                    $staleQuery->whereNotIn('external_id', $activeExternalIds);
                }

                $resolvedAlerts = $staleQuery->get();
                foreach ($resolvedAlerts as $resolved) {
                    $resolved->update(['status' => 'resolved']);
                    $this->appendExperienceLog(
                        'RESOLVIDO VIA VARREDURA',
                        $project->name,
                        $resolved->external_id,
                        "{$resolved->package_name} (alvo: {$resolved->fixed_version})",
                    );
                }

                $project->update(['has_critical' => $hasCritical]);
            }

            $emailsSent = 0;
            if ($notify) {
                $emailsSent = $this->sendNotifications($run, $newAlerts);
            }

            $run->update([
                'projects_scanned' => $dirs->count(),
                'projects_classified' => $classifiedCount,
                'alerts_found' => $alertsFound,
                'new_alerts' => $newAlerts->count(),
                'emails_sent' => $emailsSent,
                'status' => 'completed',
                'summary' => sprintf(
                    'Varredura concluída: %d diretórios (%d classificados), %d alertas ativos (%d novos).',
                    $dirs->count(),
                    $classifiedCount,
                    $alertsFound,
                    $newAlerts->count(),
                ),
                'finished_at' => now(),
            ]);
        } catch (Throwable $e) {
            $run->update([
                'status' => 'failed',
                'summary' => $e->getMessage(),
                'finished_at' => now(),
            ]);

            throw $e;
        }

        return $run;
    }

    /**
     * @return array{name: string, stacks: list<string>, versions: array<string, string>, docker_images: list<string>, lockfiles_count: int}
     */
    private function inspectProject(string $projectDir): array
    {
        $stacks = [];
        $versions = [];
        $dockerImages = [];
        $lockfilesCount = 0;

        foreach ($this->collectScanDirs($projectDir, 0) as $dir) {
            foreach (self::LOCKFILES as $lockfile) {
                if (File::exists("{$dir}/{$lockfile}")) {
                    $lockfilesCount++;
                }
            }

            $composerPath = "{$dir}/composer.json";
            if (File::exists($composerPath)) {
                $stacks['PHP'] = true;
                $data = $this->readJson($composerPath);
                $reqs = array_merge($data['require'] ?? [], $data['require-dev'] ?? []);
                foreach (['php', 'laravel/framework', 'livewire/livewire', 'filament/filament', 'symfony/http-kernel'] as $pkg) {
                    if (isset($reqs[$pkg]) && is_string($reqs[$pkg]) && ! isset($versions[$pkg])) {
                        $versions[$pkg] = $reqs[$pkg];
                    }
                }
                if (isset($reqs['laravel/framework'])) {
                    $stacks['Laravel'] = true;
                }
                if (isset($reqs['livewire/livewire'])) {
                    $stacks['Livewire'] = true;
                }
                if (isset($reqs['filament/filament'])) {
                    $stacks['Filament'] = true;
                }
            }

            $packagePath = "{$dir}/package.json";
            if (File::exists($packagePath)) {
                $stacks['Node/JS'] = true;
                $data = $this->readJson($packagePath);
                $deps = array_merge($data['dependencies'] ?? [], $data['devDependencies'] ?? []);
                foreach (['react', 'next', 'vue', 'tailwindcss', 'vite', 'typescript'] as $pkg) {
                    if (isset($deps[$pkg]) && is_string($deps[$pkg]) && ! isset($versions[$pkg])) {
                        $versions[$pkg] = $deps[$pkg];
                    }
                }
                if (isset($deps['react'])) {
                    $stacks['React'] = true;
                }
                if (isset($deps['next'])) {
                    $stacks['Next.js'] = true;
                }
                if (isset($deps['vue'])) {
                    $stacks['Vue'] = true;
                }
                if (isset($deps['tailwindcss'])) {
                    $stacks['TailwindCSS'] = true;
                }
            }

            if (File::exists("{$dir}/pyproject.toml") || File::exists("{$dir}/requirements.txt")) {
                $stacks['Python'] = true;
            }
            if (File::exists("{$dir}/go.mod")) {
                $stacks['Go'] = true;
            }
            if (File::exists("{$dir}/Cargo.toml")) {
                $stacks['Rust'] = true;
            }

            foreach (['Dockerfile', 'compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml'] as $df) {
                $path = "{$dir}/{$df}";
                if (File::exists($path)) {
                    $stacks['Docker'] = true;
                    $content = (string) File::get($path);
                    if (preg_match_all('/^\s*(?:FROM|image:)\s+([^\s#]+)/im', $content, $matches)) {
                        foreach ($matches[1] as $img) {
                            $clean = trim($img, "'\"");
                            if ($clean !== '' && ! str_starts_with($clean, '$') && strtolower($clean) !== 'scratch') {
                                $dockerImages[$clean] = true;
                            }
                        }
                    }
                }
            }
        }

        return [
            'name' => basename($projectDir),
            'stacks' => array_values(array_keys($stacks)),
            'versions' => $versions,
            'docker_images' => array_values(array_keys($dockerImages)),
            'lockfiles_count' => $lockfilesCount,
        ];
    }

    /** @return list<string> */
    private function collectScanDirs(string $dir, int $depth): array
    {
        $result = [$dir];
        if ($depth >= 2 || ! File::isDirectory($dir)) {
            return $result;
        }

        foreach (File::directories($dir) as $sub) {
            $name = basename($sub);
            if (str_starts_with($name, '.') || in_array($name, self::SKIP_DIRS, true)) {
                continue;
            }
            array_push($result, ...$this->collectScanDirs($sub, $depth + 1));
        }

        return $result;
    }

    /** @return array<string, mixed> */
    private function readJson(string $path): array
    {
        try {
            $decoded = json_decode((string) File::get($path), true, 32, JSON_THROW_ON_ERROR);

            return is_array($decoded) ? $decoded : [];
        } catch (Throwable) {
            return [];
        }
    }

    /**
     * Avalia regras determinísticas de segurança baseadas nos advisories coletados via Firecrawl MCP.
     *
     * @param  array<string, string>  $versions
     * @param  list<string>  $dockerImages
     * @return list<array<string, mixed>>
     */
    private function evaluateAdvisories(MonitoredProject $project, array $versions, array $dockerImages): array
    {
        $alerts = [];

        $next = $versions['next'] ?? null;
        if ($next && preg_match('/^[\^~]?((14|15)\.[0-9.]+)/', $next, $m)) {
            $alerts[] = [
                'external_id' => 'CVE-2025-55182',
                'stack' => 'Next.js',
                'package_name' => 'next',
                'detected_version' => $next,
                'fixed_version' => '15.1.9+ / 16.x',
                'severity' => 'critical',
                'cvss_score' => 10.0,
                'title' => "Next.js {$next} potencialmente exposto ao React2Shell",
                'summary' => "O projeto {$project->name} declara next ({$next}). Verifique o lockfile e atualize manualmente para versão corrigida contra RCE no protocolo RSC.",
                'remediation_command' => 'npm install next@latest react@latest react-dom@latest',
                'source_url' => 'https://github.com/advisories/GHSA-9qr9-h5gf-34mp',
            ];
        }

        $livewire = $versions['livewire/livewire'] ?? null;
        if ($livewire && preg_match('/^[\^~]?4\.(3|4)/', $livewire)) {
            $alerts[] = [
                'external_id' => 'GHSA-cj62-livewire-4',
                'stack' => 'Livewire',
                'package_name' => 'livewire/livewire',
                'detected_version' => $livewire,
                'fixed_version' => '4.4.14',
                'severity' => 'critical',
                'cvss_score' => 9.8,
                'title' => "Livewire {$livewire} requer revisão para patch 4.4.14",
                'summary' => "O projeto {$project->name} usa Livewire {$livewire}. Versões 4.3.2–4.4.13 possuem RCE sem login em componentes com WithPagination.",
                'remediation_command' => 'composer update livewire/livewire:^4.4.14',
                'source_url' => 'https://erroneo.us/security/briefs/livewire-pagination-unauthenticated-rce-ghsa-cj62',
            ];
        }

        $laravel = $versions['laravel/framework'] ?? null;
        if ($laravel && preg_match('/^[\^~]?11\./', $laravel)) {
            $alerts[] = [
                'external_id' => 'LARAVEL-11-EOL-ADVISORIES',
                'stack' => 'Laravel',
                'package_name' => 'laravel/framework',
                'detected_version' => $laravel,
                'fixed_version' => '12.77.0+ / 13.46.0+',
                'severity' => 'high',
                'cvss_score' => 8.1,
                'title' => "Laravel {$laravel} fora da linha com correções de 2026",
                'summary' => "O projeto {$project->name} declara laravel/framework {$laravel}. Planeje upgrade manual para 12.77+ ou 13.46+.",
                'remediation_command' => 'composer require laravel/framework:^12.77',
                'source_url' => 'https://shakewell.agency/blog/laravel-security-advisories-2026',
            ];
        }

        $php = $versions['php'] ?? null;
        if ($php && preg_match('/>=\s*(5|7)\./', $php)) {
            $alerts[] = [
                'external_id' => 'PHP-LEGACY-EOL',
                'stack' => 'PHP',
                'package_name' => 'php',
                'detected_version' => $php,
                'fixed_version' => '8.3.36+ / 8.4.27+ / 8.5.12+',
                'severity' => 'critical',
                'cvss_score' => 9.2,
                'title' => "Requisito PHP legado ({$php}) sem suporte de segurança",
                'summary' => "O projeto {$project->name} declara php {$php}. Revise a compatibilidade e migre manualmente para um branch suportado.",
                'remediation_command' => 'php -v',
                'source_url' => 'https://laravel.com/forge/docs/knowledge-base/php-security-release-october-2026',
            ];
        }

        $filament = $versions['filament/filament'] ?? null;
        if ($filament && preg_match('/^[\^~]?(4\.[0-9]|5\.[0-6])(\.|$)/', $filament)) {
            $alerts[] = [
                'external_id' => 'CVE-2026-48500',
                'stack' => 'Filament',
                'package_name' => 'filament/filament',
                'detected_version' => $filament,
                'fixed_version' => '4.17.1+ / 5.12.1+',
                'severity' => 'medium',
                'cvss_score' => 6.5,
                'title' => "Filament {$filament} abaixo da faixa recomendada",
                'summary' => "O projeto {$project->name} declara filament/filament {$filament}. Confirme no composer.lock se está em 4.17.1+ ou 5.12.1+.",
                'remediation_command' => 'composer update filament/filament',
                'source_url' => 'https://github.com/filamentphp/filament/security/advisories/GHSA-qv43-q4qj-j3gv',
            ];
        }

        return $alerts;
    }

    /** @param Collection<int, CveAlert> $newAlerts */
    private function sendNotifications(ScanRun $run, Collection $newAlerts): int
    {
        $minSev = (string) config('sentinel.min_notify_severity', 'high');
        $allowed = $minSev === 'critical' ? ['critical'] : ['critical', 'high'];

        $toNotify = $newAlerts
            ->filter(fn (CveAlert $a) => in_array($a->severity, $allowed, true) && $a->notified_at === null)
            ->values();

        if ($toNotify->isEmpty()) {
            return 0;
        }

        $recipient = (string) config('sentinel.alert_email');
        if ($recipient === '') {
            return 0;
        }

        Notification::route('mail', $recipient)
            ->notify(new CriticalCveAlertNotification($run, $toNotify));

        CveAlert::whereIn('id', $toNotify->pluck('id'))->update(['notified_at' => now()]);

        return 1;
    }

    private function appendExperienceLog(string $event, string $projectName, string $externalId, string $detail): void
    {
        if (app()->environment('testing')) {
            return;
        }

        $logPath = base_path('docs/experience.md');
        if (! File::exists($logPath)) {
            return;
        }

        $timestamp = now()->utc()->toIso8601String();
        $line = "| {$timestamp} | {$event} | {$projectName} | `{$externalId}` | {$detail} |\n";

        file_put_contents($logPath, $line, FILE_APPEND | LOCK_EX);
    }
}
