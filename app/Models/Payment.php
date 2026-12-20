<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $table = 'blw_pembayaran';

    public $timestamps = false;

    protected $guarded = ['id'];

    protected $casts = [
        'total' => 'integer',
        'transfer' => 'integer',
        'status' => 'integer',
    ];
}
