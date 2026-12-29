<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ScanRun extends Model
{
    protected $fillable = [
        'trigger',
        'projects_scanned',
        'projects_classified',
        'alerts_found',
        'new_alerts',
        'emails_sent',
        'status',
        'summary',
        'started_at',
        'finished_at',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'finished_at' => 'datetime',
        ];
    }
}
