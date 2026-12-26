<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\PoBatch;
use App\Models\ProductInventory;
use App\Models\Setting;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminRecapController extends Controller
{
    /**
     * Build filtered orders and normalized filter values for recap & exports.
     *
     * @return array{filters: array<string, string>, orders: Collection<int, Order>, supplierRows: Collection<int, array<string, mixed>>, distributionRows: Collection<int, array<string, mixed>>}
     */
    private function buildRecapData(Request $request): array
    {
        $from = trim((string) $request->query('dari', now()->startOfMonth()->format('Y-m-d')));
        $to = trim((string) $request->query('sampai', now()->format('Y-m-d')));
        $procurement = trim((string) $request->query('pengadaan', ''));
        $status = trim((string) $request->query('status', '1'));
        $search = trim((string) $request->query('cari', ''));

        $query = Order::with(['payment', 'items.product.inventory'])
            ->when($from !== '', fn ($q) => $q->where('tgl', '>=', "{$from} 00:00:00"))
            ->when($to !== '', fn ($q) => $q->where('tgl', '<=', "{$to} 23:59:59"))
            ->when($status !== '', fn ($q) => $q->where('status', (int) $status))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('orderid', 'like', "%{$search}%")
                        ->orWhere('dropship', 'like', "%{$search}%")
                        ->orWhere('dropshipnomer', 'like', "%{$search}%")
                        ->orWhereHas('payment', fn ($p) => $p->where('invoice', 'like', "%{$search}%"));
                });
            })
            ->when($procurement !== '', function ($q) use ($procurement) {
                $q->whereHas('items.product', function ($prod) use ($procurement) {
                    if ($procurement === 'ready_stock') {
                        $prod->where(function ($p) use ($procurement) {
                            $p->whereHas('inventory', fn ($inv) => $inv->where('sistem_pengadaan', $procurement))
                                ->orWhereDoesntHave('inventory');
                        });
                    } else {
                        $prod->whereHas('inventory', fn ($inv) => $inv->where('sistem_pengadaan', $procurement));
                    }
                });
            })
            ->orderByDesc('id');

        $orders = $query->get();

        $supplierMap = [];
        $distributionRows = collect();

        foreach ($orders as $order) {
            $matchedItems = [];

            foreach ($order->items as $item) {
                $product = $item->product;
                $inv = $product?->inventory;
                $itemProcurement = $inv?->sistem_pengadaan ?: 'ready_stock';

                if ($procurement !== '' && $itemProcurement !== $procurement) {
                    continue;
                }

                $matchedItems[] = [
                    'product_id' => $item->idproduk,
                    'kode' => $product?->kode ?? '-',
                    'nama' => $product?->nama ?? "Produk #{$item->idproduk}",
                    'jumlah' => (int) $item->jumlah,
                    'harga' => (int) $item->harga,
                    'sistem_pengadaan' => $itemProcurement,
                    'sistem_pengadaan_label' => ProductInventory::labelFor($itemProcurement),
                ];

                $key = (string) $item->idproduk;
                if (! isset($supplierMap[$key])) {
                    $supplierMap[$key] = [
                        'product_id' => (int) $item->idproduk,
                        'kode' => $product?->kode ?? '-',
                        'nama' => $product?->nama ?? "Produk #{$item->idproduk}",
                        'merek' => trim((string) ($inv?->merek ?? '')),
                        'spesifikasi' => trim((string) ($inv?->spesifikasi ?? '')),
                        'sistem_pengadaan' => $itemProcurement,
                        'sistem_pengadaan_label' => ProductInventory::labelFor($itemProcurement),
                        'lead_time_hari' => (int) ($inv?->estimasi_lead_time_hari ?? $product?->pohari ?? 0),
                        'harga_beli' => (float) ($inv?->harga_beli ?? 0),
                        'harga_jual' => (int) $item->harga,
                        'total_qty' => 0,
                        'subtotal_beli' => 0.0,
                        'subtotal_jual' => 0,
                        'order_ids' => [],
                        'pembeli' => [],
                    ];
                }

                $qty = (int) $item->jumlah;
                $supplierMap[$key]['total_qty'] += $qty;
                $supplierMap[$key]['subtotal_beli'] += $qty * (float) ($inv?->harga_beli ?? 0);
                $supplierMap[$key]['subtotal_jual'] += $qty * (int) $item->harga;
                $supplierMap[$key]['order_ids'][$order->id] = true;
                $supplierMap[$key]['pembeli'][] = "{$order->dropship} ({$qty}x)";
            }

            if ($matchedItems === []) {
                continue;
            }

            $distributionRows->push([
                'id' => $order->id,
                'orderid' => $order->orderid,
                'invoice' => $order->payment?->invoice ?? $order->orderid,
                'tgl' => $order->tgl,
                'nama' => $order->dropship,
                'no_wa' => $order->dropshipnomer,
                'lokasi' => $order->dropshipalamat,
                'catatan' => $order->keterangan,
                'kurir' => $order->paket,
                'ongkir' => (int) $order->ongkir,
                'resi' => (string) ($order->resi ?? ''),
                'status' => (int) $order->status,
                'payment_status' => (int) ($order->payment?->status ?? 0),
                'total' => (int) ($order->payment?->total ?? 0),
                'items' => $matchedItems,
            ]);
        }

        $supplierRows = collect(array_values($supplierMap))
            ->map(function (array $row) {
                $row['jumlah_order'] = count($row['order_ids']);
                unset($row['order_ids']);
                $row['pembeli_ringkas'] = implode(', ', array_slice($row['pembeli'], 0, 8))
                    . (count($row['pembeli']) > 8 ? ' +' . (count($row['pembeli']) - 8) . ' lainnya' : '');
                unset($row['pembeli']);
                return $row;
            })
            ->sortByDesc('total_qty')
            ->values();

        return [
            'filters' => [
                'dari' => $from,
                'sampai' => $to,
                'pengadaan' => $procurement,
                'status' => $status,
                'cari' => $search,
            ],
            'orders' => $orders,
            'supplierRows' => $supplierRows,
            'distributionRows' => $distributionRows,
        ];
    }

    public function index(Request $request): Response
    {
        $recap = $this->buildRecapData($request);

        $breakdown = [
            'po_jit' => ['label' => 'PO (Just-in-Time)', 'qty' => 0, 'omzet' => 0],
            'ready_stock' => ['label' => 'Ready Stock', 'qty' => 0, 'omzet' => 0],
            'preloved' => ['label' => 'Preloved', 'qty' => 0, 'omzet' => 0],
            'contingent' => ['label' => 'Contingent', 'qty' => 0, 'omzet' => 0],
        ];

        foreach ($recap['supplierRows'] as $row) {
            $code = $row['sistem_pengadaan'];
            if (! isset($breakdown[$code])) {
                $breakdown[$code] = [
                    'label' => $row['sistem_pengadaan_label'],
                    'qty' => 0,
                    'omzet' => 0,
                ];
            }
            $breakdown[$code]['qty'] += $row['total_qty'];
            $breakdown[$code]['omzet'] += $row['subtotal_jual'];
        }

        return Inertia::render('Admin/Recap', [
            'filters' => $recap['filters'],
            'summary' => [
                'total_orders' => $recap['distributionRows']->count(),
                'total_sku' => $recap['supplierRows']->count(),
                'total_qty' => (int) $recap['supplierRows']->sum('total_qty'),
                'total_omzet' => (int) $recap['supplierRows']->sum('subtotal_jual'),
                'total_modal' => (float) $recap['supplierRows']->sum('subtotal_beli'),
                'breakdown' => $breakdown,
            ],
            'supplierRows' => $recap['supplierRows'],
            'distributionRows' => $recap['distributionRows'],
        ]);
    }

    public function exportSupplier(Request $request): StreamedResponse
    {
        $recap = $this->buildRecapData($request);
        $f = $recap['filters'];
        $batch = trim((string) $request->query('batch', ''));
        $filename = "rekap-supplier-{$f['dari']}-sd-{$f['sampai']}.csv";

        return response()->streamDownload(function () use ($recap, $f, $batch) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");

            fputcsv($out, ['LAPORAN REKAP SUPPLIER / BATCH PENGADAAN MOLARIS']);
            fputcsv($out, ['Periode', "{$f['dari']} s/d {$f['sampai']}", 'Batch/Catatan', $batch ?: '-']);
            fputcsv($out, []);
            fputcsv($out, [
                'Kode SKU',
                'Nama Produk',
                'Sistem Pengadaan',
                'Total Qty',
                'Jumlah Order',
                'Lead Time (Hari)',
                'Harga Beli Satuan',
                'Subtotal Modal',
                'Harga Jual Satuan',
                'Subtotal Jual',
                'Daftar Pembeli',
            ]);

            foreach ($recap['supplierRows'] as $row) {
                fputcsv($out, [
                    $row['kode'],
                    $row['nama'],
                    $row['sistem_pengadaan_label'],
                    $row['total_qty'],
                    $row['jumlah_order'],
                    $row['lead_time_hari'],
                    $row['harga_beli'],
                    $row['subtotal_beli'],
                    $row['harga_jual'],
                    $row['subtotal_jual'],
                    $row['pembeli_ringkas'],
                ]);
            }

            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function exportDistribution(Request $request): StreamedResponse
    {
        $recap = $this->buildRecapData($request);
        $f = $recap['filters'];
        $batch = trim((string) $request->query('batch', ''));
        $filename = "rekap-distribusi-{$f['dari']}-sd-{$f['sampai']}.csv";

        $statusLabels = [
            0 => 'Belum Bayar',
            1 => 'Diproses',
            2 => 'Dikirim',
            3 => 'Selesai',
            4 => 'Batal',
        ];

        return response()->streamDownload(function () use ($recap, $f, $batch, $statusLabels) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");

            fputcsv($out, ['LAPORAN REKAP DISTRIBUSI & PACKING MOLARIS']);
            fputcsv($out, ['Periode', "{$f['dari']} s/d {$f['sampai']}", 'Batch/Catatan', $batch ?: '-']);
            fputcsv($out, []);
            fputcsv($out, [
                'Invoice',
                'Order ID',
                'Tanggal',
                'Nama Pembeli',
                'No WhatsApp',
                'Kurir',
                'Lokasi / Alamat',
                'Catatan Pembeli',
                'Daftar Item',
                'Sistem Pengadaan',
                'Total Pembayaran',
                'Status Order',
                'No Resi',
            ]);

            foreach ($recap['distributionRows'] as $row) {
                $itemSummary = collect($row['items'])
                    ->map(fn ($it) => "{$it['nama']} ({$it['jumlah']}x)")
                    ->implode('; ');
                $procurements = collect($row['items'])
                    ->pluck('sistem_pengadaan_label')
                    ->unique()
                    ->implode(', ');

                fputcsv($out, [
                    $row['invoice'],
                    $row['orderid'],
                    $row['tgl'],
                    $row['nama'],
                    $row['no_wa'],
                    $row['kurir'],
                    $row['lokasi'],
                    $row['catatan'],
                    $itemSummary,
                    $procurements,
                    $row['total'],
                    $statusLabels[$row['status']] ?? (string) $row['status'],
                    $row['resi'],
                ]);
            }

            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function bulkUpdateStatus(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'order_ids' => ['required', 'array', 'min:1'],
            'order_ids.*' => ['integer'],
            'status' => ['required', 'integer', 'min:0', 'max:4'],
        ]);

        $now = now()->format('Y-m-d H:i:s');

        DB::transaction(function () use ($data, $now) {
            $update = [
                'status' => $data['status'],
                'tglupdate' => $now,
            ];
            if ($data['status'] === 2) {
                $update['kirim'] = $now;
            } elseif ($data['status'] === 3) {
                $update['selesai'] = $now;
            }

            Order::whereIn('id', $data['order_ids'])->update($update);
        });

        return back();
    }

    public function pdfDistributor(Request $request): View
    {
        $recap = $this->buildRecapData($request);

        return view('reports.distributor-po', [
            'store' => Setting::storeInfo(),
            'filters' => $recap['filters'],
            'batch' => trim((string) $request->query('batch', '')),
            'supplierRows' => $recap['supplierRows'],
            'totalOrders' => $recap['distributionRows']->count(),
            'totalQty' => (int) $recap['supplierRows']->sum('total_qty'),
            'totalModal' => (float) $recap['supplierRows']->sum('subtotal_beli'),
            'totalJual' => (int) $recap['supplierRows']->sum('subtotal_jual'),
            'generatedAt' => now()->format('d M Y, H:i') . ' WIB',
            'docNumber' => 'PO-MOLARIS-' . now()->format('Ymd-His'),
        ]);
    }

    public function pdfPacking(Request $request): View
    {
        $recap = $this->buildRecapData($request);
        $singleOrderId = (int) $request->query('order_id', 0);

        $rows = $recap['distributionRows'];
        if ($singleOrderId > 0) {
            $rows = $rows->where('id', $singleOrderId)->values();
        }

        return view('reports.client-packing', [
            'store' => Setting::storeInfo(),
            'batch' => trim((string) $request->query('batch', '')),
            'distributionRows' => $rows,
            'generatedAt' => now()->format('d M Y, H:i') . ' WIB',
        ]);
    }

    public function batches(): Response
    {
        $batches = PoBatch::query()
            ->orderByDesc('id')
            ->paginate(20)
            ->through(fn (PoBatch $b) => [
                'id' => $b->id,
                'batch_code' => $b->batch_code,
                'label' => $b->label,
                'dari_tgl' => $b->dari_tgl,
                'sampai_tgl' => $b->sampai_tgl,
                'sistem_pengadaan' => $b->sistem_pengadaan,
                'cutoff_at' => $b->cutoff_at,
                'eta_supplier' => $b->eta_supplier,
                'distribusi_mulai' => $b->distribusi_mulai,
                'total_orders' => $b->total_orders,
                'total_qty' => $b->total_qty,
                'total_modal' => $b->total_modal,
                'total_omzet' => $b->total_omzet,
                'status' => $b->status,
                'catatan' => $b->catatan,
                'created_at' => $b->created_at?->format('Y-m-d H:i') ?? '-',
            ]);

        return Inertia::render('Admin/Batches', [
            'batches' => $batches,
        ]);
    }

    public function storeBatch(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'label' => ['required', 'string', 'max:180'],
            'cutoff_at' => ['nullable', 'string', 'max:120'],
            'eta_supplier' => ['nullable', 'string', 'max:120'],
            'distribusi_mulai' => ['nullable', 'string', 'max:120'],
            'catatan' => ['nullable', 'string', 'max:1000'],
        ]);

        $recap = $this->buildRecapData($request);
        $orderIds = $recap['distributionRows']->pluck('id')->all();

        if ($orderIds === []) {
            return back()->withErrors(['batch' => 'Tidak ada pesanan pada filter saat ini untuk disimpan ke batch.']);
        }

        $batchCode = 'BATCH-' . date('ymd') . '-' . strtoupper(Str::random(4));

        DB::transaction(function () use ($data, $recap, $orderIds, $batchCode, $request) {
            $batch = PoBatch::create([
                'batch_code' => $batchCode,
                'label' => $data['label'],
                'dari_tgl' => $recap['filters']['dari'],
                'sampai_tgl' => $recap['filters']['sampai'],
                'sistem_pengadaan' => $recap['filters']['pengadaan'],
                'cutoff_at' => $data['cutoff_at'] ?? null,
                'eta_supplier' => $data['eta_supplier'] ?? null,
                'distribusi_mulai' => $data['distribusi_mulai'] ?? null,
                'total_orders' => count($orderIds),
                'total_qty' => (int) $recap['supplierRows']->sum('total_qty'),
                'total_modal' => (float) $recap['supplierRows']->sum('subtotal_beli'),
                'total_omzet' => (int) $recap['supplierRows']->sum('subtotal_jual'),
                'status' => 'ordered_to_supplier',
                'catatan' => $data['catatan'] ?? null,
                'created_by' => $request->user()?->id,
            ]);

            $batch->orders()->syncWithoutDetaching($orderIds);
        });

        return redirect()->route('admin.batches');
    }

    public function updateBatchStatus(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:draft,ordered_to_supplier,arrived,distributing,completed'],
            'sync_orders' => ['nullable', 'boolean'],
        ]);

        $batch = PoBatch::with('orders')->findOrFail($id);
        $batch->update(['status' => $data['status']]);

        if (! empty($data['sync_orders'])) {
            $orderStatus = match ($data['status']) {
                'distributing' => 2,
                'completed' => 3,
                default => null,
            };

            if ($orderStatus !== null) {
                $now = now()->format('Y-m-d H:i:s');
                $update = ['status' => $orderStatus, 'tglupdate' => $now];
                if ($orderStatus === 2) {
                    $update['kirim'] = $now;
                } elseif ($orderStatus === 3) {
                    $update['selesai'] = $now;
                }

                $orderIds = $batch->orders->pluck('id')->all();
                if ($orderIds !== []) {
                    Order::whereIn('id', $orderIds)->update($update);
                }
            }
        }

        return back();
    }
}
