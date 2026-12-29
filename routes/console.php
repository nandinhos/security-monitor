<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('sentinel:scan --notify --trigger=schedule')->dailyAt('08:00');
