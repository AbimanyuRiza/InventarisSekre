<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Inventory extends Model
{
    use HasFactory;

    protected $fillable = [
        'nomor_barang',
        'nama_barang',
        'kategori',
        'sub_kategori',
        'jumlah',
        'satuan',
        'kondisi',
        'status',
        'image_url',
    ];

    protected $casts = [
        'jumlah' => 'integer',
    ];

    /**
     * Resolve stored Neon Object Storage key (or public disk path) to a full public URL on serialization.
     */
    protected function imageUrl(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value): ?string => self::resolvePublicUrl($value),
        );
    }

    public static function resolvePublicUrl(?string $value): ?string
    {
        $trimmed = trim((string) $value);
        if ($trimmed === '') {
            return null;
        }

        if (preg_match('#^https?://#i', $trimmed) === 1) {
            return $trimmed;
        }

        $disk = (string) config('filesystems.default', 's3');
        $cleanKey = ltrim($trimmed, '/');

        if ($disk === 's3') {
            $cdnUrl = trim((string) config('filesystems.disks.s3.url', ''));
            if ($cdnUrl !== '') {
                return rtrim($cdnUrl, '/').'/'.$cleanKey;
            }

            $endpoint = trim((string) config('filesystems.disks.s3.endpoint', ''));
            $bucket = trim((string) config('filesystems.disks.s3.bucket', ''));
            if ($endpoint !== '' && $bucket !== '') {
                return rtrim($endpoint, '/').'/'.trim($bucket, '/').'/'.$cleanKey;
            }
        }

        return Storage::disk($disk === 's3' ? 'public' : $disk)->url($cleanKey);
    }
}
