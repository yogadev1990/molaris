import { Head, router } from '@inertiajs/react';
import {
    BookmarkPlus,
    Calendar,
    CheckSquare,
    Download,
    Filter,
    PackageCheck,
    Printer,
    Truck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatRupiah } from '@/types/store';

interface SupplierRow {
    product_id: number;
    kode: string;
    nama: string;
    sistem_pengadaan: string;
    sistem_pengadaan_label: string;
    lead_time_hari: number;
    harga_beli: number;
    harga_jual: number;
    total_qty: number;
    subtotal_beli: number;
    subtotal_jual: number;
    jumlah_order: number;
    pembeli_ringkas: string;
}

interface DistributionItem {
    product_id: number;
    kode: string;
    nama: string;
    jumlah: number;
    harga: number;
    sistem_pengadaan: string;
    sistem_pengadaan_label: string;
}

interface DistributionRow {
    id: number;
    orderid: string;
    invoice: string;
    tgl: string;
    nama: string;
    no_wa: string;
    lokasi: string;
    catatan: string;
    kurir: string;
    ongkir: number;
    resi: string;
    status: number;
    payment_status: number;
    total: number;
    items: DistributionItem[];
}

interface Props {
    filters: {
        dari: string;
        sampai: string;
        pengadaan: string;
        status: string;
        cari: string;
    };
    summary: {
        total_orders: number;
        total_sku: number;
        total_qty: number;
        total_omzet: number;
        total_modal: number;
        breakdown: Record<string, { label: string; qty: number; omzet: number }>;
    };
    supplierRows: SupplierRow[];
    distributionRows: DistributionRow[];
}

const PROCUREMENT_OPTIONS = [
    { value: '', label: 'Semua Sistem' },
    { value: 'po_jit', label: 'PO (Just-in-Time)' },
    { value: 'ready_stock', label: 'Ready Stock' },
    { value: 'preloved', label: 'Preloved' },
    { value: 'contingent', label: 'Contingent' },
];

const STATUS_OPTIONS = [
    { value: '', label: 'Semua Status' },
    { value: '1', label: 'Diproses (Lunas)' },
    { value: '0', label: 'Belum Bayar' },
    { value: '2', label: 'Dikirim' },
    { value: '3', label: 'Selesai' },
    { value: '4', label: 'Batal' },
];

const STATUS_BADGE: Record<
    number,
    { label: string; variant: 'warning' | 'default' | 'indigo' | 'success' | 'outline' }
> = {
    0: { label: 'Belum Bayar', variant: 'warning' },
    1: { label: 'Diproses', variant: 'default' },
    2: { label: 'Dikirim', variant: 'indigo' },
    3: { label: 'Selesai', variant: 'success' },
    4: { label: 'Batal', variant: 'outline' },
};

function isoDate(d: Date) {
    return d.toISOString().slice(0, 10);
}

export default function Recap({ filters, summary, supplierRows, distributionRows }: Props) {
    const [dari, setDari] = useState(filters.dari);
    const [sampai, setSampai] = useState(filters.sampai);
    const [pengadaan, setPengadaan] = useState(filters.pengadaan);
    const [status, setStatus] = useState(filters.status);
    const [cari, setCari] = useState(filters.cari);

    const [activeTab, setActiveTab] = useState<'supplier' | 'distribution'>('supplier');

    // Sistematika jadwal batch untuk diserahkan ke supplier & tim distribusi
    const [batchLabel, setBatchLabel] = useState(
        `Batch ${filters.dari} s/d ${filters.sampai}`
    );
    const [cutoffInfo, setCutoffInfo] = useState('');
    const [distribusiMulai, setDistribusiMulai] = useState('');

    // Bulk status selection
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkStatus, setBulkStatus] = useState<number>(2);
    const [bulkProcessing, setBulkProcessing] = useState(false);
    const [savingBatch, setSavingBatch] = useState(false);

    const saveAsBatch = () => {
        if (distributionRows.length === 0) return;
        setSavingBatch(true);
        router.post(
            `/admin/recap/batches?${exportQuery}`,
            {
                label: batchLabel || `Batch ${filters.dari} s/d ${filters.sampai}`,
                cutoff_at: cutoffInfo,
                distribusi_mulai: distribusiMulai,
            },
            {
                onFinish: () => setSavingBatch(false),
            }
        );
    };

    const applyFilter = (overrides?: Partial<typeof filters>) => {
        router.get(
            '/admin/recap',
            {
                dari: overrides?.dari ?? dari,
                sampai: overrides?.sampai ?? sampai,
                pengadaan: overrides?.pengadaan ?? pengadaan,
                status: overrides?.status ?? status,
                cari: overrides?.cari ?? cari,
            },
            { preserveState: true }
        );
    };

    const applyPreset = (days: number | 'month') => {
        const now = new Date();
        const end = isoDate(now);
        let start = end;
        if (days === 'month') {
            start = isoDate(new Date(now.getFullYear(), now.getMonth(), 1));
        } else if (days > 0) {
            const prev = new Date(now);
            prev.setDate(prev.getDate() - days);
            start = isoDate(prev);
        }
        setDari(start);
        setSampai(end);
        applyFilter({ dari: start, sampai: end });
    };

    const exportQuery = useMemo(() => {
        const params = new URLSearchParams({
            dari: filters.dari,
            sampai: filters.sampai,
            pengadaan: filters.pengadaan,
            status: filters.status,
            cari: filters.cari,
            batch: [batchLabel, cutoffInfo ? `Cut-off: ${cutoffInfo}` : '', distribusiMulai ? `Distribusi: ${distribusiMulai}` : '']
                .filter(Boolean)
                .join(' | '),
        });
        return params.toString();
    }, [filters, batchLabel, cutoffInfo, distribusiMulai]);

    const allSelected =
        distributionRows.length > 0 && selectedIds.length === distributionRows.length;

    const toggleSelectAll = () => {
        if (allSelected) {
            setSelectedIds([]);
        } else {
            setSelectedIds(distributionRows.map((r) => r.id));
        }
    };

    const toggleOne = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const submitBulkStatus = () => {
        if (selectedIds.length === 0) return;
        setBulkProcessing(true);
        router.post(
            '/admin/recap/bulk-status',
            { order_ids: selectedIds, status: bulkStatus },
            {
                preserveScroll: true,
                onFinish: () => {
                    setBulkProcessing(false);
                    setSelectedIds([]);
                },
            }
        );
    };

    return (
        <AdminLayout title="Rekap Order & Batch PO">
            <Head title="Rekap Order & Batch PO — Admin Molaris" />

            {/* Print Header (hanya tampil saat cetak / Save PDF) */}
            <div className="mb-6 hidden rounded-xl border border-slate-300 bg-white p-5 text-slate-900 print:block">
                <h2 className="text-lg font-bold">MOLARIS — LAPORAN REKAP & BATCH PENGADAAN</h2>
                <p className="text-xs text-slate-600">
                    Periode Order: {filters.dari} s/d {filters.sampai} | Sistem:{' '}
                    {PROCUREMENT_OPTIONS.find((p) => p.value === filters.pengadaan)?.label ??
                        'Semua'}
                </p>
                <p className="mt-1 text-xs text-slate-700">
                    Batch: <strong>{batchLabel || '-'}</strong>
                    {cutoffInfo ? ` | Cut-off Supplier: ${cutoffInfo}` : ''}
                    {distribusiMulai ? ` | Target Mulai Distribusi: ${distribusiMulai}` : ''}
                </p>
            </div>

            {/* Filter & Sistematika Batch */}
            <Card className="mb-6 p-5 print:hidden">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-400">
                        <Filter className="h-4 w-4" />
                        Filter Periode &amp; Sistem Pengadaan
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        <Button size="sm" variant="secondary" onClick={() => applyPreset(0)}>
                            Hari Ini
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => applyPreset(7)}>
                            7 Hari
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => applyPreset(30)}>
                            30 Hari
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => applyPreset('month')}>
                            Bulan Ini
                        </Button>
                    </div>
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilter();
                    }}
                    className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6"
                >
                    <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                            Dari Tanggal
                        </label>
                        <input
                            type="date"
                            value={dari}
                            onChange={(e) => setDari(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                            Sampai Tanggal
                        </label>
                        <input
                            type="date"
                            value={sampai}
                            onChange={(e) => setSampai(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                            Sistem Pengadaan
                        </label>
                        <select
                            value={pengadaan}
                            onChange={(e) => setPengadaan(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                        >
                            {PROCUREMENT_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>
                                    {o.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                            Status Order
                        </label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                        >
                            {STATUS_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>
                                    {o.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                            Cari Pembeli / Invoice
                        </label>
                        <input
                            type="text"
                            value={cari}
                            onChange={(e) => setCari(e.target.value)}
                            placeholder="Nama / INV-..."
                            className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                        />
                    </div>
                    <div className="flex items-end">
                        <Button type="submit" className="w-full">
                            Terapkan Filter
                        </Button>
                    </div>
                </form>

                {/* Sistematika Timeline Batch */}
                <div className="mt-4 grid gap-3 border-t border-slate-800/80 pt-4 sm:grid-cols-3">
                    <div>
                        <label className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                            <Calendar className="h-3.5 w-3.5 text-sky-400" />
                            Label Batch (untuk Dokumen Laporan)
                        </label>
                        <input
                            type="text"
                            value={batchLabel}
                            onChange={(e) => setBatchLabel(e.target.value)}
                            placeholder="Contoh: PO Batch Desember #2"
                            className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                            Jadwal Serah ke Supplier / Cut-off
                        </label>
                        <input
                            type="text"
                            value={cutoffInfo}
                            onChange={(e) => setCutoffInfo(e.target.value)}
                            placeholder="Contoh: 23 Des 2026, 17:00 WIB"
                            className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                            Target Mulai Distribusi ke Pembeli
                        </label>
                        <input
                            type="text"
                            value={distribusiMulai}
                            onChange={(e) => setDistribusiMulai(e.target.value)}
                            placeholder="Contoh: 28 Des 2026 (Kampus / Gojek)"
                            className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                        />
                    </div>
                </div>
            </Card>

            {/* Summary KPI + Breakdown per Sistem */}
            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card className="p-4">
                    <p className="text-xs text-slate-400">Total Order / SKU</p>
                    <p className="mt-1 font-display text-2xl font-bold text-white">
                        {summary.total_orders} Order
                    </p>
                    <p className="text-xs text-sky-400">{summary.total_sku} variasi produk</p>
                </Card>
                <Card className="p-4">
                    <p className="text-xs text-slate-400">Total Qty Item</p>
                    <p className="mt-1 font-display text-2xl font-bold text-white">
                        {summary.total_qty} pcs
                    </p>
                    <p className="text-xs text-slate-400">Siap rekap ke supplier/packing</p>
                </Card>
                <Card className="p-4">
                    <p className="text-xs text-slate-400">Estimasi Modal Supplier</p>
                    <p className="mt-1 font-display text-2xl font-bold text-amber-300">
                        {formatRupiah(summary.total_modal)}
                    </p>
                    <p className="text-xs text-slate-500">Berdasarkan harga beli inventaris</p>
                </Card>
                <Card className="p-4">
                    <p className="text-xs text-slate-400">Total Omzet Item</p>
                    <p className="mt-1 font-display text-2xl font-bold text-emerald-400">
                        {formatRupiah(summary.total_omzet)}
                    </p>
                    <p className="text-xs text-sky-300">
                        Est. Laba Kotor: {formatRupiah(summary.total_omzet - summary.total_modal)}
                    </p>
                </Card>
            </div>

            <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {Object.entries(summary.breakdown).map(([code, item]) => (
                    <Card
                        key={code}
                        className={`p-3.5 transition ${
                            filters.pengadaan === code ? 'border-sky-400/60 bg-sky-500/10' : ''
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-300">
                                {item.label}
                            </span>
                            <Badge variant="outline">{item.qty} pcs</Badge>
                        </div>
                        <p className="mt-1.5 text-sm font-bold text-white">
                            {formatRupiah(item.omzet)}
                        </p>
                    </Card>
                ))}
            </div>

            {/* Action Bar: Tabs + Download CSV + Print */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
                <div className="flex gap-2">
                    <Button
                        size="sm"
                        variant={activeTab === 'supplier' ? 'default' : 'secondary'}
                        onClick={() => setActiveTab('supplier')}
                    >
                        <PackageCheck className="h-4 w-4" />
                        Rekap Supplier ({supplierRows.length} SKU)
                    </Button>
                    <Button
                        size="sm"
                        variant={activeTab === 'distribution' ? 'default' : 'secondary'}
                        onClick={() => setActiveTab('distribution')}
                    >
                        <Truck className="h-4 w-4" />
                        Daftar Distribusi ({distributionRows.length} Order)
                    </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                    <a
                        href={`/admin/recap/export-supplier?${exportQuery}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                    >
                        <Download className="h-3.5 w-3.5" />
                        Download CSV Supplier
                    </a>
                    <a
                        href={`/admin/recap/export-distribution?${exportQuery}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/25"
                    >
                        <Download className="h-3.5 w-3.5" />
                        Download CSV Distribusi
                    </a>
                    <a
                        href={`/admin/recap/pdf-distributor?${exportQuery}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
                    >
                        <Printer className="h-3.5 w-3.5" />
                        PDF Distributor
                    </a>
                    <a
                        href={`/admin/recap/pdf-packing?${exportQuery}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
                    >
                        <Printer className="h-3.5 w-3.5" />
                        PDF Packing Per Client
                    </a>
                    <Button
                        size="sm"
                        disabled={savingBatch || distributionRows.length === 0}
                        onClick={saveAsBatch}
                    >
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        {savingBatch ? 'Menyimpan...' : 'Simpan Batch PO'}
                    </Button>
                </div>
            </div>

            {/* Tab 1: Rekap Supplier */}
            {activeTab === 'supplier' && (
                <Card className="p-5">
                    {supplierRows.length === 0 ? (
                        <p className="py-12 text-center text-sm text-slate-500">
                            Tidak ada item pesanan pada filter periode ini.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                    <tr>
                                        <th className="py-3 pr-4">SKU &amp; Produk</th>
                                        <th className="py-3 pr-4">Sistem</th>
                                        <th className="py-3 pr-4">Total Qty</th>
                                        <th className="py-3 pr-4">Order</th>
                                        <th className="py-3 pr-4">Lead Time</th>
                                        <th className="py-3 pr-4">Subtotal Modal</th>
                                        <th className="py-3 pr-4">Subtotal Jual</th>
                                        <th className="py-3">Ringkasan Pembeli</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/70">
                                    {supplierRows.map((row) => (
                                        <tr key={row.product_id} className="align-top">
                                            <td className="py-3 pr-4">
                                                <div className="font-semibold text-white">
                                                    {row.nama}
                                                </div>
                                                <div className="text-xs text-slate-500">
                                                    SKU: {row.kode}
                                                </div>
                                            </td>
                                            <td className="py-3 pr-4">
                                                <Badge variant="outline">
                                                    {row.sistem_pengadaan_label}
                                                </Badge>
                                            </td>
                                            <td className="py-3 pr-4 font-bold text-sky-300">
                                                {row.total_qty} pcs
                                            </td>
                                            <td className="py-3 pr-4 text-slate-300">
                                                {row.jumlah_order}x
                                            </td>
                                            <td className="py-3 pr-4 text-slate-400">
                                                {row.lead_time_hari} hari
                                            </td>
                                            <td className="py-3 pr-4 text-amber-300">
                                                {formatRupiah(row.subtotal_beli)}
                                            </td>
                                            <td className="py-3 pr-4 font-semibold text-emerald-400">
                                                {formatRupiah(row.subtotal_jual)}
                                            </td>
                                            <td className="py-3 text-xs text-slate-400">
                                                {row.pembeli_ringkas}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
            )}

            {/* Tab 2: Daftar Distribusi & Bulk Update Status */}
            {activeTab === 'distribution' && (
                <Card className="p-5">
                    {selectedIds.length > 0 && (
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-3 print:hidden">
                            <span className="flex items-center gap-2 text-xs font-semibold text-sky-200">
                                <CheckSquare className="h-4 w-4" />
                                {selectedIds.length} pesanan dipilih
                            </span>
                            <div className="flex items-center gap-2">
                                <select
                                    value={bulkStatus}
                                    onChange={(e) => setBulkStatus(Number(e.target.value))}
                                    className="rounded-xl border border-slate-700 bg-[#060913] px-3 py-1.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                                >
                                    <option value={1}>Set: Diproses</option>
                                    <option value={2}>Set: Dikirim</option>
                                    <option value={3}>Set: Selesai</option>
                                    <option value={4}>Set: Batal</option>
                                </select>
                                <Button
                                    size="sm"
                                    disabled={bulkProcessing}
                                    onClick={submitBulkStatus}
                                >
                                    {bulkProcessing ? 'Memproses...' : 'Update Massal'}
                                </Button>
                            </div>
                        </div>
                    )}

                    {distributionRows.length === 0 ? (
                        <p className="py-12 text-center text-sm text-slate-500">
                            Tidak ada pesanan untuk didistribusikan pada filter ini.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                    <tr>
                                        <th className="py-3 pr-3 print:hidden">
                                            <input
                                                type="checkbox"
                                                checked={allSelected}
                                                onChange={toggleSelectAll}
                                                className="rounded border-slate-600 bg-[#060913]"
                                            />
                                        </th>
                                        <th className="py-3 pr-4">Invoice / Tanggal</th>
                                        <th className="py-3 pr-4">Pembeli &amp; WA</th>
                                        <th className="py-3 pr-4">Item &amp; Sistem</th>
                                        <th className="py-3 pr-4">Kurir &amp; Lokasi</th>
                                        <th className="py-3 pr-4">Total</th>
                                        <th className="py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/70">
                                    {distributionRows.map((o) => {
                                        const st = STATUS_BADGE[o.status] ?? STATUS_BADGE[0];
                                        return (
                                            <tr key={o.id} className="align-top">
                                                <td className="py-3 pr-3 print:hidden">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedIds.includes(o.id)}
                                                        onChange={() => toggleOne(o.id)}
                                                        className="rounded border-slate-600 bg-[#060913]"
                                                    />
                                                </td>
                                                <td className="py-3 pr-4">
                                                    <div className="font-semibold text-white">
                                                        {o.invoice}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        {o.tgl}
                                                    </div>
                                                </td>
                                                <td className="py-3 pr-4">
                                                    <div className="text-slate-200">{o.nama}</div>
                                                    <div className="text-xs text-slate-400">
                                                        {o.no_wa}
                                                    </div>
                                                </td>
                                                <td className="py-3 pr-4 text-xs text-slate-300">
                                                    {o.items.map((it, idx) => (
                                                        <div key={idx} className="mb-0.5">
                                                            {it.nama}{' '}
                                                            <span className="font-semibold text-sky-300">
                                                                x{it.jumlah}
                                                            </span>{' '}
                                                            <span className="text-slate-500">
                                                                ({it.sistem_pengadaan_label})
                                                            </span>
                                                        </div>
                                                    ))}
                                                </td>
                                                <td className="py-3 pr-4 text-xs text-slate-400">
                                                    <div className="font-medium text-slate-200">
                                                        {o.kurir}
                                                    </div>
                                                    <div className="max-w-[220px] truncate">
                                                        {o.lokasi}
                                                    </div>
                                                    {o.catatan && (
                                                        <div className="text-amber-300/80">
                                                            Cat: {o.catatan}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-3 pr-4 font-semibold text-emerald-400">
                                                    {formatRupiah(o.total)}
                                                </td>
                                                <td className="py-3">
                                                    <Badge variant={st.variant}>{st.label}</Badge>
                                                    {o.resi && (
                                                        <div className="mt-1 text-[11px] text-slate-400">
                                                            Resi: {o.resi}
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
            )}
        </AdminLayout>
    );
}
