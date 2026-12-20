import { Head, Link } from '@inertiajs/react';
import { AlertTriangle, Clock, DollarSign, Package, ShoppingBag } from 'lucide-react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatRupiah } from '@/types/store';

interface Props {
    stats: {
        total_revenue: number;
        pending_orders: number;
        processing_orders: number;
        total_products: number;
        low_stock: number;
    };
    recentOrders: Array<{
        id: number;
        orderid: string;
        invoice: string;
        nama: string;
        no_wa: string;
        kurir_name: string;
        total: number;
        status: number;
        payment_status: number;
        tgl: string;
    }>;
}

const ORDER_STATUS: Record<number, { label: string; variant: 'warning' | 'default' | 'indigo' | 'success' | 'outline' }> = {
    0: { label: 'Belum Bayar', variant: 'warning' },
    1: { label: 'Diproses', variant: 'default' },
    2: { label: 'Dikirim', variant: 'indigo' },
    3: { label: 'Selesai', variant: 'success' },
    4: { label: 'Batal', variant: 'outline' },
};

export default function Dashboard({ stats, recentOrders }: Props) {
    return (
        <AdminLayout title="Dashboard Overview">
            <Head title="Admin Dashboard — Molaris" />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <Card className="p-5">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Omzet Lunas</span>
                        <DollarSign className="h-4 w-4 text-emerald-400" />
                    </div>
                    <div className="mt-2 font-display text-xl font-bold text-white">
                        {formatRupiah(stats.total_revenue)}
                    </div>
                </Card>

                <Card className="p-5">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Menunggu Bayar</span>
                        <Clock className="h-4 w-4 text-amber-400" />
                    </div>
                    <div className="mt-2 font-display text-2xl font-bold text-white">
                        {stats.pending_orders}
                    </div>
                </Card>

                <Card className="p-5">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Perlu Diproses</span>
                        <ShoppingBag className="h-4 w-4 text-sky-400" />
                    </div>
                    <div className="mt-2 font-display text-2xl font-bold text-white">
                        {stats.processing_orders}
                    </div>
                </Card>

                <Card className="p-5">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Katalog Aktif</span>
                        <Package className="h-4 w-4 text-indigo-400" />
                    </div>
                    <div className="mt-2 font-display text-2xl font-bold text-white">
                        {stats.total_products}
                    </div>
                </Card>

                <Card className="p-5">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Stok Menipis</span>
                        <AlertTriangle className="h-4 w-4 text-rose-400" />
                    </div>
                    <div className="mt-2 font-display text-2xl font-bold text-white">
                        {stats.low_stock}
                    </div>
                </Card>
            </div>

            <Card className="mt-8 p-6">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-white">
                        Pesanan Terbaru
                    </h2>
                    <Link href="/admin/orders">
                        <Button variant="outline" size="sm">
                            Kelola Semua Pesanan
                        </Button>
                    </Link>
                </div>

                {recentOrders.length === 0 ? (
                    <p className="py-8 text-center text-sm text-slate-500">
                        Belum ada pesanan masuk.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                <tr>
                                    <th className="py-3 pr-4">Invoice</th>
                                    <th className="py-3 pr-4">Pembeli</th>
                                    <th className="py-3 pr-4">Kurir</th>
                                    <th className="py-3 pr-4">Total</th>
                                    <th className="py-3 pr-4">Status</th>
                                    <th className="py-3">Tanggal</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/70">
                                {recentOrders.map((o) => {
                                    const st = ORDER_STATUS[o.status] ?? ORDER_STATUS[0];
                                    return (
                                        <tr key={o.id}>
                                            <td className="py-3 pr-4 font-semibold text-white">
                                                {o.invoice}
                                            </td>
                                            <td className="py-3 pr-4">
                                                <div className="text-slate-200">{o.nama}</div>
                                                <div className="text-xs text-slate-500">{o.no_wa}</div>
                                            </td>
                                            <td className="py-3 pr-4 text-slate-300">
                                                {o.kurir_name}
                                            </td>
                                            <td className="py-3 pr-4 font-semibold text-sky-400">
                                                {formatRupiah(o.total)}
                                            </td>
                                            <td className="py-3 pr-4">
                                                <Badge variant={st.variant}>{st.label}</Badge>
                                            </td>
                                            <td className="py-3 text-xs text-slate-400">{o.tgl}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </AdminLayout>
    );
}
