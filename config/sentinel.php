<?php

return [
    'projects_path' => env('SENTINEL_PROJECTS_PATH', '/monitored-projects'),
    'alert_email' => env('SENTINEL_ALERT_EMAIL', env('ADMIN_EMAIL', 'admin@sentinel.local')),
    'min_notify_severity' => env('SENTINEL_MIN_NOTIFY_SEVERITY', 'high'),
    'telegram' => [
        'enabled' => (bool) env('SENTINEL_TELEGRAM_ENABLED', false),
        'bot_token' => env('SENTINEL_TELEGRAM_BOT_TOKEN'),
        'chat_id' => env('SENTINEL_TELEGRAM_CHAT_ID'),
    ],
];
