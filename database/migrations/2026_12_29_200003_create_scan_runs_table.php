<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('scan_runs', function (Blueprint $table) {
            $table->id();
            $table->string('trigger', 30)->default('manual');
            $table->unsignedInteger('projects_scanned')->default(0);
            $table->unsignedInteger('projects_classified')->default(0);
            $table->unsignedInteger('alerts_found')->default(0);
            $table->unsignedInteger('new_alerts')->default(0);
            $table->unsignedInteger('emails_sent')->default(0);
            $table->string('status', 20)->default('running');
            $table->text('summary')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('finished_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scan_runs');
    }
};
