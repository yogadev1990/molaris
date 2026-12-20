<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    protected $table = 'blw_transaksiproduk';

    public $timestamps = false;

    protected $guarded = ['id'];

    protected $casts = [
        'jumlah' => 'integer',
        'harga' => 'integer',
        'diskon' => 'integer',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'idproduk', 'id');
    }
}
