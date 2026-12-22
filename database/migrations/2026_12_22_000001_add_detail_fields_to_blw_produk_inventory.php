<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('blw_produk_inventory')) {
            return;
        }

        Schema::table('blw_produk_inventory', function (Blueprint $table) {
            if (! Schema::hasColumn('blw_produk_inventory', 'merek')) {
                $table->string('merek', 120)->nullable()->after('kode_sku');
            }
            if (! Schema::hasColumn('blw_produk_inventory', 'spesifikasi')) {
                $table->text('spesifikasi')->nullable()->after('merek');
            }
            if (! Schema::hasColumn('blw_produk_inventory', 'fungsi_singkat')) {
                $table->text('fungsi_singkat')->nullable()->after('spesifikasi');
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('blw_produk_inventory')) {
            return;
        }

        Schema::table('blw_produk_inventory', function (Blueprint $table) {
            foreach (['merek', 'spesifikasi', 'fungsi_singkat'] as $col) {
                if (Schema::hasColumn('blw_produk_inventory', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
