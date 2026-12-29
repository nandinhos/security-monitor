<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CveAlert extends Model
{
    protected $fillable = [
        'monitored_project_id',
        'external_id',
        'stack',
        'package_name',
        'detected_version',
        'fixed_version',
        'severity',
        'cvss_score',
        'title',
        'summary',
        'remediation_command',
        'source_url',
        'status',
        'notified_at',
    ];

    protected function casts(): array
    {
        return [
            'cvss_score' => 'float',
            'notified_at' => 'datetime',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(MonitoredProject::class, 'monitored_project_id');
    }
}
