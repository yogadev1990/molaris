<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class XenditService
{
    public function isConfigured(): bool
    {
        return ! empty(config('services.xendit.secret_key'));
    }

    /**
     * Create a Xendit Invoice via REST API v2.
     *
     * @return array{id: string, invoice_url: string}
     */
    public function createInvoice(array $payload): array
    {
        $secretKey = (string) config('services.xendit.secret_key');
        $baseUrl = rtrim((string) config('services.xendit.base_url', 'https://api.xendit.co'), '/');

        $response = Http::withBasicAuth($secretKey, '')
            ->acceptJson()
            ->timeout(15)
            ->post("{$baseUrl}/v2/invoices", $payload);

        if ($response->failed()) {
            throw new RuntimeException(
                'Gagal membuat invoice Xendit: ' . ($response->json('message') ?? $response->body())
            );
        }

        $data = $response->json();

        return [
            'id' => (string) ($data['id'] ?? ''),
            'invoice_url' => (string) ($data['invoice_url'] ?? ''),
        ];
    }
}
