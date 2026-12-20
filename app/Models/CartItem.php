<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CartItem extends Model
{
    protected $table = 'molaris_carts';

    protected $fillable = [
        'user_id',
        'guest_token',
        'product_id',
        'qty',
    ];

    protected $casts = [
        'user_id' => 'integer',
        'product_id' => 'integer',
        'qty' => 'integer',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id', 'id');
    }
}
