<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductInventory extends Model
{
    protected $table = 'blw_produk_inventory';

    protected $guarded = ['id'];

    public const CREATED_AT = 'created_at';
    public const UPDATED_AT = 'updated_at';

    protected $casts = [
        'estimasi_lead_time_hari' => 'integer',
        'stok_minimum' => 'integer',
        'target_stok' => 'integer',
        'harga_beli' => 'float',
        'margin_keuntungan' => 'float',
    ];

    public static function labelFor(?string $code): string
    {
        return match ($code) {
            'po_jit' => 'PO (Just-in-Time)',
            'preloved' => 'Preloved',
            'ready_stock' => 'Ready Stock',
            'contingent' => 'Contingent',
            default => $code ? ucwords(str_replace('_', ' ', $code)) : 'Ready Stock',
        };
    }
}
