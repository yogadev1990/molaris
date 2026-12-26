<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductInventory;
use App\Models\Setting;
use App\Services\ImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminController extends Controller
{
    public function dashboard(): Response
    {
        $totalRevenue = (int) Payment::where('status', 1)->sum('total');
        $pendingOrders = Order::where('status', 0)->count();
        $processingOrders = Order::where('status', 1)->count();
        $totalProducts = Product::where('status', 1)->count();
        $lowStockCount = Product::query()
            ->join('blw_produk_inventory as inv', 'inv.idproduk', '=', 'blw_produk.id')
            ->whereColumn('blw_produk.stok', '<=', 'inv.stok_minimum')
            ->where('inv.stok_minimum', '>', 0)
            ->count();

        $thisMonthRevenue = (int) Payment::where('status', 1)
            ->where('tgl', '>=', now()->startOfMonth()->format('Y-m-d 00:00:00'))
            ->sum('total');

        $paidItemsAgg = DB::table('blw_transaksiproduk as tp')
            ->join('blw_transaksi as t', 't.id', '=', 'tp.idtransaksi')
            ->leftJoin('blw_pembayaran as p', 'p.id', '=', 't.idbayar')
            ->leftJoin('blw_produk_inventory as inv', 'inv.idproduk', '=', 'tp.idproduk')
            ->where(function ($q) {
                $q->where('p.status', 1)->orWhereIn('t.status', [1, 2, 3]);
            })
            ->selectRaw('COALESCE(SUM(tp.jumlah * tp.harga), 0) as item_revenue, COALESCE(SUM(tp.jumlah * COALESCE(inv.harga_beli, 0)), 0) as total_cost')
            ->first();

        $itemRevenue = (int) ($paidItemsAgg->item_revenue ?? 0);
        $totalCost = (float) ($paidItemsAgg->total_cost ?? 0);
        $grossProfit = $itemRevenue - $totalCost;
        $marginPercent = $itemRevenue > 0 ? round(($grossProfit / $itemRevenue) * 100, 1) : 0;

        $poActiveOrders = Order::where('po', 1)->where('status', 1)->count();
        $missingCostCount = Product::where('status', 1)
            ->where(function ($q) {
                $q->whereDoesntHave('inventory')
                    ->orWhereHas('inventory', fn ($i) => $i->where('harga_beli', '<=', 0));
            })
            ->count();

        $recentOrders = Order::with('payment')
            ->orderByDesc('id')
            ->limit(8)
            ->get()
            ->map(fn (Order $o) => [
                'id' => $o->id,
                'orderid' => $o->orderid,
                'invoice' => $o->payment?->invoice ?? $o->orderid,
                'nama' => $o->dropship,
                'no_wa' => $o->dropshipnomer,
                'kurir_name' => $o->paket,
                'total' => $o->payment?->total ?? 0,
                'status' => $o->status,
                'payment_status' => $o->payment?->status ?? 0,
                'tgl' => $o->tgl,
            ]);

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'total_revenue' => $totalRevenue,
                'this_month_revenue' => $thisMonthRevenue,
                'total_cost' => $totalCost,
                'gross_profit' => $grossProfit,
                'margin_percent' => $marginPercent,
                'pending_orders' => $pendingOrders,
                'processing_orders' => $processingOrders,
                'po_active_orders' => $poActiveOrders,
                'total_products' => $totalProducts,
                'low_stock' => $lowStockCount,
                'missing_cost_count' => $missingCostCount,
            ],
            'recentOrders' => $recentOrders,
        ]);
    }

    public function orders(Request $request): Response
    {
        $status = $request->query('status', '');
        $search = trim((string) $request->query('cari', ''));

        $query = Order::with(['payment', 'items.product']);

        if ($status !== '') {
            $query->where('status', (int) $status);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('orderid', 'like', "%{$search}%")
                    ->orWhere('dropship', 'like', "%{$search}%")
                    ->orWhere('dropshipnomer', 'like', "%{$search}%")
                    ->orWhereHas('payment', fn ($p) => $p->where('invoice', 'like', "%{$search}%"));
            });
        }

        $orders = $query->orderByDesc('id')->paginate(20)->withQueryString();
        $orders->through(fn (Order $o) => [
            'id' => $o->id,
            'orderid' => $o->orderid,
            'invoice' => $o->payment?->invoice ?? $o->orderid,
            'nama' => $o->dropship,
            'no_wa' => $o->dropshipnomer,
            'catatan_lokasi' => $o->dropshipalamat,
            'catatan' => $o->keterangan,
            'kurir_name' => $o->paket,
            'ongkir' => $o->ongkir,
            'resi' => $o->resi,
            'total' => $o->payment?->total ?? 0,
            'status' => $o->status,
            'payment_status' => $o->payment?->status ?? 0,
            'tgl' => $o->tgl,
            'items' => $o->items->map(fn ($it) => [
                'nama' => $it->product?->nama ?? "Produk #{$it->idproduk}",
                'jumlah' => $it->jumlah,
                'harga' => $it->harga,
            ])->values(),
        ]);

        return Inertia::render('Admin/Orders', [
            'orders' => $orders,
            'filters' => [
                'status' => (string) $status,
                'cari' => $search,
            ],
        ]);
    }

    public function updateOrderStatus(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'integer', 'min:0', 'max:4'],
            'resi' => ['nullable', 'string', 'max:200'],
        ]);

        $order = Order::with('payment')->findOrFail($id);
        $now = now()->format('Y-m-d H:i:s');

        $order->update([
            'status' => $data['status'],
            'resi' => $data['resi'] ?? $order->resi,
            'kirim' => $data['status'] === 2 ? $now : $order->kirim,
            'selesai' => $data['status'] === 3 ? $now : $order->selesai,
            'tglupdate' => $now,
        ]);

        if ($order->payment) {
            $payStatus = $data['status'] >= 1 && $data['status'] <= 3 ? 1 : ($data['status'] === 4 ? 3 : 0);
            $order->payment->update([
                'status' => $payStatus,
                'tglupdate' => $now,
            ]);
        }

        return back();
    }

    public function products(Request $request): Response
    {
        $search = trim((string) $request->query('cari', ''));
        $semester = trim((string) $request->query('semester', ''));
        $pengadaan = trim((string) $request->query('pengadaan', ''));
        $audit = trim((string) $request->query('audit', ''));

        $query = Product::with('inventory');

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                    ->orWhere('kode', 'like', "%{$search}%");
            });
        }
        if ($semester !== '') {
            $query->whereHas('inventory', fn ($i) => $i->where('semester', $semester));
        }
        if ($pengadaan !== '') {
            $query->whereHas('inventory', fn ($i) => $i->where('sistem_pengadaan', $pengadaan));
        }
        if ($audit === 'no_image') {
            $query->where(function ($q) {
                $q->whereDoesntHave('inventory')
                    ->orWhereHas('inventory', function ($i) {
                        $i->whereNull('tautan_gambar')
                            ->orWhere('tautan_gambar', '')
                            ->orWhere('tautan_gambar', '-')
                            ->orWhere('tautan_gambar', 'like', '%drive.google.com/drive/folders%');
                    });
            });
        } elseif ($audit === 'default_price') {
            $query->where(fn ($q) => $q->where('harga', 500000)->orWhere('harga', '<=', 0));
        } elseif ($audit === 'missing_detail') {
            $query->where(function ($q) {
                $q->whereNull('deskripsi')
                    ->orWhere('deskripsi', '')
                    ->orWhereHas('inventory', function ($i) {
                        $i->whereNull('merek')
                            ->orWhere('merek', '')
                            ->orWhereNull('spesifikasi')
                            ->orWhere('spesifikasi', '');
                    });
            });
        }

        $products = $query->orderByDesc('id')->paginate(25)->withQueryString();
        $products->through(fn (Product $p) => [
            ...$p->toCardArray(config('app.legacy_cdn_url')),
            'status' => $p->status,
            'harga_beli' => (float) ($p->inventory?->harga_beli ?? 0),
            'raw_tautan_gambar' => $p->inventory?->tautan_gambar ?? '',
            'stok_minimum' => $p->inventory?->stok_minimum ?? 0,
            'target_stok' => $p->inventory?->target_stok ?? 0,
        ]);

        return Inertia::render('Admin/Products', [
            'products' => $products,
            'filters' => [
                'cari' => $search,
                'semester' => $semester,
                'pengadaan' => $pengadaan,
                'audit' => $audit,
            ],
        ]);
    }

    public function editProduct(int $id): Response
    {
        $product = Product::with('inventory')->findOrFail($id);

        return Inertia::render('Admin/ProductEdit', [
            'product' => [
                ...$product->toCardArray(config('app.legacy_cdn_url')),
                'status' => $product->status,
                'harga_beli' => (float) ($product->inventory?->harga_beli ?? 0),
                'raw_tautan_gambar' => $product->inventory?->tautan_gambar ?? '',
            ],
        ]);
    }

    public function exportProductsCsv(): StreamedResponse
    {
        $products = Product::with('inventory')->orderBy('kode')->get();
        $filename = 'molaris-sku-' . date('Ymd-His') . '.csv';

        return response()->streamDownload(function () use ($products) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");

            fputcsv($out, [
                'kode_sku',
                'nama',
                'harga',
                'harga_beli',
                'merek',
                'spesifikasi',
                'fungsi_singkat',
                'semester',
                'sistem_pengadaan',
                'kondisi',
                'prioritas_kebutuhan',
                'estimasi_lead_time_hari',
                'stok',
                'status',
                'tags',
                'deskripsi',
            ]);

            foreach ($products as $p) {
                $inv = $p->inventory;
                fputcsv($out, [
                    $p->kode,
                    $p->nama,
                    $p->harga,
                    (float) ($inv?->harga_beli ?? 0),
                    $inv?->merek ?? '',
                    $inv?->spesifikasi ?? '',
                    $inv?->fungsi_singkat ?? '',
                    $inv?->semester ?? '',
                    $inv?->sistem_pengadaan ?? 'po_jit',
                    $inv?->kondisi ?? 'Baru',
                    $inv?->prioritas_kebutuhan ?? 'Perlu',
                    (int) ($inv?->estimasi_lead_time_hari ?? $p->pohari),
                    $p->stok,
                    $p->status,
                    $inv?->tags ?? '',
                    $p->deskripsi ?? '',
                ]);
            }

            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function importProductsCsv(Request $request): RedirectResponse
    {
        $request->validate([
            'csv_file' => ['required', 'file', 'mimes:csv,txt', 'max:5120'],
        ]);

        $path = $request->file('csv_file')->getRealPath();
        $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if (! $lines || count($lines) < 2) {
            return back()->with('import_summary', 'File CSV kosong atau tidak memiliki data.');
        }

        $firstLine = preg_replace('/^\xEF\xBB\xBF/', '', $lines[0]) ?? $lines[0];
        $delimiter = substr_count($firstLine, ';') > substr_count($firstLine, ',') ? ';' : ',';

        $headers = array_map(
            fn ($h) => strtolower(trim((string) $h)),
            str_getcsv($firstLine, $delimiter)
        );

        $updated = 0;
        $skipped = 0;
        $now = now()->format('Y-m-d H:i:s');

        DB::transaction(function () use ($lines, $headers, $delimiter, $now, &$updated, &$skipped) {
            for ($i = 1; $i < count($lines); $i++) {
                $cols = str_getcsv($lines[$i], $delimiter);
                if (count($cols) < 2) {
                    $skipped++;
                    continue;
                }

                $row = [];
                foreach ($headers as $idx => $key) {
                    if ($key !== '') {
                        $row[$key] = isset($cols[$idx]) ? trim((string) $cols[$idx]) : '';
                    }
                }

                $sku = $row['kode_sku'] ?? '';
                if ($sku === '') {
                    $skipped++;
                    continue;
                }

                $product = Product::with('inventory')->where('kode', $sku)->first();
                if (! $product) {
                    $skipped++;
                    continue;
                }

                $prodUpdate = ['tglupdate' => $now];
                if (isset($row['nama']) && $row['nama'] !== '') {
                    $prodUpdate['nama'] = $row['nama'];
                }
                if (isset($row['harga']) && is_numeric($row['harga'])) {
                    $prodUpdate['harga'] = max(0, (int) $row['harga']);
                }
                if (isset($row['stok']) && is_numeric($row['stok'])) {
                    $prodUpdate['stok'] = max(0, (int) $row['stok']);
                }
                if (isset($row['status']) && in_array($row['status'], ['0', '1'], true)) {
                    $prodUpdate['status'] = (int) $row['status'];
                }
                if (array_key_exists('deskripsi', $row)) {
                    $prodUpdate['deskripsi'] = $row['deskripsi'];
                }

                $invUpdate = [];
                foreach (['merek', 'spesifikasi', 'fungsi_singkat', 'semester', 'kondisi', 'prioritas_kebutuhan', 'tags'] as $f) {
                    if (array_key_exists($f, $row)) {
                        $invUpdate[$f] = $row[$f];
                    }
                }
                if (isset($row['harga_beli']) && is_numeric($row['harga_beli'])) {
                    $invUpdate['harga_beli'] = max(0, (float) $row['harga_beli']);
                }
                if (isset($row['sistem_pengadaan']) && in_array($row['sistem_pengadaan'], ['po_jit', 'preloved', 'ready_stock', 'contingent'], true)) {
                    $invUpdate['sistem_pengadaan'] = $row['sistem_pengadaan'];
                }
                if (isset($row['estimasi_lead_time_hari']) && is_numeric($row['estimasi_lead_time_hari'])) {
                    $lead = max(0, (int) $row['estimasi_lead_time_hari']);
                    $invUpdate['estimasi_lead_time_hari'] = $lead;
                    $prodUpdate['pohari'] = $lead;
                    $prodUpdate['preorder'] = ($lead > 0 || ($invUpdate['sistem_pengadaan'] ?? $product->inventory?->sistem_pengadaan) === 'po_jit') ? 1 : 0;
                }

                DB::table('blw_produk')->where('id', $product->id)->update($prodUpdate);
                if ($invUpdate !== []) {
                    DB::table('blw_produk_inventory')->where('idproduk', $product->id)->update($invUpdate);
                }

                $updated++;
            }
        });

        return back()->with('import_summary', "Import selesai: {$updated} SKU diperbarui, {$skipped} baris dilewati.");
    }

    public function storeProduct(Request $request, ImageService $images): RedirectResponse
    {
        $data = $request->validate([
            'kode_sku' => ['required', 'string', 'max:100'],
            'nama' => ['required', 'string', 'max:160'],
            'harga' => ['required', 'integer', 'min:0'],
            'harga_beli' => ['nullable', 'numeric', 'min:0'],
            'stok' => ['required', 'integer', 'min:0'],
            'status' => ['required', 'integer', 'in:0,1'],
            'semester' => ['nullable', 'string', 'max:50'],
            'sistem_pengadaan' => ['required', 'in:po_jit,preloved,ready_stock,contingent'],
            'kondisi' => ['required', 'string', 'max:30'],
            'prioritas_kebutuhan' => ['nullable', 'string', 'max:50'],
            'estimasi_lead_time_hari' => ['nullable', 'integer', 'min:0'],
            'merek' => ['nullable', 'string', 'max:120'],
            'spesifikasi' => ['nullable', 'string', 'max:1000'],
            'fungsi_singkat' => ['nullable', 'string', 'max:1000'],
            'tautan_gambar' => ['nullable', 'string', 'max:1000'],
            'gambar' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:5120'],
            'tags' => ['nullable', 'string', 'max:500'],
            'deskripsi' => ['nullable', 'string'],
        ]);

        $now = now()->format('Y-m-d H:i:s');
        $leadTime = (int) ($data['estimasi_lead_time_hari'] ?? 0);
        $isPo = ($data['sistem_pengadaan'] === 'po_jit' || $leadTime > 0) ? 1 : 0;

        $imageUrl = (string) ($data['tautan_gambar'] ?? '');
        if ($request->hasFile('gambar')) {
            $binary = file_get_contents($request->file('gambar')->getRealPath());
            if ($binary !== false) {
                $imageUrl = $images->saveBinaryAsWebp(
                    $binary,
                    'products',
                    Str::slug($data['kode_sku'] ?: $data['nama']) . '-' . time()
                );
            }
        } elseif ($imageUrl !== '' && preg_match('/^https?:\/\//i', $imageUrl) && ! str_contains($imageUrl, 'drive.google.com/drive/folders/')) {
            $fetched = $this->fetchRemoteImageBinary($imageUrl);
            if ($fetched !== null) {
                $imageUrl = $images->saveBinaryAsWebp(
                    $fetched,
                    'products',
                    Str::slug($data['kode_sku'] ?: $data['nama']) . '-' . time()
                );
            }
        }

        DB::transaction(function () use ($data, $now, $leadTime, $isPo, $imageUrl) {
            $id = DB::table('blw_produk')->insertGetId([
                'tglbuat' => $now,
                'tglupdate' => $now,
                'digital' => 0,
                'akses' => '',
                'demo' => '',
                'demoadmin' => '',
                'nama' => $data['nama'],
                'kode' => $data['kode_sku'],
                'url' => Str::slug($data['nama']) . '-' . strtolower(Str::slug($data['kode_sku'])),
                'deskripsi' => $data['deskripsi'] ?? '',
                'idcat' => 1,
                'berat' => 100,
                'harga' => $data['harga'],
                'hargacoret' => 0,
                'hargareseller' => 0,
                'hargaagen' => 0,
                'hargaagensp' => 0,
                'hargadistri' => 0,
                'afiliasi' => 0,
                'minorder' => 1,
                'stok' => $data['stok'],
                'gudang' => 0,
                'variasi' => '',
                'subvariasi' => '',
                'status' => $data['status'],
                'pohari' => $leadTime,
                'preorder' => $isPo,
            ]);

            DB::table('blw_produk_inventory')->insert([
                'idproduk' => $id,
                'kode_sku' => $data['kode_sku'],
                'merek' => $data['merek'] ?? null,
                'spesifikasi' => $data['spesifikasi'] ?? null,
                'fungsi_singkat' => $data['fungsi_singkat'] ?? null,
                'semester' => $data['semester'] ?? '',
                'sistem_pengadaan' => $data['sistem_pengadaan'],
                'kondisi' => $data['kondisi'],
                'tags' => $data['tags'] ?? '',
                'tautan_gambar' => $imageUrl,
                'prioritas_kebutuhan' => $data['prioritas_kebutuhan'] ?? 'Perlu',
                'status_stok' => $isPo && $data['stok'] <= 0 ? 'Preorder' : ($data['stok'] > 0 ? 'Aman' : 'Habis'),
                'estimasi_lead_time_hari' => $leadTime,
                'stok_minimum' => 0,
                'target_stok' => 0,
                'harga_beli' => max(0, (float) ($data['harga_beli'] ?? 0)),
                'margin_keuntungan' => ($data['harga'] > 0 && ($data['harga_beli'] ?? 0) > 0)
                    ? round((($data['harga'] - (float) $data['harga_beli']) / $data['harga']) * 100, 2)
                    : 0,
            ]);
        });

        return back();
    }

    public function updateProduct(Request $request, int $id, ImageService $images): RedirectResponse
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:160'],
            'harga' => ['required', 'integer', 'min:0'],
            'harga_beli' => ['nullable', 'numeric', 'min:0'],
            'stok' => ['required', 'integer', 'min:0'],
            'status' => ['required', 'integer', 'in:0,1'],
            'semester' => ['nullable', 'string', 'max:50'],
            'sistem_pengadaan' => ['required', 'in:po_jit,preloved,ready_stock,contingent'],
            'kondisi' => ['required', 'string', 'max:30'],
            'prioritas_kebutuhan' => ['nullable', 'string', 'max:50'],
            'estimasi_lead_time_hari' => ['nullable', 'integer', 'min:0'],
            'merek' => ['nullable', 'string', 'max:120'],
            'spesifikasi' => ['nullable', 'string', 'max:1000'],
            'fungsi_singkat' => ['nullable', 'string', 'max:1000'],
            'tautan_gambar' => ['nullable', 'string', 'max:1000'],
            'gambar' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:5120'],
            'tags' => ['nullable', 'string', 'max:500'],
        ]);

        $now = now()->format('Y-m-d H:i:s');
        $leadTime = (int) ($data['estimasi_lead_time_hari'] ?? 0);
        $isPo = ($data['sistem_pengadaan'] === 'po_jit' || $leadTime > 0) ? 1 : 0;

        $imageUrl = (string) ($data['tautan_gambar'] ?? '');
        if ($request->hasFile('gambar')) {
            $binary = file_get_contents($request->file('gambar')->getRealPath());
            if ($binary !== false) {
                $imageUrl = $images->saveBinaryAsWebp(
                    $binary,
                    'products',
                    Str::slug($data['nama']) . '-' . $id . '-' . time()
                );
            }
        } elseif ($imageUrl !== '' && preg_match('/^https?:\/\//i', $imageUrl) && ! str_contains($imageUrl, 'drive.google.com/drive/folders/')) {
            $fetched = $this->fetchRemoteImageBinary($imageUrl);
            if ($fetched !== null) {
                $imageUrl = $images->saveBinaryAsWebp(
                    $fetched,
                    'products',
                    Str::slug($data['nama']) . '-' . $id . '-' . time()
                );
            }
        }

        DB::transaction(function () use ($id, $data, $now, $leadTime, $isPo, $imageUrl) {
            DB::table('blw_produk')->where('id', $id)->update([
                'nama' => $data['nama'],
                'harga' => $data['harga'],
                'stok' => $data['stok'],
                'status' => $data['status'],
                'pohari' => $leadTime,
                'preorder' => $isPo,
                'tglupdate' => $now,
            ]);

            DB::table('blw_produk_inventory')->where('idproduk', $id)->update([
                'merek' => $data['merek'] ?? null,
                'spesifikasi' => $data['spesifikasi'] ?? null,
                'fungsi_singkat' => $data['fungsi_singkat'] ?? null,
                'semester' => $data['semester'] ?? '',
                'sistem_pengadaan' => $data['sistem_pengadaan'],
                'kondisi' => $data['kondisi'],
                'prioritas_kebutuhan' => $data['prioritas_kebutuhan'] ?? 'Perlu',
                'estimasi_lead_time_hari' => $leadTime,
                'tautan_gambar' => $imageUrl,
                'harga_beli' => max(0, (float) ($data['harga_beli'] ?? 0)),
                'margin_keuntungan' => ($data['harga'] > 0 && ($data['harga_beli'] ?? 0) > 0)
                    ? round((($data['harga'] - (float) $data['harga_beli']) / $data['harga']) * 100, 2)
                    : 0,
                'tags' => $data['tags'] ?? '',
            ]);
        });

        return back();
    }

    public function settings(): Response
    {
        return Inertia::render('Admin/Settings', [
            'settings' => Setting::storeInfo(),
        ]);
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:120'],
            'slogan' => ['required', 'string', 'max:255'],
            'wasap' => ['nullable', 'string', 'max:40'],
            'email' => ['nullable', 'email', 'max:120'],
            'alamat' => ['nullable', 'string', 'max:255'],
            'instagram' => ['nullable', 'string', 'max:120'],
            'hero_badge' => ['nullable', 'string', 'max:160'],
            'hero_title' => ['nullable', 'string', 'max:200'],
            'hero_subtitle' => ['nullable', 'string', 'max:500'],
            'announcement_bar' => ['nullable', 'string', 'max:255'],
            'po_min_hari' => ['nullable', 'integer', 'min:1', 'max:90'],
            'po_max_hari' => ['nullable', 'integer', 'min:1', 'max:120'],
            'po_note' => ['nullable', 'string', 'max:500'],
            'ready_stock_note' => ['nullable', 'string', 'max:500'],
            'return_policy' => ['nullable', 'string', 'max:1000'],
            'wm_enabled' => ['nullable', 'boolean'],
            'wm_text' => ['nullable', 'string', 'max:120'],
            'wm_position' => ['nullable', Rule::in(['bottom-right', 'bottom-left', 'top-right', 'center'])],
            'wm_opacity' => ['nullable', 'numeric', 'min:0.1', 'max:1'],
            'wm_frame_enabled' => ['nullable', 'boolean'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp,svg', 'max:2048'],
            'favicon' => ['nullable', 'image', 'mimes:png,ico,webp', 'max:1024'],
        ]);

        $now = now()->format('Y-m-d H:i:s');
        $textFields = [
            'nama',
            'slogan',
            'wasap',
            'email',
            'alamat',
            'instagram',
            'hero_badge',
            'hero_title',
            'hero_subtitle',
            'announcement_bar',
            'po_min_hari',
            'po_max_hari',
            'po_note',
            'ready_stock_note',
            'return_policy',
            'wm_text',
            'wm_position',
            'wm_opacity',
        ];

        foreach ($textFields as $field) {
            DB::table('blw_setting')->updateOrInsert(
                ['field' => $field],
                ['value' => (string) ($data[$field] ?? ''), 'tgl' => $now]
            );
        }

        foreach (['wm_enabled', 'wm_frame_enabled'] as $boolField) {
            DB::table('blw_setting')->updateOrInsert(
                ['field' => $boolField],
                ['value' => $request->boolean($boolField) ? '1' : '0', 'tgl' => $now]
            );
        }

        foreach (['logo', 'favicon'] as $imageField) {
            if ($request->hasFile($imageField)) {
                $file = $request->file($imageField);
                $ext = $file->getClientOriginalExtension() ?: 'png';
                $filename = "{$imageField}-" . time() . ".{$ext}";
                Storage::disk('public')->putFileAs('brand', $file, $filename);

                DB::table('blw_setting')->updateOrInsert(
                    ['field' => $imageField],
                    ['value' => "/storage/brand/{$filename}", 'tgl' => $now]
                );
            }
        }

        return back();
    }

    public function seoSettings(): Response
    {
        return Inertia::render('Admin/SeoSettings', [
            'settings' => Setting::storeInfo(),
        ]);
    }

    public function updateSeoSettings(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'meta_title' => ['required', 'string', 'max:160'],
            'meta_description' => ['required', 'string', 'max:320'],
            'meta_keywords' => ['nullable', 'string', 'max:500'],
            'meta_robots' => ['required', Rule::in(['index, follow', 'noindex, nofollow', 'index, nofollow', 'noindex, follow'])],
            'meta_theme_color' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'twitter_card' => ['required', 'in:summary,summary_large_image'],
            'meta_image' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:4096'],
        ]);

        $now = now()->format('Y-m-d H:i:s');
        $textFields = [
            'meta_title',
            'meta_description',
            'meta_keywords',
            'meta_robots',
            'meta_theme_color',
            'twitter_card',
        ];

        foreach ($textFields as $field) {
            DB::table('blw_setting')->updateOrInsert(
                ['field' => $field],
                ['value' => (string) ($data[$field] ?? ''), 'tgl' => $now]
            );
        }

        if ($request->hasFile('meta_image')) {
            $file = $request->file('meta_image');
            $ext = $file->getClientOriginalExtension() ?: 'png';
            $filename = 'og-thumbnail-' . time() . ".{$ext}";
            Storage::disk('public')->putFileAs('brand', $file, $filename);

            DB::table('blw_setting')->updateOrInsert(
                ['field' => 'meta_image'],
                ['value' => "/storage/brand/{$filename}", 'tgl' => $now]
            );
        }

        return back();
    }

    public function searchProductImages(Request $request): JsonResponse
    {
        $query = trim((string) $request->query('q', ''));
        if ($query === '') {
            return response()->json(['items' => []]);
        }

        $key = (string) config('services.google_search.key');
        $cx = (string) config('services.google_search.cx');

        if ($key === '' || $cx === '') {
            return response()->json([
                'message' => 'GOOGLE_SEARCH_KEY / GOOGLE_CX belum dikonfigurasi di .env.',
                'items' => [],
            ], 422);
        }

        try {
            $res = Http::timeout(15)->get('https://www.googleapis.com/customsearch/v1', [
                'key' => $key,
                'cx' => $cx,
                'q' => $query,
                'searchType' => 'image',
                'num' => 8,
                'safe' => 'active',
            ]);

            if ($res->failed()) {
                return response()->json([
                    'message' => 'Google Search API error: ' . ($res->json('error.message') ?? $res->status()),
                    'items' => [],
                ], 502);
            }

            $items = collect($res->json('items', []))->map(fn ($item) => [
                'title' => (string) ($item['title'] ?? ''),
                'link' => (string) ($item['link'] ?? ''),
                'thumbnail' => (string) ($item['image']['thumbnailLink'] ?? ($item['link'] ?? '')),
                'context' => (string) ($item['image']['contextLink'] ?? ''),
            ])->filter(fn ($i) => $i['link'] !== '')->values();

            return response()->json(['items' => $items]);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Gagal menghubungi Google Search: ' . $e->getMessage(),
                'items' => [],
            ], 502);
        }
    }

    public function proxyProductImage(Request $request): HttpResponse
    {
        $url = trim((string) $request->query('url', ''));
        if (! preg_match('/^https?:\/\//i', $url)) {
            abort(400, 'URL tidak valid.');
        }

        $binary = $this->fetchRemoteImageBinary($url);
        if ($binary === null) {
            abort(404, 'Gambar tidak dapat diambil.');
        }

        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->buffer($binary) ?: 'image/jpeg';

        return response($binary, 200, [
            'Content-Type' => $mime,
            'Cache-Control' => 'private, max-age=300',
        ]);
    }

    private function fetchRemoteImageBinary(string $url): ?string
    {
        try {
            $res = Http::timeout(20)
                ->withHeaders(['User-Agent' => 'MolarisImageFetcher/1.0'])
                ->withOptions(['allow_redirects' => true])
                ->get($url);

            if ($res->failed()) {
                return null;
            }

            $body = $res->body();
            if ($body === '' || @imagecreatefromstring($body) === false) {
                return null;
            }

            return $body;
        } catch (\Throwable) {
            return null;
        }
    }
}
