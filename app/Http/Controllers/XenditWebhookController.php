<?php

namespace App\Http\Controllers;

use App\Jobs\SendOrderWhatsappJob;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductInventory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class XenditWebhookController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $expectedToken = (string) config('services.xendit.callback_token');
        $incomingToken = (string) $request->header('x-callback-token', '');

        if ($expectedToken !== '' && ! hash_equals($expectedToken, $incomingToken)) {
            return response()->json(['message' => 'Invalid callback token'], 403);
        }

        $externalId = (string) $request->input('external_id', '');
        $xenditId = (string) $request->input('id', '');
        $status = strtoupper((string) $request->input('status', ''));

        $payment = Payment::query()
            ->when($externalId !== '', fn ($q) => $q->where('invoice', $externalId))
            ->when($externalId === '' && $xenditId !== '', fn ($q) => $q->where('midtrans_id', $xenditId))
            ->first();

        if (! $payment) {
            return response()->json(['message' => 'Invoice not found'], 404);
        }

        $now = now()->format('Y-m-d H:i:s');

        if (in_array($status, ['PAID', 'SETTLED'], true) && $payment->status !== 1) {
            DB::transaction(function () use ($payment, $now) {
                $payment->update(['status' => 1, 'tglupdate' => $now]);

                $orders = Order::with('items')->where('idbayar', $payment->id)->get();
                foreach ($orders as $order) {
                    $order->update(['status' => 1, 'tglupdate' => $now]);

                    foreach ($order->items as $item) {
                        $product = Product::find($item->idproduk);
                        if ($product && $product->stok > 0) {
                            $nextStock = max(0, $product->stok - $item->jumlah);
                            $product->update(['stok' => $nextStock, 'tglupdate' => $now]);

                            $inv = ProductInventory::where('idproduk', $product->id)->first();
                            if ($inv) {
                                $nextStatus = $nextStock <= 0
                                    ? ($inv->sistem_pengadaan === 'po_jit' ? 'Pre-Order (JIT)' : 'Habis')
                                    : ($nextStock <= $inv->stok_minimum ? 'Menipis' : 'Aman');
                                $inv->update(['status_stok' => $nextStatus]);
                            }
                        }
                    }
                }
            });

            SendOrderWhatsappJob::dispatch($payment->id, 'paid');
        } elseif ($status === 'EXPIRED' && $payment->status === 0) {
            $payment->update(['status' => 3, 'tglupdate' => $now]);
            Order::where('idbayar', $payment->id)->update(['status' => 4, 'tglupdate' => $now]);
            SendOrderWhatsappJob::dispatch($payment->id, 'expired');
        }

        return response()->json(['received' => true]);
    }
}
