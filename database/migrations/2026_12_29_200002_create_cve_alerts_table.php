<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cve_alerts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('monitored_project_id')
                ->nullable()
                ->constrained('monitored_projects')
                ->nullOnDelete();
            $table->string('external_id', 80);
            $table->string('stack', 60);
            $table->string('package_name', 120);
            $table->string('detected_version', 80)->nullable();
            $table->string('fixed_version', 80)->nullable();
            $table->string('severity', 20);
            $table->decimal('cvss_score', 3, 1)->nullable();
            $table->string('title');
            $table->text('summary');
            $table->string('remediation_command')->nullable();
            $table->string('source_url')->nullable();
            $table->string('status', 20)->default('open');
            $table->timestamp('notified_at')->nullable();
            $table->timestamps();

            $table->unique(['external_id', 'monitored_project_id']);
            $table->index(['severity', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cve_alerts');
    }
};
