import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, Clock, ExternalLink, Package, XCircle } from 'lucide-react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import StoreLayout from '@/Layouts/StoreLayout';
import { CartItem, formatRupiah, StoreInfo } from '@/types/store';

interface OrderSummary {
    id: number;
    orderid: string;
    invoice: string;
    status: number;
    total: number;
    kurir_name: string;
    tgl: string;
    xendit_url: string | null;
}

interface Props {
    store: StoreInfo;
    cartCount: number;
    cartItems: CartItem[];
    orders: OrderSummary[];
}

export default function MyOrders({ store, cartCount, cartItems, orders }: Props) {
    const statusBadge = (status: number) => {
        if (status === 1) {
            return (
                <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" /> Lunas / Diproses
                </Badge>
            );
        }
        if (status >= 2) {
            return (
                <Badge variant="outline">
                    <XCircle className="h-3 w-3 text-rose-400" /> Batal / Kadaluarsa
                </Badge>
            );
        }
        return (
            <Badge variant="warning">
                <Clock className="h-3 w-3" /> Menunggu Pembayaran
            </Badge>
        );
    };

    return (
        <StoreLayout store={store} cartCount={cartCount} cartItems={cartItems}>
            <Head title={`Pesanan Saya — ${store.nama}`} />

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                        Riwayat Pesanan Saya
                    </h1>
                    <Link href="/shop">
                        <Button variant="outline" size="sm">
                            Belanja Lagi
                        </Button>
                    </Link>
                </div>

                {orders.length === 0 ? (
                    <Card className="p-12 text-center text-slate-400">
                        <Package className="mx-auto h-10 w-10 text-slate-600" />
                        <p className="mt-3">Anda belum memiliki pesanan.</p>
                        <Link href="/shop" className="mt-4 inline-block">
                            <Button size="sm">Lihat Katalog Alat</Button>
                        </Link>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order) => (
                            <Card
                                key={order.id}
                                className="flex flex-wrap items-center justify-between gap-4 p-5"
                            >
                                <div>
                                    <div className="flex items-center gap-2.5">
                                        <span className="font-display text-base font-bold text-white">
                                            {order.invoice}
                                        </span>
                                        {statusBadge(order.status)}
                                    </div>
                                    <div className="mt-1 text-xs text-slate-400">
                                        {order.orderid} &bull; {order.kurir_name} &bull; {order.tgl}
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="text-right">
                                        <div className="text-xs text-slate-400">Total</div>
                                        <div className="font-bold text-sky-400">
                                            {formatRupiah(order.total)}
                                        </div>
                                    </div>
                                    {order.status === 0 && order.xendit_url && (
                                        <a
                                            href={order.xendit_url}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <Button size="sm">
                                                Bayar <ExternalLink className="h-3.5 w-3.5" />
                                            </Button>
                                        </a>
                                    )}
                                    <Link href={`/order/${order.invoice}`}>
                                        <Button variant="secondary" size="sm">
                                            Detail
                                        </Button>
                                    </Link>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </StoreLayout>
    );
}
