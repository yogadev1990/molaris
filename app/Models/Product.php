<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Product extends Model
{
    protected $table = 'blw_produk';

    public $timestamps = false;

    protected $guarded = ['id'];

    protected $casts = [
        'harga' => 'integer',
        'hargacoret' => 'integer',
        'stok' => 'integer',
        'status' => 'integer',
        'preorder' => 'integer',
        'pohari' => 'integer',
        'digital' => 'integer',
    ];

    public function inventory(): HasOne
    {
        return $this->hasOne(ProductInventory::class, 'idproduk', 'id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'idcat', 'id');
    }

    public static function formatDriveImage(?string $url): ?string
    {
        $url = trim((string) $url);
        if ($url === '' || $url === '-') {
            return null;
        }
        if (str_contains($url, 'drive.google.com/drive/folders/')) {
            return null;
        }
        if (preg_match('/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/', $url, $m)) {
            return "https://drive.google.com/thumbnail?id={$m[1]}&sz=w800";
        }
        if (preg_match('/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/', $url, $m)) {
            return "https://drive.google.com/thumbnail?id={$m[1]}&sz=w800";
        }

        return $url;
    }

    public function toCardArray(?string $legacyAssetBase = null): array
    {
        $inv = $this->inventory;
        $imageUrl = self::formatDriveImage($inv?->tautan_gambar);
        $base = $legacyAssetBase ? rtrim($legacyAssetBase, '/') : '';

        return [
            'id' => $this->id,
            'kode_sku' => $this->kode,
            'nama' => $this->nama,
            'slug' => $this->url,
            'deskripsi' => $this->deskripsi,
            'harga' => $this->harga,
            'hargacoret' => $this->hargacoret,
            'stok' => $this->stok,
            'preorder' => $this->preorder === 1,
            'pohari' => $this->pohari,
            'image_url' => $imageUrl ?: ($base ? "{$base}/cdn/uploads/no-image.png" : null),
            'semester' => $inv?->semester ?? '',
            'sistem_pengadaan' => $inv?->sistem_pengadaan ?? 'ready_stock',
            'sistem_pengadaan_label' => ProductInventory::labelFor($inv?->sistem_pengadaan),
            'kondisi' => $inv?->kondisi ?? 'Baru',
            'prioritas_kebutuhan' => $inv?->prioritas_kebutuhan ?? 'Sedang',
            'status_stok' => $inv?->status_stok ?? ($this->preorder ? 'Preorder' : 'Aman'),
            'estimasi_lead_time_hari' => (int) ($inv?->estimasi_lead_time_hari ?? $this->pohari),
            'merek' => trim((string) ($inv?->merek ?? '')),
            'spesifikasi' => trim((string) ($inv?->spesifikasi ?? '')),
            'fungsi_singkat' => trim((string) ($inv?->fungsi_singkat ?? '')),
            'tags' => array_values(array_filter(array_map('trim', explode(',', (string) ($inv?->tags ?? ''))))),
        ];
    }
}
