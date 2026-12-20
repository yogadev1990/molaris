import { Head, Link, router, useForm } from '@inertiajs/react';
import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatRupiah, Paginated } from '@/types/store';

interface AdminOrder {
    id: number;
    orderid: string;
    invoice: string;
    nama: string;
    no_wa: string;
    catatan_lokasi: string;
    catatan: string;
    kurir_name: string;
    ongkir: number;
    resi: string;
    total: number;
    status: number;
    payment_status: number;
    tgl: string;
    items: Array<{ nama: string; jumlah: number; harga: number }>;
}

interface Props {
    orders: Paginated<AdminOrder>;
    filters: { status: string; cari: string };
}

const STATUS_TABS = [
    { value: '', label: 'Semua' },
    { value: '0', label: 'Belum Bayar' },
    { value: '1', label: 'Diproses' },
    { value: '2', label: 'Dikirim' },
    { value: '3', label: 'Selesai' },
    { value: '4', label: 'Batal' },
];

const STATUS_BADGE: Record<number, { label: string; variant: 'warning' | 'default' | 'indigo' | 'success' | 'outline' }> = {
    0: { label: 'Belum Bayar', variant: 'warning' },
    1: { label: 'Diproses', variant: 'default' },
    2: { label: 'Dikirim', variant: 'indigo' },
    3: { label: 'Selesai', variant: 'success' },
    4: { label: 'Batal', variant: 'outline' },
};

export default function Orders({ orders, filters }: Props) {
    const [cari, setCari] = useState(filters.cari);
    const [editingOrder, setEditingOrder] = useState<AdminOrder | null>(null);

    const { data, setData, patch, processing } = useForm({
        status: 0,
        resi: '',
    });

    const openEdit = (order: AdminOrder) => {
        setEditingOrder(order);
        setData({ status: order.status, resi: order.resi || '' });
    };

    const submitStatus = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingOrder) return;
        patch(`/admin/orders/${editingOrder.id}/status`, {
            onSuccess: () => setEditingOrder(null),
        });
    };

    return (
        <AdminLayout title="Manajemen Pesanan">
            <Head title="Pesanan — Admin Molaris" />

            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                    {STATUS_TABS.map((tab) => (
                        <Button
                            key={tab.value}
                            size="sm"
                            variant={filters.status === tab.value ? 'default' : 'secondary'}
                            onClick={() =>
                                router.get('/admin/orders', { status: tab.value, cari })
                            }
                        >
                            {tab.label}
                        </Button>
                    ))}
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.get('/admin/orders', { status: filters.status, cari });
                    }}
                    className="flex gap-2"
                >
                    <input
                        type="text"
                        value={cari}
                        onChange={(e) => setCari(e.target.value)}
                        placeholder="Cari invoice / nama / WA..."
                        className="rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                    <Button type="submit" size="sm">
                        <Search className="h-4 w-4" />
                    </Button>
                </form>
            </div>

            <Card className="p-5">
                {orders.data.length === 0 ? (
                    <p className="py-12 text-center text-sm text-slate-500">
                        Tidak ada pesanan pada filter ini.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                <tr>
                                    <th className="py-3 pr-4">Invoice / Order</th>
                                    <th className="py-3 pr-4">Pembeli</th>
                                    <th className="py-3 pr-4">Item</th>
                                    <th className="py-3 pr-4">Kurir &amp; Lokasi</th>
                                    <th className="py-3 pr-4">Total</th>
                                    <th className="py-3 pr-4">Status</th>
                                    <th className="py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/70">
                                {orders.data.map((o) => {
                                    const st = STATUS_BADGE[o.status] ?? STATUS_BADGE[0];
                                    return (
                                        <tr key={o.id} className="align-top">
                                            <td className="py-3.5 pr-4">
                                                <div className="font-semibold text-white">
                                                    {o.invoice}
                                                </div>
                                                <div className="text-xs text-slate-500">
                                                    {o.orderid}
                                                </div>
                                                <div className="text-xs text-slate-500">{o.tgl}</div>
                                            </td>
                                            <td className="py-3.5 pr-4">
                                                <div className="text-slate-200">{o.nama}</div>
                                                <div className="text-xs text-slate-400">{o.no_wa}</div>
                                            </td>
                                            <td className="py-3.5 pr-4 text-xs text-slate-300">
                                                {o.items.map((it, idx) => (
                                                    <div key={idx}>
                                                        {it.nama} &times; {it.jumlah}
                                                    </div>
                                                ))}
                                            </td>
                                            <td className="py-3.5 pr-4 text-xs">
                                                <div className="font-medium text-slate-200">
                                                    {o.kurir_name}
                                                </div>
                                                {o.catatan_lokasi && (
                                                    <div className="text-slate-400">
                                                        {o.catatan_lokasi}
                                                    </div>
                                                )}
                                                {o.resi && (
                                                    <div className="text-sky-400">Resi: {o.resi}</div>
                                                )}
                                            </td>
                                            <td className="py-3.5 pr-4 font-semibold text-sky-400">
                                                {formatRupiah(o.total)}
                                            </td>
                                            <td className="py-3.5 pr-4">
                                                <Badge variant={st.variant}>{st.label}</Badge>
                                            </td>
                                            <td className="py-3.5 text-right">
                                                <Button
                                                    size="sm"
                                                    variant="secondary"
                                                    onClick={() => openEdit(o)}
                                                >
                                                    Update
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {orders.last_page > 1 && (
                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                        {orders.links.map((link, idx) =>
                            link.url ? (
                                <Link
                                    key={idx}
                                    href={link.url}
                                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                                        link.active
                                            ? 'border-sky-400 bg-sky-400 text-slate-950'
                                            : 'border-slate-800 text-slate-300'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ) : null,
                        )}
                    </div>
                )}
            </Card>

            {/* Update Status Modal */}
            {editingOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
                    <Card className="w-full max-w-md p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="font-display text-lg font-bold text-white">
                                Update {editingOrder.invoice}
                            </h3>
                            <button
                                onClick={() => setEditingOrder(null)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={submitStatus} className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                    Status Pesanan
                                </label>
                                <select
                                    value={data.status}
                                    onChange={(e) => setData('status', Number(e.target.value))}
                                    className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                                >
                                    <option value={0}>Belum Bayar</option>
                                    <option value={1}>Lunas / Diproses</option>
                                    <option value={2}>Dikirim / Siap Diambil</option>
                                    <option value={3}>Selesai</option>
                                    <option value={4}>Batal</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                    No. Resi / Info Pengambilan (opsional)
                                </label>
                                <input
                                    type="text"
                                    value={data.resi}
                                    onChange={(e) => setData('resi', e.target.value)}
                                    placeholder="Mis. Link Gojek atau Jadwal Kampus"
                                    className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setEditingOrder(null)}
                                >
                                    Batal
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Menyimpan...' : 'Simpan'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </AdminLayout>
    );
}
