<?php

namespace App\Notifications;

use App\Models\CveAlert;
use App\Models\ScanRun;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Collection;

class CriticalCveAlertNotification extends Notification
{
    use Queueable;

    /** @param Collection<int, CveAlert> $alerts */
    public function __construct(
        public readonly ScanRun $run,
        public readonly Collection $alerts,
    ) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $mail = (new MailMessage)
            ->subject("[Sentinel CVE] {$this->alerts->count()} novos alertas críticos/altos detectados")
            ->greeting('Alerta automático de segurança')
            ->line('A varredura automática identificou novos alertas que exigem revisão manual nos seus projetos:');

        foreach ($this->alerts->take(12) as $alert) {
            $projectName = $alert->project?->name ?? 'Global';
            $mail->line("• [{$alert->external_id}] ({$alert->severity} / CVSS {$alert->cvss_score}) {$projectName}: {$alert->title}");
        }

        return $mail
            ->line('Nenhuma atualização automática foi aplicada — revise e atualize manualmente pelo painel.')
            ->action('Abrir Sentinel CVE', url('/dashboard'));
    }
}
