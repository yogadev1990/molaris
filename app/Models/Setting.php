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
        ];
    }
}
