<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('molaris_carts', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable()->index();
            $table->string('guest_token', 64)->nullable()->index();
            $table->unsignedBigInteger('product_id')->index();
            $table->unsignedInteger('qty')->default(1);
            $table->timestamps();

            $table->unique(['user_id', 'product_id']);
            $table->unique(['guest_token', 'product_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('molaris_carts');
    }
};
