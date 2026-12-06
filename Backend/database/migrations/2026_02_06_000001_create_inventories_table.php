<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventories', function (Blueprint $table) {
            $table->id();
            $table->string('nomor_barang', 64)->unique();
            $table->string('nama_barang', 255);
            $table->string('kategori', 100)->index();
            $table->string('sub_kategori', 100)->index();
            $table->unsignedInteger('jumlah')->default(1);
            $table->string('satuan', 50)->default('Pcs');
            $table->string('kondisi', 50)->default('Baik');
            $table->string('status', 50)->default('Ada')->index();
            $table->string('image_url', 500)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventories');
    }
};
