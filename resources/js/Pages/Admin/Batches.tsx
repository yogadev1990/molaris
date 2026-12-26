import { Head, Link, router } from '@inertiajs/react';
import { History, Printer } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatRupiah, Paginated } from '@/types/store';

interface BatchRow {
    id: number;
    batch_code: string;
    label: string;
    dari_tgl: string;
    sampai_tgl: string;
    sistem_pengadaan: string;
    cutoff_at: string | null;
    eta_supplier: string | null;
    distribusi_mulai: string | null;
    total_orders: number;
    total_qty: number;
    total_modal: number;
    total_omzet: number;
    status: string;
    catatan: string | null;
    created_at: string;
}

interface Props {
    batches: Paginated<BatchRow>;
}

const BATCH_STATUS: Record<string, { label: string; variant: 'outline' | 'warning' | 'default' | 'indigo' | 'success' }> = {
    draft: { label: 'Draft', variant: 'outline' },
    ordered_to_supplier: { label: 'Dipesan ke Supplier', variant: 'warning' },
    arrived: { label: 'Barang Tiba', variant: 'default' },
    distributing: { label: 'Sedang Distribusi', variant: 'indigo' },
    completed: { label: 'Selesai', variant: 'success' },
};

export default function Batches({ batches }: Props) {
    const [updatingId, setUpdatingId] = useState<number | null>(null);

    const updateStatus = (batch: BatchRow, status: string, syncOrders = true) => {
        setUpdatingId(batch.id);
        router.patch(
            `/admin/batches/${batch.id}/status`,
            { status, sync_orders: syncOrders },
            {
                preserveScroll: true,
                onFinish: () => setUpdatingId(null),
            }
        );
    };

    const buildQuery = (b: BatchRow) =>
        new URLSearchParams({
            dari: b.dari_tgl,
            sampai: b.sampai_tgl,
            pengadaan: b.sistem_pengadaan || '',
            status: '',
            batch: `${b.batch_code} — ${b.label}`,
        }).toString();

    return (
        <AdminLayout title="Riwayat Batch PO">
            <Head title="Riwayat Batch PO — Admin Molaris" />

            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                    <History className="h-4 w-4 text-sky-400" />
                    Arsip semua batch pengadaan PO yang pernah dibuat dari Rekap Order.
                </div>
                <Link href="/admin/recap">
                    <Button size="sm">+ Buat Batch Baru di Rekap</Button>
                </Link>
            </div>

            <Card className="p-5">
                {batches.data.length === 0 ? (
                    <p className="py-12 text-center text-sm text-slate-500">
                        Belum ada batch yang disimpan. Buka menu Rekap &amp; Batch PO lalu klik
                        &ldquo;Simpan Batch PO&rdquo;.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                <tr>
                                    <th className="py-3 pr-4">Kode &amp; Label Batch</th>
                                    <th className="py-3 pr-4">Periode Order</th>
                                    <th className="py-3 pr-4">Order &amp; Qty</th>
                                    <th className="py-3 pr-4">Modal / Omzet</th>
                                    <th className="py-3 pr-4">Status Batch</th>
                                    <th className="py-3 text-right">Dokumen PDF</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/70">
                                {batches.data.map((b) => {
                                    const st = BATCH_STATUS[b.status] ?? BATCH_STATUS.draft;
                                    const q = buildQuery(b);
                                    return (
                                        <tr key={b.id} className="align-top">
                                            <td className="py-3.5 pr-4">
                                                <div className="font-semibold text-white">
                                                    {b.label}
                                                </div>
                                                <div className="text-xs text-sky-400">
                                                    {b.batch_code}
                                                </div>
                                                <div className="text-[11px] text-slate-500">
                                                    Dibuat: {b.created_at}
                                                </div>
                                            </td>
                                            <td className="py-3.5 pr-4 text-xs text-slate-300">
                                                <div>
                                                    {b.dari_tgl} s/d {b.sampai_tgl}
                                                </div>
                                                {b.cutoff_at && (
                                                    <div className="text-slate-400">
                                                        Cut-off: {b.cutoff_at}
                                                    </div>
                                                )}
                                                {b.distribusi_mulai && (
                                                    <div className="text-slate-400">
                                                        Distribusi: {b.distribusi_mulai}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-3.5 pr-4 text-xs">
                                                <div className="font-semibold text-white">
                                                    {b.total_orders} Order
                                                </div>
                                                <div className="text-slate-400">{b.total_qty} pcs</div>
                                            </td>
                                            <td className="py-3.5 pr-4 text-xs">
                                                <div className="text-amber-300">
                                                    Modal: {formatRupiah(b.total_modal)}
                                                </div>
                                                <div className="font-semibold text-emerald-400">
                                                    Omzet: {formatRupiah(b.total_omzet)}
                                                </div>
                                            </td>
                                            <td className="py-3.5 pr-4">
                                                <div className="mb-1.5">
                                                    <Badge variant={st.variant}>{st.label}</Badge>
                                                </div>
                                                <select
                                                    value={b.status}
                                                    disabled={updatingId === b.id}
                                                    onChange={(e) => updateStatus(b, e.target.value, true)}
                                                    className="rounded-lg border border-slate-700 bg-[#060913] px-2 py-1 text-xs text-slate-200 focus:border-sky-400 focus:outline-none"
                                                >
                                                    {Object.entries(BATCH_STATUS).map(([k, v]) => (
                                                        <option key={k} value={k}>
                                                            {v.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="py-3.5 text-right">
                                                <div className="flex flex-wrap justify-end gap-1.5">
                                                    <a
                                                        href={`/admin/recap/pdf-distributor?${q}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
                                                    >
                                                        <Printer className="h-3 w-3" />
                                                        PO Supplier
                                                    </a>
                                                    <a
                                                        href={`/admin/recap/pdf-packing?${q}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/25"
                                                    >
                                                        <Printer className="h-3 w-3" />
                                                        Slip Client
                                                    </a>
                                                </div>
                                            </td>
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
