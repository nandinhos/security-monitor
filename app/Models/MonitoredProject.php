<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MonitoredProject extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'path',
        'stacks',
        'primary_versions',
        'docker_images',
        'lockfiles_count',
        'has_critical',
        'last_scanned_at',
    ];

    protected function casts(): array
    {
        return [
            'stacks' => 'array',
            'primary_versions' => 'array',
            'docker_images' => 'array',
            'has_critical' => 'boolean',
            'last_scanned_at' => 'datetime',
        ];
    }

    public function alerts(): HasMany
    {
        return $this->hasMany(CveAlert::class);
    }
}
