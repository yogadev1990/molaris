<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;
use RuntimeException;

class ImageService
{
    /**
     * Convert raw image binary into an optimized WebP file in public storage.
     *
     * @return string Public URL path (e.g. /storage/products/item.webp)
     */
    public function saveBinaryAsWebp(
        string $binary,
        string $directory,
        string $filenameBase,
        int $maxDimension = 1000,
        int $quality = 82
    ): string {
        $src = @imagecreatefromstring($binary);
        if ($src === false) {
            throw new RuntimeException('Data gambar tidak valid atau format tidak didukung.');
        }

        $width = imagesx($src);
        $height = imagesy($src);

        if ($width <= 0 || $height <= 0) {
            imagedestroy($src);
            throw new RuntimeException('Dimensi gambar tidak valid.');
        }

        $targetWidth = $width;
        $targetHeight = $height;

        if ($width > $maxDimension || $height > $maxDimension) {
            if ($width >= $height) {
                $targetWidth = $maxDimension;
                $targetHeight = (int) max(1, round($height * ($maxDimension / $width)));
            } else {
                $targetHeight = $maxDimension;
                $targetWidth = (int) max(1, round($width * ($maxDimension / $height)));
            }
        }

        $dst = imagecreatetruecolor($targetWidth, $targetHeight);
        imagealphablending($dst, false);
        imagesavealpha($dst, true);
        $transparent = imagecolorallocatealpha($dst, 0, 0, 0, 127);
        imagefilledrectangle($dst, 0, 0, $targetWidth, $targetHeight, $transparent);

        imagecopyresampled(
            $dst,
            $src,
            0,
            0,
            0,
            0,
            $targetWidth,
            $targetHeight,
            $width,
            $height
        );
        imagedestroy($src);

        $dir = trim($directory, '/');
        Storage::disk('public')->makeDirectory($dir);

        if (function_exists('imagewebp')) {
            $relativePath = "{$dir}/{$filenameBase}.webp";
            $fullPath = Storage::disk('public')->path($relativePath);
            $ok = imagewebp($dst, $fullPath, $quality);
            imagedestroy($dst);

            if (! $ok) {
                throw new RuntimeException('Gagal menyimpan gambar WebP.');
            }

            return "/storage/{$relativePath}";
        }

        $relativePath = "{$dir}/{$filenameBase}.png";
        $fullPath = Storage::disk('public')->path($relativePath);
        imagepng($dst, $fullPath, 6);
        imagedestroy($dst);

        return "/storage/{$relativePath}";
    }
}
