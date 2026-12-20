<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class MakeAdminCommand extends Command
{
    protected $signature = 'molaris:make-admin {email}';

    protected $description = 'Promote a molaris_users account to admin role';

    public function handle(): int
    {
        $email = (string) $this->argument('email');
        $user = User::where('email', $email)->first();

        if (! $user) {
            $this->error("User dengan email '{$email}' tidak ditemukan.");
            return self::FAILURE;
        }

        $user->update(['role' => 'admin']);
        $this->info("User '{$user->name}' ({$user->email}) sekarang menjadi ADMIN.");

        return self::SUCCESS;
    }
}
