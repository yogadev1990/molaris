<?php

namespace App\Http\Controllers;

use App\Jobs\SendOrderWhatsappJob;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Setting;
use App\Services\CartService;
use App\Services\XenditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public static function couriers(): array
    {
        return [
            [
                'code' => 'ambil_kos',
                'name' => 'Ambil Sendiri ke Kos',
                'description' => 'Gratis ongkir — ambil langsung ke kos setelah konfirmasi jadwal.',
                'ongkir' => 0,
            ],
            [
                'code' => 'janjian_kampus',
                'name' => 'Janjian di Kampus (KG Indralaya)',
                'description' => 'Gratis ongkir — COD / serah terima di area kampus sesuai jadwal.',
                'ongkir' => 0,
            ],
            [
                'code' => 'gojek',
                'name' => 'Gojek / Instant Kurir',
                'description' => 'Pengiriman cepat ke alamat Anda via Gojek/Grab Instant.',
                'ongkir' => (int) env('GOJEK_FLAT_ONGKIR', 15000),
            ],
        ];
    }

    private function sharedProps(): array
    {
        $cart = app(CartService::class)->getItems();

        return [
            'store' => Setting::storeInfo(),
            'cartCount' => (int) array_sum(array_column($cart, 'qty')),
            'cartItems' => $cart,
        ];
    }

    public function index(Request $request, CartService $cartService): Response|RedirectResponse
    {
        $cart = $cartService->getItems();
        if (empty($cart)) {
            return redirect()->route('shop');
        }

        $user = $request->user();

        return Inertia::render('Checkout', [
            ...$this->sharedProps(),
            'couriers' => self::couriers(),
            'xenditReady' => app(XenditService::class)->isConfigured(),
            'prefill' => [
                'nama' => $user?->name ?? '',
                'email' => $user?->email ?? '',
                'no_wa' => $user?->no_wa ?? '',
            ],
        ]);
    }

    public function store(Request $request, XenditService $xendit, CartService $cartService): RedirectResponse
    {
        $cart = $cartService->getItems();
        if (empty($cart)) {
            return redirect()->route('shop');
        }

        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:120'],
            'no_wa' => ['required', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:120'],
            'semester_angkatan' => ['nullable', 'string', 'max:80'],
            'kurir' => ['required', 'in:ambil_kos,janjian_kampus,gojek'],
            'catatan_lokasi' => ['nullable', 'string', 'max:500'],
            'catatan' => ['nullable', 'string', 'max:500'],
        ]);

        $courier = collect(self::couriers())->firstWhere('code', $validated['kurir']);
        $ongkir = (int) ($courier['ongkir'] ?? 0);

        $productIds = array_column($cart, 'id');
        $products = Product::whereIn('id', $productIds)->get()->keyBy('id');

        $subtotal = 0;
        $hasPreorder = false;
        $totalWeight = 0;

        foreach ($cart as $item) {
            $product = $products->get($item['id']);
            if (! $product) {
                continue;
            }
            $qty = max(1, (int) $item['qty']);
            $subtotal += $product->harga * $qty;
            $totalWeight += max(100, (int) $product->berat) * $qty;
            if ($product->preorder === 1) {
                $hasPreorder = true;
            }
        }

        $total = $subtotal + $ongkir;
        $now = now()->format('Y-m-d H:i:s');
        $expires = now()->addDay()->format('Y-m-d H:i:s');
        $invoiceCode = 'INV-' . date('ymd') . '-' . strtoupper(Str::random(5));
        $orderCode = 'MLR-' . date('ymd') . '-' . strtoupper(Str::random(5));

        $userId = (int) ($request->user()?->id ?? 0);

        $payment = DB::transaction(function () use (
            $userId,
            $cart,
            $products,
            $validated,
            $courier,
            $ongkir,
            $total,
            $totalWeight,
            $hasPreorder,
            $now,
            $expires,
            $invoiceCode,
            $orderCode
        ) {
            $payment = Payment::create([
                'invoice' => $invoiceCode,
                'usrid' => $userId,
                'usrid_temp' => 0,
                'tipeco' => 0,
                'tgl' => $now,
                'tglupdate' => $now,
                'digital' => 0,
                'total' => $total,
                'saldo' => 0,
                'transfer' => $total,
                'kodebayar' => 0,
                'voucher' => 0,
                'diskon' => 0,
                'metode' => 2,
                'metode_bayar' => 0,
                'biaya_cod' => 0,
                'status' => 0,
                'kadaluarsa' => $expires,
                'midtrans_id' => '',
                'midtrans_pdf' => '',
                'tripay_ref' => 'xendit',
                'tripay_metode' => 'xendit_invoice',
            ]);

            $order = Order::create([
                'orderid' => $orderCode,
                'tgl' => $now,
                'tglupdate' => $now,
                'kadaluarsa' => $expires,
                'usrid' => $userId,
                'usrid_temp' => 0,
                'tipeco' => 0,
                'digital' => 0,
                'gudang' => 0,
                'dropship' => $validated['nama'],
                'dropshipnomer' => $validated['no_wa'],
                'dropshipalamat' => trim((string) ($validated['catatan_lokasi'] ?? '')),
                'alamat' => 0,
                'po' => $hasPreorder ? 1 : 0,
                'berat' => $totalWeight,
                'ongkir' => $ongkir,
                'kurir' => $validated['kurir'],
                'paket' => $courier['name'],
                'dari' => 0,
                'tujuan' => 0,
                'cod' => 0,
                'biaya_cod' => 0,
                'resi' => '',
                'resimarketplace' => '',
                'kirim' => '1970-01-01 00:00:00',
                'status' => 0,
                'idbayar' => $payment->id,
                'selesai' => '1970-01-01 00:00:00',
                'ajukanbatal' => 0,
                'keterangan' => trim(
                    (! empty($validated['semester_angkatan']) ? "[Sem/Angkatan: {$validated['semester_angkatan']}] " : '')
                    . trim((string) ($validated['catatan'] ?? ''))
                ),
            ]);

            foreach ($cart as $item) {
                $product = $products->get($item['id']);
                if (! $product) {
                    continue;
                }
                OrderItem::create([
                    'usrid' => $userId,
                    'usrid_temp' => 0,
                    'variasi' => 0,
                    'idproduk' => $product->id,
                    'digital' => $product->digital,
                    'gudang' => $product->gudang,
                    'tgl' => $now,
                    'jumlah' => max(1, (int) $item['qty']),
                    'harga' => $product->harga,
                    'diskon' => 0,
                    'keterangan' => '',
                    'idtransaksi' => $order->id,
                    'idpo' => 0,
                ]);
            }

            return $payment;
        });

        if ($xendit->isConfigured()) {
            try {
                $invoice = $xendit->createInvoice([
                    'external_id' => $payment->invoice,
                    'amount' => $total,
                    'description' => "Pembayaran {$payment->invoice} — Molaris Dental Supply",
                    'customer' => array_filter([
                        'given_names' => $validated['nama'],
                        'mobile_number' => $validated['no_wa'],
                        'email' => $validated['email'] ?? null,
                    ]),
                    'success_redirect_url' => route('order.show', ['invoice' => $payment->invoice]),
                    'failure_redirect_url' => route('order.show', ['invoice' => $payment->invoice]),
                    'currency' => 'IDR',
                ]);

                $payment->update([
                    'midtrans_id' => $invoice['id'],
                    'midtrans_pdf' => $invoice['invoice_url'],
                    'tglupdate' => now()->format('Y-m-d H:i:s'),
                ]);
            } catch (\Throwable $e) {
                session()->flash('payment_warning', $e->getMessage());
            }
        }

        $cartService->clear();

        SendOrderWhatsappJob::dispatch($payment->id, 'created');

        return redirect()->route('order.show', ['invoice' => $payment->invoice]);
    }

    public function myOrders(Request $request): Response
    {
        $userId = (int) $request->user()->id;
        $orders = Order::with('payment')
            ->where('usrid', $userId)
            ->orderByDesc('id')
            ->limit(50)
            ->get()
            ->map(fn (Order $o) => [
                'id' => $o->id,
                'orderid' => $o->orderid,
                'invoice' => $o->payment?->invoice ?? $o->orderid,
                'status' => $o->payment?->status ?? $o->status,
                'total' => $o->payment?->total ?? 0,
                'kurir_name' => $o->paket,
                'tgl' => $o->tgl,
                'xendit_url' => $o->payment?->midtrans_pdf ?: null,
            ]);

        return Inertia::render('MyOrders', [
            ...$this->sharedProps(),
            'orders' => $orders,
        ]);
    }

    public function track(Request $request): Response|RedirectResponse
    {
        $code = trim((string) $request->query('code', ''));
        if ($code !== '') {
            $order = Order::with('payment')->where('orderid', $code)->first();
            if ($order?->payment) {
                return redirect()->route('order.show', ['invoice' => $order->payment->invoice]);
            }

            return redirect()->route('order.show', ['invoice' => $code]);
        }

        return Inertia::render('OrderStatus', [
            ...$this->sharedProps(),
            'order' => null,
            'searchedCode' => '',
        ]);
    }

    public function showOrder(string $invoice): Response
    {
        $payment = Payment::where('invoice', $invoice)->first();
        $order = $payment
            ? Order::with('items.product.inventory')->where('idbayar', $payment->id)->first()
            : Order::with(['payment', 'items.product.inventory'])->where('orderid', $invoice)->first();

        if (! $payment && $order?->payment) {
            $payment = $order->payment;
        }

        $orderData = null;
        if ($payment && $order) {
            $orderData = [
                'invoice' => $payment->invoice,
                'orderid' => $order->orderid,
                'status' => $payment->status,
                'total' => $payment->total,
                'ongkir' => $order->ongkir,
                'kurir_code' => $order->kurir,
                'kurir_name' => $order->paket,
                'nama' => $order->dropship,
                'no_wa' => $order->dropshipnomer,
                'catatan_lokasi' => $order->dropshipalamat,
                'catatan' => $order->keterangan,
                'tgl' => $order->tgl,
                'kadaluarsa' => $payment->kadaluarsa,
                'xendit_url' => $payment->midtrans_pdf ?: null,
                'items' => $order->items->map(function (OrderItem $item) {
                    $card = $item->product?->toCardArray(config('app.legacy_cdn_url'));
                    return [
                        'id' => $item->id,
                        'nama' => $card['nama'] ?? "Produk #{$item->idproduk}",
                        'kode_sku' => $card['kode_sku'] ?? '-',
                        'image_url' => $card['image_url'] ?? null,
                        'jumlah' => $item->jumlah,
                        'harga' => $item->harga,
                    ];
                })->values(),
            ];
        }

        return Inertia::render('OrderStatus', [
            ...$this->sharedProps(),
            'order' => $orderData,
            'searchedCode' => $invoice,
            'paymentWarning' => session('payment_warning'),
        ]);
    }
}
