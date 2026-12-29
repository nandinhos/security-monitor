<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('monitored_projects', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('path');
            $table->json('stacks')->nullable();
            $table->json('primary_versions')->nullable();
            $table->json('docker_images')->nullable();
            $table->unsignedInteger('lockfiles_count')->default(0);
            $table->boolean('has_critical')->default(false);
            $table->timestamp('last_scanned_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('monitored_projects');
    }
};
