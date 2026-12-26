<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $table = 'blw_setting';

    public $timestamps = false;

    public static function resolveBrandAssetUrl(?string $val): ?string
    {
        $val = trim((string) $val);
        if ($val === '') {
            return null;
        }
        if (str_starts_with($val, 'http://') || str_starts_with($val, 'https://') || str_starts_with($val, '/')) {
            return $val;
        }

        $legacyUrl = rtrim((string) config('app.legacy_cdn_url', ''), '/');
        return $legacyUrl !== '' ? "{$legacyUrl}/cdn/assets/img/{$val}" : "/{$val}";
    }

    public static function storeInfo(): array
    {
        try {
            $rows = static::query()->pluck('value', 'field')->toArray();
        } catch (\Throwable) {
            $rows = [];
        }

        return [
            'nama' => $rows['nama'] ?? 'Molaris',
            'slogan' => $rows['slogan'] ?? 'Dental Supply & Praktikum Kedokteran Gigi',
            'wasap' => $rows['wasap'] ?? '',
            'email' => $rows['email'] ?? '',
            'alamat' => $rows['alamat'] ?? '',
            'instagram' => $rows['instagram'] ?? '',
            'logo_url' => self::resolveBrandAssetUrl($rows['logo'] ?? ''),
            'favicon_url' => self::resolveBrandAssetUrl($rows['favicon'] ?? ''),
            'meta_title' => $rows['meta_title'] ?? (($rows['nama'] ?? 'Molaris') . ' — ' . ($rows['slogan'] ?? 'Dental Supply & Praktikum Kedokteran Gigi')),
            'meta_description' => $rows['meta_description'] ?? ($rows['slogan'] ?? 'Dental Supply & Praktikum Kedokteran Gigi'),
            'meta_keywords' => $rows['meta_keywords'] ?? 'dental supply, kedokteran gigi, alat praktikum fkg, molaris',
            'meta_robots' => $rows['meta_robots'] ?? 'index, follow',
            'meta_theme_color' => $rows['meta_theme_color'] ?? '#060913',
            'twitter_card' => $rows['twitter_card'] ?? 'summary_large_image',
            'meta_image_url' => self::resolveBrandAssetUrl($rows['meta_image'] ?? ''),
            'hero_badge' => $rows['hero_badge'] ?? (($rows['nama'] ?? 'Molaris') . ' • Dental Supply & Skill Lab'),
            'hero_title' => $rows['hero_title'] ?? 'Penyedia Alat Praktikum Kedokteran Gigi',
            'hero_subtitle' => $rows['hero_subtitle'] ?? 'Terbaik di Palembang. Semua kebutuhan alat & bahan praktikum mahasiswa kedokteran gigi tersusun rapi dalam satu tempat. Bebas pusing, liburan aman!',
            'announcement_bar' => $rows['announcement_bar'] ?? 'Batch PO Minggu Ini Tutup Jumat 20.00 WIB • Gratis Antar ke Kampus KG Indralaya',
            'po_min_hari' => max(1, (int) ($rows['po_min_hari'] ?? 7)),
            'po_max_hari' => max(1, (int) ($rows['po_max_hari'] ?? 14)),
            'po_note' => $rows['po_note'] ?? 'Pesanan diproses dalam batch PO ke supplier utama, lalu didistribusikan sesuai antrean order lunas.',
            'ready_stock_note' => $rows['ready_stock_note'] ?? 'Pengiriman diproses 1–2 hari kerja setelah pembayaran.',
            'return_policy' => $rows['return_policy'] ?? 'Pesanan yang belum masuk proses batch PO supplier dapat dibatalkan dengan menghubungi admin via WhatsApp. Jika barang yang diterima cacat produksi, rusak, atau tidak sesuai pesanan, tersedia garansi tukar unit/retur maksimal 2x24 jam setelah barang diterima (sertakan video unboxing).',
            'wm_enabled' => filter_var($rows['wm_enabled'] ?? '1', FILTER_VALIDATE_BOOLEAN),
            'wm_text' => $rows['wm_text'] ?? (($rows['nama'] ?? 'molaris.my.id') . ' • Dental Supply'),
            'wm_position' => $rows['wm_position'] ?? 'bottom-right',
            'wm_opacity' => (float) ($rows['wm_opacity'] ?? 0.35),
            'wm_frame_enabled' => filter_var($rows['wm_frame_enabled'] ?? '1', FILTER_VALIDATE_BOOLEAN),
        ];
    }
}
