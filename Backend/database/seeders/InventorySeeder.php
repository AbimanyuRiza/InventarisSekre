<?php

namespace Database\Seeders;

use App\Models\Inventory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class InventorySeeder extends Seeder
{
    public function run(): void
    {
        $path = database_path('seeders/data/inventories_seed.json');
        if (! is_file($path)) {
            throw new \RuntimeException("Seed file not found at {$path}");
        }

        $raw = file_get_contents($path);
        if ($raw === false) {
            throw new \RuntimeException("Failed to read seed file at {$path}");
        }

        $items = json_decode($raw, true);
        if (! is_array($items)) {
            throw new \RuntimeException("Invalid JSON format in {$path}");
        }

        $inserted = 0;
        $skipped = 0;

        DB::transaction(function () use ($items, &$inserted, &$skipped): void {
            foreach ($items as $item) {
                $record = Inventory::firstOrCreate(
                    ['nomor_barang' => $item['nomor_barang']],
                    [
                        'nama_barang' => $item['nama_barang'],
                        'kategori' => $item['kategori'],
                        'sub_kategori' => $item['sub_kategori'],
                        'jumlah' => (int) $item['jumlah'],
                        'satuan' => $item['satuan'],
                        'kondisi' => $item['kondisi'],
                        'status' => $item['status'],
                        'image_url' => $item['image_url'] ?? null,
                    ]
                );

                if ($record->wasRecentlyCreated) {
                    $inserted++;
                } else {
                    $skipped++;
                }
            }
        });

        $this->command?->info(
            "InventorySeeder completed: {$inserted} inserted, {$skipped} already existed."
        );
    }
}
