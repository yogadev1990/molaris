<?php

namespace App\Services;

use App\Models\Setting;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WhatsappService
{
    public static function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';
        if ($digits === '') {
            return '';
        }
        if (str_starts_with($digits, '0')) {
            return '62' . substr($digits, 1);
        }
        if (! str_starts_with($digits, '62')) {
            return '62' . $digits;
        }

        return $digits;
    }

    public function getConfig(): array
    {
        $rows = Setting::query()
            ->whereIn('field', ['watzap_domain', 'watzap_apikey', 'watzap_nomer', 'wasap'])
            ->pluck('value', 'field')
            ->toArray();

        return [
            'domain' => rtrim((string) (env('WATZAP_DOMAIN') ?: ($rows['watzap_domain'] ?? '')), '/'),
            'api_key' => (string) (env('WATZAP_API_KEY') ?: ($rows['watzap_apikey'] ?? '')),
            'sender' => (string) (env('WATZAP_SENDER') ?: ($rows['watzap_nomer'] ?? '')),
            'admin_phone' => (string) (env('ADMIN_WHATSAPP') ?: ($rows['wasap'] ?? '')),
        ];
    }

    public function isEnabled(): bool
    {
        return filter_var(env('WHATSAPP_ENABLED', false), FILTER_VALIDATE_BOOLEAN);
    }

    public function sendMessage(string $phone, string $message): bool
    {
        if (! $this->isEnabled()) {
            return false;
        }

        $number = self::normalizePhone($phone);
        if ($number === '') {
            return false;
        }

        $cfg = $this->getConfig();
        if ($cfg['domain'] === '' || $cfg['api_key'] === '' || $cfg['sender'] === '') {
            Log::info('WhatsappService skipped (konfigurasi Watzap belum lengkap)', [
                'number' => $number,
            ]);
            return false;
        }

        try {
            $response = Http::asForm()
                ->timeout(15)
                ->post("{$cfg['domain']}/send-message", [
                    'api_key' => $cfg['api_key'],
                    'sender' => $cfg['sender'],
                    'number' => $number,
                    'message' => ltrim($message),
                ]);

            if ($response->failed()) {
                Log::warning('WhatsappService gagal mengirim pesan', [
                    'number' => $number,
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
                return false;
            }

            return true;
        } catch (\Throwable $e) {
            Log::warning('WhatsappService exception: ' . $e->getMessage(), [
                'number' => $number,
            ]);
            return false;
        }
    }
}
