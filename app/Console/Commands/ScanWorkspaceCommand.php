<?php

namespace App\Console\Commands;

use App\Services\WorkspaceScannerService;
use Illuminate\Console\Command;

class ScanWorkspaceCommand extends Command
{
    protected $signature = 'sentinel:scan {--notify : Enviar alertas críticos/altos por e-mail} {--trigger=manual : Origem da execução}';

    protected $description = 'Varre /projects em modo somente leitura, atualiza alertas de CVE e notifica via e-mail';

    public function handle(WorkspaceScannerService $scanner): int
    {
        $run = $scanner->scan(
            trigger: (string) $this->option('trigger'),
            notify: (bool) $this->option('notify'),
        );

        if ($run->status === 'failed') {
            $this->error((string) $run->summary);

            return self::FAILURE;
        }

        $this->info((string) $run->summary);
        if ($run->emails_sent > 0) {
            $this->info("E-mails disparados: {$run->emails_sent} (confira o Mailpit em http://localhost:13825)");
        }

        return self::SUCCESS;
    }
}
