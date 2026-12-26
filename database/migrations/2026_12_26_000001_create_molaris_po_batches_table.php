<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('molaris_po_batches')) {
            Schema::create('molaris_po_batches', function (Blueprint $table) {
                $table->id();
                $table->string('batch_code', 60)->unique();
                $table->string('label', 180);
                $table->string('dari_tgl', 20);
                $table->string('sampai_tgl', 20);
                $table->string('sistem_pengadaan', 50)->default('');
                $table->string('cutoff_at', 120)->nullable();
                $table->string('eta_supplier', 120)->nullable();
                $table->string('distribusi_mulai', 120)->nullable();
                $table->unsignedInteger('total_orders')->default(0);
                $table->unsignedInteger('total_qty')->default(0);
                $table->decimal('total_modal', 15, 2)->default(0);
                $table->unsignedBigInteger('total_omzet')->default(0);
                $table->string('status', 40)->default('draft');
                $table->text('catatan')->nullable();
                $table->unsignedBigInteger('created_by')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('molaris_po_batch_orders')) {
            Schema::create('molaris_po_batch_orders', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('batch_id')->index();
                $table->unsignedBigInteger('order_id')->index();
                $table->timestamp('created_at')->useCurrent();

                $table->unique(['batch_id', 'order_id']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('molaris_po_batch_orders');
        Schema::dropIfExists('molaris_po_batches');
    }
};
