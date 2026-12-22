<?php

namespace App\Console\Commands;

use App\Models\Product;
use App\Services\ImageService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class MigrateProductImagesCommand extends Command
{
    protected $signature = 'molaris:migrate-images
                            {--limit=0 : Batasi jumlah produk yang diproses (0 = semua)}
                            {--force : Proses ulang produk yang sudah memakai /storage/}';

    protected $description = 'Unduh gambar produk dari Google Drive/URL eksternal, konversi ke WebP di storage/app/public/products, dan perbarui database.';

    public function handle(ImageService $images): int
    {
        $limit = (int) $this->option('limit');
        $force = (bool) $this->option('force');

        $products = Product::with('inventory')->orderBy('id')->get();
        if ($limit > 0) {
            $products = $products->take($limit);
        }

        $driveCache = [];
        $migrated = 0;
        $skippedEmpty = 0;
        $skippedFolder = 0;
        $skippedLocal = 0;
        $failed = 0;

        foreach ($products as $product) {
            $inv = $product->inventory;
            if (! $inv) {
                $skippedEmpty++;
                continue;
            }

            $rawUrl = trim((string) $inv->tautan_gambar);
            if ($rawUrl === '' || $rawUrl === '-') {
                $skippedEmpty++;
                continue;
            }

            if (! $force && str_starts_with($rawUrl, '/storage/')) {
                $skippedLocal++;
                continue;
            }

            if (str_contains($rawUrl, 'drive.google.com/drive/folders/')) {
                $this->warn("[SKIP FOLDER] #{$product->id} ({$product->kode}) {$product->nama}: tautan folder Drive ({$rawUrl})");
                $skippedFolder++;
                continue;
            }

            $driveId = $this->extractDriveId($rawUrl);
            if ($driveId !== null && isset($driveCache[$driveId])) {
                $inv->update(['tautan_gambar' => $driveCache[$driveId]]);
                $migrated++;
                $this->line("[CACHE] #{$product->id} ({$product->kode}) -> {$driveCache[$driveId]}");
                continue;
            }

            $binary = $driveId !== null
                ? $this->downloadDriveImage($driveId)
                : $this->downloadUrl($rawUrl);

            if ($binary === null) {
                $this->error("[FAIL] #{$product->id} ({$product->kode}) {$product->nama}: gagal unduh ({$rawUrl})");
                $failed++;
                continue;
            }

            $slugBase = Str::slug($product->kode ?: $product->nama) . '-' . $product->id;
            if ($driveId !== null) {
                $slugBase = 'drive-' . $driveId;
            }

            try {
                $publicPath = $images->saveBinaryAsWebp($binary, 'products', $slugBase);
                $inv->update(['tautan_gambar' => $publicPath]);

                if ($driveId !== null) {
                    $driveCache[$driveId] = $publicPath;
                }

                $migrated++;
                $this->info("[OK] #{$product->id} ({$product->kode}) -> {$publicPath}");
            } catch (\Throwable $e) {
                $this->error("[ERR] #{$product->id} ({$product->kode}) {$product->nama}: {$e->getMessage()}");
                $failed++;
            }
        }

        $this->newLine();
        $this->info("Selesai: migrated={$migrated}, skipped_local={$skippedLocal}, skipped_folder={$skippedFolder}, skipped_empty={$skippedEmpty}, failed={$failed}");

        return self::SUCCESS;
    }

    private function extractDriveId(string $url): ?string
    {
        if (preg_match('/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/', $url, $m)) {
            return $m[1];
        }
        if (preg_match('/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/', $url, $m)) {
            return $m[1];
        }
        if (preg_match('/drive\.google\.com\/uc\?.*id=([a-zA-Z0-9_-]+)/', $url, $m)) {
            return $m[1];
        }

        return null;
    }

    private function downloadDriveImage(string $driveId): ?string
    {
        $candidates = [
            "https://drive.google.com/uc?export=download&id={$driveId}",
            "https://drive.google.com/thumbnail?id={$driveId}&sz=w1200",
        ];

        foreach ($candidates as $url) {
            $binary = $this->downloadUrl($url);
            if ($binary !== null) {
                return $binary;
            }
        }

        return null;
    }

    private function downloadUrl(string $url): ?string
    {
        try {
            $response = Http::timeout(25)
                ->withHeaders(['User-Agent' => 'MolarisImageMigrator/1.0'])
                ->withOptions(['allow_redirects' => true])
                ->get($url);

            if ($response->failed()) {
                return null;
            }

            $contentType = strtolower((string) $response->header('Content-Type'));
            $body = $response->body();

            if ($body === '' || (! str_contains($contentType, 'image/') && @imagecreatefromstring($body) === false)) {
                return null;
            }

            return $body;
        } catch (\Throwable) {
            return null;
        }
    }
}
