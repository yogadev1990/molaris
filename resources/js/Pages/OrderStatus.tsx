import { Head, Link, router } from '@inertiajs/react';
import { CheckCircle2, Clock, ExternalLink, Search, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import StoreLayout from '@/Layouts/StoreLayout';
import { CartItem, formatRupiah, StoreInfo } from '@/types/store';

interface OrderData {
    invoice: string;
    orderid: string;
    status: number;
    total: number;
    ongkir: number;
    kurir_code: string;
    kurir_name: string;
    nama: string;
    no_wa: string;
    catatan_lokasi: string;
    catatan: string;
    tgl: string;
    kadaluarsa: string;
    xendit_url: string | null;
    items: Array<{
        id: number;
        nama: string;
        kode_sku: string;
        image_url: string | null;
        jumlah: number;
        harga: number;
    }>;
}

interface Props {
    store: StoreInfo;
    cartCount: number;
    cartItems: CartItem[];
    order: OrderData | null;
    searchedCode: string;
    paymentWarning?: string | null;
}

export default function OrderStatus({
    store,
    cartCount,
    cartItems,
    order,
    searchedCode,
    paymentWarning,
}: Props) {
    const [code, setCode] = useState(searchedCode);

    const handleTrack = (e: React.FormEvent) => {
        e.preventDefault();
        if (code.trim()) {
            router.get('/track', { code: code.trim() });
        }
    };

    const statusBadge = (status: number) => {
        if (status === 1) {
            return (
                <Badge variant="success">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Lunas / Diproses
                </Badge>
            );
        }
        if (status >= 2) {
            return (
                <Badge variant="outline">
                    <XCircle className="h-3.5 w-3.5 text-rose-400" /> Dibatalkan / Kadaluarsa
                </Badge>
            );
        }
        return (
            <Badge variant="warning">
                <Clock className="h-3.5 w-3.5" /> Menunggu Pembayaran
            </Badge>
        );
    };

    return (
        <StoreLayout store={store} cartCount={cartCount} cartItems={cartItems}>
            <Head title={`Status Pesanan — ${store.nama}`} />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
                <h1 className="mb-6 font-display text-2xl font-bold text-white sm:text-3xl">
                    Lacak &amp; Status Pembayaran Pesanan
                </h1>

                <Card className="mb-8 p-4">
                    <form onSubmit={handleTrack} className="flex gap-2">
                        <input
                            type="text"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            placeholder="Masukkan kode Invoice (INV-...) atau Order ID (MLR-...)"
                            className="w-full rounded-xl border border-slate-700 bg-[#060913] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                        />
                        <Button type="submit">
                            <Search className="h-4 w-4" /> Lacak
                        </Button>
                    </form>
                </Card>

                {paymentWarning && (
                    <Card className="mb-6 border-amber-400/40 bg-amber-400/10 p-4 text-sm text-amber-200">
                        {paymentWarning}
                    </Card>
                )}

                {!order ? (
                    searchedCode ? (
                        <Card className="p-10 text-center text-slate-400">
                            Pesanan dengan kode <b className="text-white">{searchedCode}</b> tidak
                            ditemukan.
                        </Card>
                    ) : null
                ) : (
                    <Card className="p-6 sm:p-8">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
                            <div>
                                <div className="text-xs text-slate-400">Invoice Pembayaran</div>
                                <div className="font-display text-xl font-bold text-white">
                                    {order.invoice}
                                </div>
                                <div className="mt-1 text-xs text-slate-500">
                                    Order ID: {order.orderid} &bull; {order.tgl}
                                </div>
                            </div>
                            {statusBadge(order.status)}
                        </div>

                        <div className="mt-6 grid gap-4 rounded-xl border border-slate-800 bg-[#060913]/70 p-4 text-sm sm:grid-cols-2">
                            <div>
                                <span className="text-slate-500">Pembeli:</span>{' '}
                                <span className="font-semibold text-white">{order.nama}</span>
                            </div>
                            <div>
                                <span className="text-slate-500">WhatsApp:</span>{' '}
                                <span className="font-semibold text-white">{order.no_wa}</span>
                            </div>
                            <div>
                                <span className="text-slate-500">Pengiriman:</span>{' '}
                                <span className="font-semibold text-white">{order.kurir_name}</span>
                            </div>
                            <div>
                                <span className="text-slate-500">Ongkir:</span>{' '}
                                <span className="font-semibold text-white">
                                    {formatRupiah(order.ongkir)}
                                </span>
                            </div>
                            {order.catatan_lokasi && (
                                <div className="sm:col-span-2">
                                    <span className="text-slate-500">Lokasi / Jadwal:</span>{' '}
                                    <span className="text-slate-200">{order.catatan_lokasi}</span>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 space-y-3">
                            {order.items.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-3 border-b border-slate-800/70 pb-3 text-sm"
                                >
                                    <div>
                                        <div className="font-medium text-white">{item.nama}</div>
                                        <div className="text-xs text-slate-400">
                                            {item.kode_sku} &times; {item.jumlah}
                                        </div>
                                    </div>
                                    <div className="font-semibold text-sky-400">
                                        {formatRupiah(item.harga * item.jumlah)}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-5 flex items-center justify-between text-lg font-bold text-white">
                            <span>Total Tagihan</span>
                            <span className="text-sky-400">{formatRupiah(order.total)}</span>
                        </div>

                        <div className="mt-6 flex flex-wrap gap-3">
                            {order.status === 0 && order.xendit_url && (
                                <a href={order.xendit_url} target="_blank" rel="noreferrer">
                                    <Button size="lg">
                                        Bayar Sekarang via Xendit{' '}
                                        <ExternalLink className="h-4 w-4" />
                                    </Button>
                                </a>
                            )}
                            <Link href="/shop">
                                <Button variant="outline" size="lg">
                                    Kembali ke Katalog
                                </Button>
                            </Link>
                        </div>
                    </Card>
                )}
            </div>
        </StoreLayout>
    );
}
