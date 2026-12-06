<?php

namespace App\Http\Controllers;

use App\Models\Inventory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class InventoryController extends Controller
{
    private const ALLOWED_CATEGORIES = [
        'Elektronik',
        'Alat Makan',
        'Alat Tulis',
        'Non Elektronik Lainnya',
    ];

    private const ALLOWED_CONDITIONS = [
        'Baik',
        'Rusak Ringan',
        'Rusak Berat',
        'Dibuang',
    ];

    private const ALLOWED_STATUSES = [
        'Ada',
        'Hilang',
    ];

    private const CATEGORY_PREFIXES = [
        'Elektronik' => 'ELK',
        'Alat Makan' => 'ALM',
        'Alat Tulis' => 'ATK',
        'Non Elektronik Lainnya' => 'NEL',
    ];

    public function index(): JsonResponse
    {
        $items = Inventory::orderByDesc('updated_at')
            ->orderByDesc('id')
            ->get();

        return response()->json($items);
    }

    public function show(Inventory $inventory): JsonResponse
    {
        return response()->json($inventory);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nomor_barang' => ['nullable', 'string', 'max:64', 'unique:inventories,nomor_barang'],
            'nama_barang' => ['required', 'string', 'max:255'],
            'kategori' => ['required', 'string', Rule::in(self::ALLOWED_CATEGORIES)],
            'sub_kategori' => ['required', 'string', 'max:100'],
            'jumlah' => ['required', 'integer', 'min:0'],
            'satuan' => ['nullable', 'string', 'max:50'],
            'kondisi' => ['nullable', 'string', Rule::in(self::ALLOWED_CONDITIONS)],
            'status' => ['nullable', 'string', Rule::in(self::ALLOWED_STATUSES)],
            'image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,gif,mp4', 'max:15360'],
        ]);

        $storedKey = null;
        if ($request->hasFile('image')) {
            $storedKey = $this->uploadMedia($request->file('image'));
        }

        try {
            $item = DB::transaction(function () use ($validated, $storedKey): Inventory {
                $nomorBarang = trim((string) ($validated['nomor_barang'] ?? ''));
                if ($nomorBarang === '') {
                    $nomorBarang = $this->generateNextCode($validated['kategori']);
                }

                return Inventory::create([
                    'nomor_barang' => $nomorBarang,
                    'nama_barang' => trim($validated['nama_barang']),
                    'kategori' => $validated['kategori'],
                    'sub_kategori' => trim($validated['sub_kategori']),
                    'jumlah' => (int) $validated['jumlah'],
                    'satuan' => trim((string) ($validated['satuan'] ?? '')) ?: 'Pcs',
                    'kondisi' => $validated['kondisi'] ?? 'Baik',
                    'status' => $validated['status'] ?? 'Ada',
                    'image_url' => $storedKey,
                ]);
            });
        } catch (\Throwable $e) {
            // Avoid orphaned storage objects if DB insert fails
            if ($storedKey !== null) {
                $this->deleteMediaQuietly($storedKey);
            }
            throw $e;
        }

        return response()->json($item->fresh(), 201);
    }

    public function update(Request $request, Inventory $inventory): JsonResponse
    {
        $validated = $request->validate([
            'nomor_barang' => [
                'sometimes',
                'required',
                'string',
                'max:64',
                Rule::unique('inventories', 'nomor_barang')->ignore($inventory->id),
            ],
            'nama_barang' => ['sometimes', 'required', 'string', 'max:255'],
            'kategori' => ['sometimes', 'required', 'string', Rule::in(self::ALLOWED_CATEGORIES)],
            'sub_kategori' => ['sometimes', 'required', 'string', 'max:100'],
            'jumlah' => ['sometimes', 'required', 'integer', 'min:0'],
            'satuan' => ['sometimes', 'nullable', 'string', 'max:50'],
            'kondisi' => ['sometimes', 'nullable', 'string', Rule::in(self::ALLOWED_CONDITIONS)],
            'status' => ['sometimes', 'nullable', 'string', Rule::in(self::ALLOWED_STATUSES)],
            'image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,gif,mp4', 'max:15360'],
        ]);

        $oldKey = $inventory->getRawOriginal('image_url');
        $newKey = null;

        if ($request->hasFile('image')) {
            $newKey = $this->uploadMedia($request->file('image'));
            $validated['image_url'] = $newKey;
        }

        unset($validated['image']);

        if (isset($validated['nama_barang'])) {
            $validated['nama_barang'] = trim($validated['nama_barang']);
        }
        if (isset($validated['sub_kategori'])) {
            $validated['sub_kategori'] = trim($validated['sub_kategori']);
        }
        if (array_key_exists('satuan', $validated)) {
            $validated['satuan'] = trim((string) ($validated['satuan'] ?? '')) ?: 'Pcs';
        }

        try {
            $inventory->update($validated);
        } catch (\Throwable $e) {
            if ($newKey !== null) {
                $this->deleteMediaQuietly($newKey);
            }
            throw $e;
        }

        if ($newKey !== null && is_string($oldKey) && $oldKey !== '' && $oldKey !== $newKey) {
            $this->deleteMediaQuietly($oldKey);
        }

        return response()->json($inventory->fresh());
    }

    public function destroy(Inventory $inventory): JsonResponse
    {
        $oldKey = $inventory->getRawOriginal('image_url');
        $inventory->delete();

        if (is_string($oldKey) && $oldKey !== '') {
            $this->deleteMediaQuietly($oldKey);
        }

        return response()->json(['message' => 'Barang berhasil dihapus']);
    }

    /**
     * Handle POST requests carrying `_method=PUT|PATCH|DELETE` (used by multipart FormData or legacy clients).
     */
    public function handleSpoofedPost(Request $request, Inventory $inventory): JsonResponse
    {
        $spoofed = strtoupper((string) $request->input('_method', 'PUT'));
        if ($spoofed === 'DELETE') {
            return $this->destroy($inventory);
        }

        return $this->update($request, $inventory);
    }

    private function uploadMedia(UploadedFile $file): string
    {
        $diskName = $this->resolveStorageDisk();
        $ext = strtolower($file->getClientOriginalExtension() ?: $file->guessExtension() ?: 'bin');
        $key = 'items/'.now()->format('Ymd').'-'.Str::uuid()->toString().'.'.$ext;

        $stream = fopen($file->getRealPath(), 'rb');
        if ($stream === false) {
            throw new \RuntimeException('Gagal membaca file upload sementara.');
        }

        try {
            Storage::disk($diskName)->put($key, $stream, [
                'ContentType' => $file->getMimeType() ?: 'application/octet-stream',
                'CacheControl' => 'public, max-age=31536000, immutable',
            ]);
        } finally {
            if (is_resource($stream)) {
                fclose($stream);
            }
        }

        return $key;
    }

    private function deleteMediaQuietly(string $key): void
    {
        if (preg_match('#^https?://#i', $key) === 1) {
            return;
        }

        try {
            Storage::disk($this->resolveStorageDisk())->delete(ltrim($key, '/'));
        } catch (\Throwable $e) {
            Log::warning('Failed to delete old inventory object', [
                'key' => $key,
                'error' => $e->getMessage(),
            ]);
        }
    }

    private function resolveStorageDisk(): string
    {
        $configured = (string) config('filesystems.default', 's3');
        if ($configured === 's3' && config('filesystems.disks.s3.key')) {
            return 's3';
        }

        return 'public';
    }

    private function generateNextCode(string $category): string
    {
        $prefixCode = self::CATEGORY_PREFIXES[$category] ?? 'GEN';
        $prefix = "EM-{$prefixCode}-";

        $existingCodes = Inventory::where('nomor_barang', 'like', $prefix.'%')
            ->pluck('nomor_barang');

        $maxSeq = 0;
        foreach ($existingCodes as $code) {
            if (preg_match('/(\d+)$/', (string) $code, $matches) === 1) {
                $num = (int) $matches[1];
                if ($num > $maxSeq) {
                    $maxSeq = $num;
                }
            }
        }

        return $prefix.str_pad((string) ($maxSeq + 1), 3, '0', STR_PAD_LEFT);
    }
}
