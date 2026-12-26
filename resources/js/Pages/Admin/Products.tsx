import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Download, Globe, Image as ImageIcon, Plus, Search, Sparkles, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import AdminLayout from '@/Layouts/AdminLayout';
import { renderWatermarkedWebp } from '@/lib/imageWatermark';
import { formatRupiah, Paginated, ProductCardItem, StoreInfo } from '@/types/store';

interface AdminProduct extends ProductCardItem {
    status: number;
    harga_beli?: number;
    raw_tautan_gambar: string;
}

interface Props {
    products: Paginated<AdminProduct>;
    filters: { cari: string; semester: string; pengadaan: string; audit?: string };
}

const AUDIT_OPTIONS = [
    { value: '', label: 'Semua Produk' },
    { value: 'no_image', label: 'Belum Ada Foto' },
    { value: 'default_price', label: 'Harga Default (Rp 500rb / 0)' },
    { value: 'missing_detail', label: 'Merek / Spesifikasi / Deskripsi Kosong' },
];

export default function Products({ products, filters }: Props) {
    const [cari, setCari] = useState(filters.cari);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<AdminProduct | null>(null);
    const [importing, setImporting] = useState(false);
    const csvInputRef = useRef<HTMLInputElement | null>(null);
    const pageProps = usePage().props as {
        flash?: { import_summary?: string | null };
        store?: StoreInfo;
    };
    const flash = pageProps?.flash;
    const store = pageProps?.store;

    const [useWatermark, setUseWatermark] = useState(true);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imgProcessing, setImgProcessing] = useState(false);
    const [imgError, setImgError] = useState<string | null>(null);

    const [googleQuery, setGoogleQuery] = useState('');
    const [googleResults, setGoogleResults] = useState<
        Array<{ title: string; link: string; thumbnail: string; context: string }>
    >([]);
    const [searchingImages, setSearchingImages] = useState(false);

    const processImageIntoCanvas = async (source: File | string, baseName: string) => {
        setImgProcessing(true);
        setImgError(null);
        try {
            const src =
                typeof source === 'string'
                    ? `/admin/products/proxy-image?url=${encodeURIComponent(source)}`
                    : source;
            const { file, previewUrl } = await renderWatermarkedWebp(
                src,
                {
                    enabled: useWatermark,
                    text: store?.wm_text || 'molaris.my.id • Dental Supply',
                    position: store?.wm_position || 'bottom-right',
                    opacity: store?.wm_opacity ?? 0.35,
                    frameEnabled: store?.wm_frame_enabled ?? true,
                    logoUrl: store?.logo_url,
                },
                baseName
            );
            setData('gambar', file);
            setImagePreview(previewUrl);
        } catch (err) {
            setImgError(err instanceof Error ? err.message : 'Gagal memproses gambar.');
        } finally {
            setImgProcessing(false);
        }
    };

    const runGoogleImageSearch = async () => {
        const q = (googleQuery || `${data.nama} ${data.merek} dental`).trim();
        if (!q) return;
        setSearchingImages(true);
        setImgError(null);
        try {
            const res = await fetch(`/admin/products/search-images?q=${encodeURIComponent(q)}`);
            const json = await res.json();
            if (!res.ok) {
                setImgError(json.message || 'Gagal mencari gambar.');
                setGoogleResults([]);
            } else {
                setGoogleResults(json.items || []);
            }
        } catch {
            setImgError('Gagal menghubungi server pencarian gambar.');
        } finally {
            setSearchingImages(false);
        }
    };

    const handleCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImporting(true);
        router.post(
            '/admin/products/import-csv',
            { csv_file: file },
            {
                forceFormData: true,
                onFinish: () => {
                    setImporting(false);
                    if (csvInputRef.current) csvInputRef.current.value = '';
                },
            }
        );
    };

    const { data, setData, post, processing, reset } = useForm<{
        _method?: string;
        kode_sku: string;
        nama: string;
        harga: number;
        harga_beli: number;
        stok: number;
        status: number;
        semester: string;
        sistem_pengadaan: string;
        kondisi: string;
        prioritas_kebutuhan: string;
        estimasi_lead_time_hari: number;
        merek: string;
        spesifikasi: string;
        fungsi_singkat: string;
        tautan_gambar: string;
        gambar: File | null;
        tags: string;
    }>({
        kode_sku: '',
        nama: '',
        harga: 0,
        harga_beli: 0,
        stok: 0,
        status: 1,
        semester: 'SEMESTER 1',
        sistem_pengadaan: 'po_jit',
        kondisi: 'Baru',
        prioritas_kebutuhan: 'Perlu',
        estimasi_lead_time_hari: 7,
        merek: '',
        spesifikasi: '',
        fungsi_singkat: '',
        tautan_gambar: '',
        gambar: null,
        tags: '',
    });

    const openCreate = () => {
        setEditing(null);
        reset();
        setImagePreview(null);
        setGoogleResults([]);
        setGoogleQuery('');
        setImgError(null);
        setUseWatermark(store?.wm_enabled ?? true);
        setModalOpen(true);
    };

    const openEdit = (p: AdminProduct) => {
        setEditing(p);
        setImagePreview(p.image_url || null);
        setGoogleResults([]);
        setGoogleQuery(`${p.nama} ${p.merek || ''} dental`.trim());
        setImgError(null);
        setUseWatermark(store?.wm_enabled ?? true);
        setData({
            _method: 'patch',
            kode_sku: p.kode_sku,
            nama: p.nama,
            harga: p.harga,
            harga_beli: p.harga_beli ?? 0,
            stok: p.stok,
            status: p.status,
            semester: p.semester || 'SEMESTER 1',
            sistem_pengadaan: p.sistem_pengadaan || 'po_jit',
            kondisi: p.kondisi || 'Baru',
            prioritas_kebutuhan: p.prioritas_kebutuhan || 'Perlu',
            estimasi_lead_time_hari: p.estimasi_lead_time_hari || 0,
            merek: p.merek || '',
            spesifikasi: p.spesifikasi || '',
            fungsi_singkat: p.fungsi_singkat || '',
            tautan_gambar: p.raw_tautan_gambar || '',
            gambar: null,
            tags: p.tags.join(', '),
        });
        setModalOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            post(`/admin/products/${editing.id}`, {
                forceFormData: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            post('/admin/products', {
                forceFormData: true,
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    return (
        <AdminLayout title="Manajemen Produk & Stok">
            <Head title="Produk & Stok — Admin Molaris" />

            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.get('/admin/products', { ...filters, cari });
                    }}
                    className="flex flex-wrap gap-2"
                >
                    <input
                        type="text"
                        value={cari}
                        onChange={(e) => setCari(e.target.value)}
                        placeholder="Cari nama alat / SKU..."
                        className="rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                    <select
                        value={filters.semester}
                        onChange={(e) =>
                            router.get('/admin/products', {
                                ...filters,
                                cari,
                                semester: e.target.value,
                            })
                        }
                        className="rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-slate-200 focus:border-sky-400 focus:outline-none"
                    >
                        <option value="">Semua Semester</option>
                        {[1, 2, 3, 4, 5, 6, 7].map((s) => (
                            <option key={s} value={`SEMESTER ${s}`}>
                                Semester {s}
                            </option>
                        ))}
                    </select>
                    <Button type="submit" size="sm">
                        <Search className="h-4 w-4" />
                    </Button>
                </form>

                <div className="flex flex-wrap items-center gap-2">
                    <a
                        href="/admin/products/export-csv"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                    >
                        <Download className="h-3.5 w-3.5" />
                        Export SKU (CSV)
                    </a>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/25">
                        <Upload className="h-3.5 w-3.5" />
                        {importing ? 'Mengimpor...' : 'Import CSV'}
                        <input
                            ref={csvInputRef}
                            type="file"
                            accept=".csv,text/csv"
                            className="hidden"
                            disabled={importing}
                            onChange={handleCsvImport}
                        />
                    </label>
                    <Button onClick={openCreate}>
                        <Plus className="h-4 w-4" /> Tambah Alat
                    </Button>
                </div>
            </div>

            {/* Audit Data Quick Filters */}
            <div className="mb-5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-400">Audit Data:</span>
                {AUDIT_OPTIONS.map((opt) => {
                    const active = (filters.audit || '') === opt.value;
                    return (
                        <Button
                            key={opt.value}
                            size="sm"
                            variant={active ? 'default' : 'secondary'}
                            onClick={() =>
                                router.get('/admin/products', {
                                    ...filters,
                                    cari,
                                    audit: opt.value,
                                })
                            }
                        >
                            {opt.label}
                        </Button>
                    );
                })}
            </div>

            {flash?.import_summary && (
                <div className="mb-5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300">
                    {flash.import_summary}
                </div>
            )}

            <Card className="p-5">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                            <tr>
                                <th className="py-3 pr-4">SKU &amp; Nama</th>
                                <th className="py-3 pr-4">Semester</th>
                                <th className="py-3 pr-4">Pengadaan</th>
                                <th className="py-3 pr-4">Harga Jual</th>
                                <th className="py-3 pr-4">Stok</th>
                                <th className="py-3 pr-4">Status</th>
                                <th className="py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                            {products.data.map((p) => (
                                <tr key={p.id}>
                                    <td className="py-3 pr-4">
                                        <div className="font-semibold text-white">{p.nama}</div>
                                        <div className="text-xs text-slate-500">{p.kode_sku}</div>
                                    </td>
                                    <td className="py-3 pr-4 text-xs text-slate-300">
                                        {p.semester || '-'}
                                    </td>
                                    <td className="py-3 pr-4">
                                        <Badge variant={p.preorder ? 'warning' : 'success'}>
                                            {p.sistem_pengadaan_label}
                                        </Badge>
                                    </td>
                                    <td className="py-3 pr-4">
                                        <div className="font-semibold text-sky-400">
                                            {formatRupiah(p.harga)}
                                        </div>
                                        <div className="text-[11px] text-slate-400">
                                            Modal: {formatRupiah(p.harga_beli ?? 0)}
                                        </div>
                                    </td>
                                    <td className="py-3 pr-4 text-slate-200">{p.stok}</td>
                                    <td className="py-3 pr-4">
                                        <Badge variant={p.status === 1 ? 'success' : 'outline'}>
                                            {p.status === 1 ? 'Online' : 'Draft'}
                                        </Badge>
                                    </td>
                                    <td className="py-3 text-right">
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            onClick={() => openEdit(p)}
                                        >
                                            Edit
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {products.last_page > 1 && (
                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                        {products.links.map((link, idx) =>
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

            {/* Add/Edit Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
                    <Card className="max-h-[90vh] w-full max-w-xl overflow-y-auto p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="font-display text-lg font-bold text-white">
                                {editing ? `Edit ${editing.kode_sku}` : 'Tambah Alat Baru'}
                            </h3>
                            <button
                                onClick={() => setModalOpen(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Kode SKU
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        disabled={Boolean(editing)}
                                        value={data.kode_sku}
                                        onChange={(e) => setData('kode_sku', e.target.value)}
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white disabled:opacity-60"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Semester
                                    </label>
                                    <input
                                        type="text"
                                        value={data.semester}
                                        onChange={(e) => setData('semester', e.target.value)}
                                        placeholder="SEMESTER 2"
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-300">
                                    Nama Alat / Bahan
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={data.nama}
                                    onChange={(e) => setData('nama', e.target.value)}
                                    className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Harga Jual (Rp)
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        required
                                        value={data.harga}
                                        onChange={(e) => setData('harga', Number(e.target.value))}
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Harga Modal / Beli Supplier (Rp)
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={data.harga_beli}
                                        onChange={(e) =>
                                            setData('harga_beli', Number(e.target.value))
                                        }
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                    />
                                    <p className="mt-1 text-[11px] text-emerald-400">
                                        Margin: {formatRupiah(Math.max(0, data.harga - data.harga_beli))}{' '}
                                        ({data.harga > 0 && data.harga_beli > 0
                                            ? `${Math.round(((data.harga - data.harga_beli) / data.harga) * 100)}%`
                                            : '0%'})
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Stok
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        required
                                        value={data.stok}
                                        onChange={(e) => setData('stok', Number(e.target.value))}
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Status Web
                                    </label>
                                    <select
                                        value={data.status}
                                        onChange={(e) => setData('status', Number(e.target.value))}
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                    >
                                        <option value={1}>Online</option>
                                        <option value={0}>Draft</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Sistem Pengadaan
                                    </label>
                                    <select
                                        value={data.sistem_pengadaan}
                                        onChange={(e) => setData('sistem_pengadaan', e.target.value)}
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                    >
                                        <option value="po_jit">PO (Just-in-Time)</option>
                                        <option value="ready_stock">Ready Stock</option>
                                        <option value="preloved">Preloved</option>
                                        <option value="contingent">Contingent</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Kondisi
                                    </label>
                                    <select
                                        value={data.kondisi}
                                        onChange={(e) => setData('kondisi', e.target.value)}
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                    >
                                        <option value="Baru">Baru</option>
                                        <option value="Preloved">Preloved</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Lead Time (Hari)
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={data.estimasi_lead_time_hari}
                                        onChange={(e) =>
                                            setData('estimasi_lead_time_hari', Number(e.target.value))
                                        }
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Merek / Brand
                                    </label>
                                    <input
                                        type="text"
                                        value={data.merek}
                                        onChange={(e) => setData('merek', e.target.value)}
                                        placeholder="Contoh: Osung / Medesy / OEM"
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Spesifikasi / Ukuran
                                    </label>
                                    <input
                                        type="text"
                                        value={data.spesifikasi}
                                        onChange={(e) => setData('spesifikasi', e.target.value)}
                                        placeholder="Contoh: Stainless steel, #4 / 16 cm"
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-300">
                                    Fungsi Singkat
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.fungsi_singkat}
                                    onChange={(e) => setData('fungsi_singkat', e.target.value)}
                                    placeholder="Kegunaan singkat alat di praktikum / klinik..."
                                    className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                />
                            </div>

                            <div className="space-y-3 rounded-xl border border-slate-800 bg-[#060913]/70 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <label className="text-xs font-semibold text-slate-300">
                                        Foto Produk (Otomatis WebP + Template Watermark)
                                    </label>
                                    <label className="flex cursor-pointer items-center gap-1.5 text-xs text-sky-300">
                                        <input
                                            type="checkbox"
                                            checked={useWatermark}
                                            onChange={(e) => setUseWatermark(e.target.checked)}
                                            className="rounded border-slate-600 bg-[#060913]"
                                        />
                                        <Sparkles className="h-3.5 w-3.5" />
                                        Terapkan Watermark Toko
                                    </label>
                                </div>

                                {imagePreview && (
                                    <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                                        <img
                                            src={imagePreview}
                                            alt="Preview Produk"
                                            className="h-24 w-24 rounded-lg object-contain bg-white"
                                        />
                                        <div className="text-xs text-slate-400">
                                            {data.gambar
                                                ? `Siap upload WebP: ${data.gambar.name} (${Math.round(data.gambar.size / 1024)} KB)`
                                                : 'Foto saat ini (pilih file baru / cari di Google untuk mengganti)'}
                                        </div>
                                    </div>
                                )}

                                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-900/50 px-3 py-2 text-xs text-slate-300 hover:border-sky-400">
                                    <ImageIcon className="h-4 w-4 text-sky-400" />
                                    <span className="truncate">
                                        {imgProcessing
                                            ? 'Memproses Canvas WebP...'
                                            : data.gambar
                                              ? data.gambar.name
                                              : 'Upload gambar dari HP/PC (PNG / JPG / WebP)...'}
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        className="hidden"
                                        onChange={(e) => {
                                            const f = e.target.files?.[0];
                                            if (f) {
                                                processImageIntoCanvas(
                                                    f,
                                                    data.kode_sku || data.nama || 'product'
                                                );
                                            }
                                        }}
                                    />
                                </label>

                                {/* Google Image Search */}
                                <div className="border-t border-slate-800/80 pt-3">
                                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                                        <Globe className="h-3.5 w-3.5 text-sky-400" />
                                        Cari Gambar via Google Search API
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={googleQuery}
                                            onChange={(e) => setGoogleQuery(e.target.value)}
                                            placeholder="Ketik nama alat + merek..."
                                            className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                                        />
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="secondary"
                                            disabled={searchingImages}
                                            onClick={runGoogleImageSearch}
                                        >
                                            <Search className="h-3.5 w-3.5" />
                                            {searchingImages ? 'Mencari...' : 'Cari'}
                                        </Button>
                                    </div>
                                    {googleResults.length > 0 && (
                                        <div className="mt-2.5 grid grid-cols-4 gap-2">
                                            {googleResults.map((item, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    title={item.title}
                                                    onClick={() => {
                                                        setData('tautan_gambar', item.link);
                                                        processImageIntoCanvas(
                                                            item.link,
                                                            data.kode_sku || 'product'
                                                        );
                                                    }}
                                                    className="overflow-hidden rounded-lg border border-slate-700 bg-white p-1 transition hover:border-sky-400"
                                                >
                                                    <img
                                                        src={item.thumbnail}
                                                        alt={item.title}
                                                        className="h-16 w-full object-contain"
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Paste URL Manual */}
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Atau Paste URL Gambar / Path Storage
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={data.tautan_gambar}
                                            onChange={(e) => setData('tautan_gambar', e.target.value)}
                                            placeholder="https://... atau /storage/products/..."
                                            className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-xs text-white"
                                        />
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            disabled={
                                                imgProcessing ||
                                                !/^https?:\/\//i.test(data.tautan_gambar)
                                            }
                                            onClick={() =>
                                                processImageIntoCanvas(
                                                    data.tautan_gambar,
                                                    data.kode_sku || 'product'
                                                )
                                            }
                                        >
                                            Preview
                                        </Button>
                                    </div>
                                </div>

                                {imgError && (
                                    <p className="text-xs text-rose-400">{imgError}</p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-300">
                                    Tags (pisahkan koma)
                                </label>
                                <input
                                    type="text"
                                    value={data.tags}
                                    onChange={(e) => setData('tags', e.target.value)}
                                    className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setModalOpen(false)}
                                >
                                    Batal
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Menyimpan...' : 'Simpan Produk'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </AdminLayout>
    );
}
