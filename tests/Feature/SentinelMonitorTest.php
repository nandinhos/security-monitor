<?php

namespace Tests\Feature;

use App\Models\CveAlert;
use App\Models\User;
use App\Notifications\CriticalCveAlertNotification;
use App\Services\WorkspaceScannerService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class SentinelMonitorTest extends TestCase
{
    use RefreshDatabase;

    public function test_unauthenticated_users_are_redirected_to_login(): void
    {
        $this->get('/')->assertRedirect(route('login'));
        $this->get('/dashboard')->assertRedirect(route('login'));
        $this->post('/scans')->assertRedirect(route('login'));
        $this->get('/settings/profile')->assertRedirect(route('login'));
    }

    public function test_scanner_detects_deduplicates_notifies_once_and_auto_resolves_after_fix(): void
    {
        Notification::fake();

        $tmpDir = storage_path('framework/testing/mock-projects');
        File::deleteDirectory($tmpDir);
        File::makeDirectory("{$tmpDir}/app-next", 0755, true);
        File::makeDirectory("{$tmpDir}/app-livewire", 0755, true);

        File::put("{$tmpDir}/app-next/package.json", json_encode([
            'dependencies' => ['next' => '14.2.0', 'react' => '^18.3.0'],
        ]));
        File::put("{$tmpDir}/app-livewire/composer.json", json_encode([
            'require' => ['php' => '^8.4', 'laravel/framework' => '^12.0', 'livewire/livewire' => '^4.4'],
        ]));

        $scanner = app(WorkspaceScannerService::class);
        $firstRun = $scanner->scan(trigger: 'test', notify: true, basePath: $tmpDir);

        $this->assertSame('completed', $firstRun->status);
        $this->assertSame(2, $firstRun->projects_scanned);
        $this->assertSame(2, $firstRun->new_alerts);
        $this->assertSame(1, $firstRun->emails_sent);

        Notification::assertSentOnDemandTimes(CriticalCveAlertNotification::class, 1);

        // Segunda execução não duplica alertas nem reenvia e-mail
        $secondRun = $scanner->scan(trigger: 'test', notify: true, basePath: $tmpDir);
        $this->assertSame(0, $secondRun->new_alerts);
        $this->assertSame(0, $secondRun->emails_sent);
        $this->assertDatabaseCount('cve_alerts', 2);

        // Simula atualização manual real do next para 16.2.0 -> varredura deve marcar como resolved automaticamente
        File::put("{$tmpDir}/app-next/package.json", json_encode([
            'dependencies' => ['next' => '16.2.0', 'react' => '^19.2.0'],
        ]));
        $scanner->scan(trigger: 'test', notify: false, basePath: $tmpDir);

        $this->assertSame('resolved', CveAlert::where('external_id', 'CVE-2025-55182')->firstOrFail()->status);
        $this->assertSame('open', CveAlert::where('external_id', 'GHSA-cj62-livewire-4')->firstOrFail()->status);

        File::deleteDirectory($tmpDir);
    }

    public function test_authenticated_user_cannot_manually_mark_alert_resolved(): void
    {
        $user = User::factory()->create();
        $alert = CveAlert::create([
            'external_id' => 'CVE-2025-55182',
            'stack' => 'Next.js',
            'package_name' => 'next',
            'severity' => 'critical',
            'cvss_score' => 10.0,
            'title' => 'Teste RCE',
            'summary' => 'Resumo de teste',
            'status' => 'open',
        ]);

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertOk();

        // Impede falso positivo: 'resolved' manual é rejeitado
        $this->actingAs($user)
            ->patch(route('alerts.update', $alert), ['status' => 'resolved'])
            ->assertSessionHasErrors('status');

        $this->assertSame('open', $alert->fresh()->status);

        // 'acknowledged' continua permitido para triagem
        $this->actingAs($user)
            ->patch(route('alerts.update', $alert), ['status' => 'acknowledged'])
            ->assertRedirect();

        $this->assertSame('acknowledged', $alert->fresh()->status);
    }
}
