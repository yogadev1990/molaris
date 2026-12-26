<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class PoBatch extends Model
{
    protected $table = 'molaris_po_batches';

    protected $guarded = ['id'];

    protected $casts = [
        'total_orders' => 'integer',
        'total_qty' => 'integer',
        'total_modal' => 'float',
        'total_omzet' => 'integer',
    ];

    public function orders(): BelongsToMany
    {
        return $this->belongsToMany(Order::class, 'molaris_po_batch_orders', 'batch_id', 'order_id');
    }
}
