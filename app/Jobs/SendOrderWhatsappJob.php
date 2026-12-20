<?php

namespace App\Jobs;

use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use App\Services\WhatsappService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendOrderWhatsappJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [10, 60];

    public function __construct(
        public int $paymentId,
        public string $event // 'created' | 'paid' | 'expired'
    ) {}

    public function handle(WhatsappService $whatsapp): void
    {
        $payment = Payment::find($this->paymentId);
        if (! $payment) {
            return;
        }

        $order = Order::with('items.product')->where('idbayar', $payment->id)->first();
        if (! $order) {
            return;
        }

        $totalFormatted = 'Rp ' . number_format($payment->total, 0, ',', '.');
        $buyerPhone = (string) $order->dropshipnomer;
        $buyerEmail = $order->usrid ? User::find($order->usrid)?->email : null;
        $cfg = $whatsapp->getConfig();

        if ($this->event === 'created') {
            $itemLines = $order->items->map(function ($item) {
                $name = $item->product?->nama ?? "Produk #{$item->idproduk}";
                return "- {$name} x{$item->jumlah}";
            })->implode("\n");

            $payLine = $payment->midtrans_pdf
                ? "\nLink Pembayaran Xendit:\n{$payment->midtrans_pdf}\n"
                : "\nStatus: Menunggu konfirmasi pembayaran.\n";

            $buyerMsg = "*MOLARIS — Pesanan Dibuat*\n"
                . "Halo {$order->dropship}, pesanan Anda telah kami terima.\n\n"
                . "Invoice: *{$payment->invoice}*\n"
                . "Order ID: {$order->orderid}\n"
                . "Pengiriman: {$order->paket}\n"
                . "Total: *{$totalFormatted}*\n\n"
                . "Item:\n{$itemLines}\n"
                . $payLine;

            $whatsapp->sendMessage($buyerPhone, $buyerMsg);
            $this->sendEmail($buyerEmail, "Pesanan Dibuat — {$payment->invoice}", $buyerMsg);

            if ($cfg['admin_phone'] !== '') {
                $adminMsg = "*[Order Baru Molaris]* {$payment->invoice}\n"
                    . "Pembeli: {$order->dropship} ({$order->dropshipnomer})\n"
                    . "Kurir: {$order->paket}\n"
                    . "Total: {$totalFormatted}";
                $whatsapp->sendMessage($cfg['admin_phone'], $adminMsg);
            }
        } elseif ($this->event === 'paid') {
            $buyerMsg = "*MOLARIS — Pembayaran Lunas*\n"
                . "Terima kasih {$order->dropship}! Pembayaran untuk invoice *{$payment->invoice}* ({$totalFormatted}) telah kami terima.\n"
                . "Pengiriman: {$order->paket}\n"
                . "Tim kami sedang menyiapkan pesanan Anda.";

            $whatsapp->sendMessage($buyerPhone, $buyerMsg);
            $this->sendEmail($buyerEmail, "Pembayaran Lunas — {$payment->invoice}", $buyerMsg);

            if ($cfg['admin_phone'] !== '') {
                $adminMsg = "*[Pembayaran Lunas]* {$payment->invoice}\n"
                    . "Pembeli: {$order->dropship} ({$order->dropshipnomer})\n"
                    . "Kurir: {$order->paket}\n"
                    . "Segera proses pengiriman.";
                $whatsapp->sendMessage($cfg['admin_phone'], $adminMsg);
            }
        } elseif ($this->event === 'expired') {
            $buyerMsg = "*MOLARIS — Invoice Kadaluarsa*\n"
                . "Halo {$order->dropship}, invoice *{$payment->invoice}* telah melewati batas waktu pembayaran.\n"
                . "Silakan lakukan pemesanan ulang di website jika masih membutuhkan alat tersebut.";

            $whatsapp->sendMessage($buyerPhone, $buyerMsg);
            $this->sendEmail($buyerEmail, "Invoice Kadaluarsa — {$payment->invoice}", $buyerMsg);
        }
    }

    private function sendEmail(?string $to, string $subject, string $body): void
    {
        if (! $to || trim($to) === '') {
            return;
        }

        try {
            Mail::raw($body, function ($message) use ($to, $subject) {
                $message->to($to)->subject($subject);
            });
        } catch (\Throwable $e) {
            Log::warning('Order email notification failed: ' . $e->getMessage(), ['to' => $to]);
        }
    }
}
