<?php

namespace App\Http\Controllers;

use App\Models\CveAlert;
use App\Models\MonitoredProject;
use App\Models\ScanRun;
use App\Services\WorkspaceScannerService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $projects = MonitoredProject::query()
            ->withCount([
                'alerts as open_alerts_count' => fn ($q) => $q->where('status', '!=', 'resolved'),
                'alerts as resolved_alerts_count' => fn ($q) => $q->where('status', 'resolved'),
            ])
            ->orderByDesc('has_critical')
            ->orderByDesc('open_alerts_count')
            ->orderBy('name')
            ->get();

        $countStack = fn (array $needles) => $projects->filter(
            fn (MonitoredProject $p) => count(array_intersect($p->stacks ?? [], $needles)) > 0
        )->count();

        $alerts = CveAlert::query()
            ->with('project:id,name')
            ->orderByRaw("CASE status WHEN 'open' THEN 0 WHEN 'acknowledged' THEN 1 ELSE 2 END")
            ->orderByRaw("CASE severity WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END")
            ->orderByDesc('cvss_score')
            ->get()
            ->map(fn (CveAlert $a) => [
                'id' => $a->id,
                'external_id' => $a->external_id,
                'project_name' => $a->project?->name ?? 'Host local',
                'stack' => $a->stack,
                'package_name' => $a->package_name,
                'detected_version' => $a->detected_version,
                'fixed_version' => $a->fixed_version,
                'severity' => $a->severity,
                'cvss_score' => $a->cvss_score,
                'title' => $a->title,
                'summary' => $a->summary,
                'remediation_command' => $a->remediation_command,
                'source_url' => $a->source_url,
                'status' => $a->status,
                'notified_at' => $a->notified_at?->toIso8601String(),
            ]);

        $stackVersions = [];
        foreach ($projects as $project) {
            foreach ($project->primary_versions ?? [] as $pkg => $ver) {
                $key = "{$pkg}|{$ver}";
                if (! isset($stackVersions[$key])) {
                    $stackVersions[$key] = [
                        'package' => $pkg,
                        'version' => $ver,
                        'count' => 0,
                        'at_risk_projects' => 0,
                    ];
                }
                $stackVersions[$key]['count']++;
                if ($project->open_alerts_count > 0) {
                    $stackVersions[$key]['at_risk_projects']++;
                }
            }
        }
        usort($stackVersions, fn (array $a, array $b) => $b['count'] <=> $a['count']);

        $projectRows = $projects
            ->filter(fn (MonitoredProject $p) => ! empty($p->stacks))
            ->values()
            ->map(fn (MonitoredProject $p) => [
                'id' => $p->id,
                'name' => $p->name,
                'stacks' => $p->stacks ?? [],
                'primary_versions' => $p->primary_versions ?? [],
                'docker_images' => $p->docker_images ?? [],
                'has_critical' => $p->has_critical,
                'open_alerts_count' => $p->open_alerts_count,
                'resolved_alerts_count' => $p->resolved_alerts_count,
                'last_scanned_at' => $p->last_scanned_at?->diffForHumans(),
            ]);

        $lastRun = ScanRun::query()->latest('id')->first();

        return Inertia::render('dashboard', [
            'stats' => [
                'total_dirs' => $projects->count(),
                'classified' => $projectRows->count(),
                'laravel' => $countStack(['Laravel']),
                'react_next' => $countStack(['React', 'Next.js']),
                'docker' => $countStack(['Docker']),
                'critical_open' => $alerts->where('severity', 'critical')->where('status', 'open')->count(),
            ],
            'alerts' => $alerts->values(),
            'projects' => $projectRows,
            'stackVersions' => array_slice(array_values($stackVersions), 0, 24),
            'lastRun' => $lastRun ? [
                'status' => $lastRun->status,
                'summary' => $lastRun->summary,
                'emails_sent' => $lastRun->emails_sent,
                'finished_at' => $lastRun->finished_at?->diffForHumans(),
            ] : null,
            'mailpitUrl' => 'http://localhost:'.env('FORWARD_MAILPIT_DASHBOARD_PORT', 13825),
        ]);
    }

    public function scan(WorkspaceScannerService $scanner): RedirectResponse
    {
        $run = $scanner->scan(trigger: 'manual', notify: true);

        return back()->with('status', $run->summary);
    }

    public function updateAlert(Request $request, CveAlert $alert): RedirectResponse
    {
        // Somente a varredura real pode marcar como 'resolved' (impede falso positivo manual)
        $validated = $request->validate([
            'status' => ['required', 'in:open,acknowledged'],
        ]);

        $alert->update(['status' => $validated['status']]);

        return back()->with('status', "Status de triagem do alerta {$alert->external_id} atualizado.");
    }
}
