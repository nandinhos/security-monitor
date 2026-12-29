<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            return;
        }

        $email = (string) env('ADMIN_EMAIL', 'admin@sentinel.local');
        $password = (string) env('ADMIN_PASSWORD', '');

        if ($password === '') {
            $password = Str::password(20);
            $this->command?->warn('ADMIN_PASSWORD ausente no .env; senha temporaria gerada em memoria.');
        }

        User::updateOrCreate(
            ['email' => $email],
            [
                'name' => 'Administrador Sentinel',
                'password' => Hash::make($password),
                'email_verified_at' => now(),
            ],
        );
    }
}
