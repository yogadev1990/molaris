import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Globe,
    Image as ImageIcon,
    RotateCcw,
    Save,
    Search,
    Sparkles,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatRupiah, ProductCardItem, StoreInfo } from '@/types/store';

interface EditableProduct extends ProductCardItem {
    status: number;
    harga_beli?: number;
    raw_tautan_gambar: string;
}

interface Props {
    product: EditableProduct;
}

function loadImg(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Gagal memuat gambar ke Canvas.'));
        img.src = src;
    });
}

function toSameOriginOrProxy(url: string): string {
    if (!url) return '';
    if (url.startsWith('/') || url.startsWith('blob:') || url.startsWith('data:')) {
        return url;
    }
    if (typeof window !== 'undefined' && url.startsWith(window.location.origin)) {
        return url.slice(window.location.origin.length) || '/';
    }
    return `/admin/products/proxy-image?url=${encodeURIComponent(url)}`;
}

export default function ProductEdit({ product }: Props) {
    const store = (usePage().props as { store?: StoreInfo })?.store;

    const { data, setData, processing, errors } = useForm<{
        _method: string;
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
        tags: string;
    }>({
        _method: 'patch',
        nama: product.nama,
        harga: product.harga,
        harga_beli: product.harga_beli ?? 0,
        stok: product.stok,
        status: product.status,
        semester: product.semester || 'SEMESTER 1',
        sistem_pengadaan: product.sistem_pengadaan || 'po_jit',
        kondisi: product.kondisi || 'Baru',
        prioritas_kebutuhan: product.prioritas_kebutuhan || 'Perlu',
        estimasi_lead_time_hari: product.estimasi_lead_time_hari || 0,
        merek: product.merek || '',
        spesifikasi: product.spesifikasi || '',
        fungsi_singkat: product.fungsi_singkat || '',
        tautan_gambar: product.raw_tautan_gambar || '',
        tags: product.tags.join(', '),
    });

    // Interactive Canvas state
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [baseImg, setBaseImg] = useState<HTMLImageElement | null>(null);
    const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
    const [imageDirty, setImageDirty] = useState(false);

    const [zoom, setZoom] = useState(1);
    const [offsetX, setOffsetX] = useState(0);
    const [offsetY, setOffsetY] = useState(0);
    const [wmEnabled, setWmEnabled] = useState(true);
    const [wmScale, setWmScale] = useState(48); // % of canvas width
    const [wmOpacity, setWmOpacity] = useState(18); // %
    const [wmAngle, setWmAngle] = useState(-45); // degrees

    const draggingRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
        active: false,
        startX: 0,
        startY: 0,
        origX: 0,
        origY: 0,
    });

    // Google Image Search state
    const [googleQuery, setGoogleQuery] = useState(
        `${product.nama} ${product.merek || ''} dental`.trim()
    );
    const [googleResults, setGoogleResults] = useState<
        Array<{ title: string; link: string; thumbnail: string; context: string }>
    >([]);
    const [searchingImages, setSearchingImages] = useState(false);
    const [imgError, setImgError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    // Load initial product image & store logo
    useEffect(() => {
        if (product.image_url) {
            loadImg(toSameOriginOrProxy(product.image_url))
                .then((img) => setBaseImg(img))
                .catch(() => setBaseImg(null));
        }
    }, [product.image_url]);

    useEffect(() => {
        if (store?.logo_url) {
            loadImg(toSameOriginOrProxy(store.logo_url))
                .then((img) => setLogoImg(img))
                .catch(() => setLogoImg(null));
        }
    }, [store?.logo_url]);

    // Render live Canvas whenever state changes
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const size = 1000;
        canvas.width = size;
        canvas.height = size;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);

        if (baseImg) {
            const iw = baseImg.naturalWidth || baseImg.width;
            const ih = baseImg.naturalHeight || baseImg.height;
            const fitScale = Math.min(size / iw, size / ih);
            const drawW = iw * fitScale * zoom;
            const drawH = ih * fitScale * zoom;
            const dx = (size - drawW) / 2 + offsetX;
            const dy = (size - drawH) / 2 + offsetY;
            ctx.drawImage(baseImg, dx, dy, drawW, drawH);
        } else {
            ctx.fillStyle = '#94a3b8';
            ctx.font = '600 28px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Belum ada gambar produk', size / 2, size / 2);
        }

        if (wmEnabled && logoImg) {
            const lw = logoImg.naturalWidth || logoImg.width;
            const lh = logoImg.naturalHeight || logoImg.height;
            if (lw > 0 && lh > 0) {
                const targetW = Math.round(size * (wmScale / 100));
                const targetH = Math.max(1, Math.round((lh * targetW) / lw));

                ctx.save();
                ctx.globalAlpha = Math.min(1, Math.max(0.02, wmOpacity / 100));
                ctx.translate(size / 2, size / 2);
                ctx.rotate((wmAngle * Math.PI) / 180);
                ctx.drawImage(logoImg, -targetW / 2, -targetH / 2, targetW, targetH);
                ctx.restore();
            }
        }
    }, [baseImg, logoImg, zoom, offsetX, offsetY, wmEnabled, wmScale, wmOpacity, wmAngle]);

    const loadSourceIntoCanvas = async (src: string, markDirty = true) => {
        setImgError(null);
        try {
            const img = await loadImg(toSameOriginOrProxy(src));
            setBaseImg(img);
            setZoom(1);
            setOffsetX(0);
            setOffsetY(0);
            if (markDirty) setImageDirty(true);
        } catch (err) {
            setImgError(err instanceof Error ? err.message : 'Gagal memuat gambar.');
        }
    };

    const handleFileSelect = (file: File) => {
        const blobUrl = URL.createObjectURL(file);
        loadSourceIntoCanvas(blobUrl, true);
    };

    const runGoogleImageSearch = async () => {
        const q = googleQuery.trim();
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

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        let imageFile: File | null = null;
        if (imageDirty && canvasRef.current) {
            const blob = await new Promise<Blob | null>((resolve) =>
                canvasRef.current?.toBlob((b) => resolve(b), 'image/webp', 0.86)
            );
            if (blob) {
                imageFile = new File([blob], `${product.kode_sku || 'product'}.webp`, {
                    type: 'image/webp',
                });
            }
        }

        router.post(
            `/admin/products/${product.id}`,
            {
                ...data,
                ...(imageFile ? { gambar: imageFile } : {}),
            },
            {
                forceFormData: true,
                onFinish: () => setSaving(false),
            }
        );
    };

    const marginRp = Math.max(0, data.harga - data.harga_beli);
    const marginPct =
        data.harga > 0 && data.harga_beli > 0
            ? Math.round(((data.harga - data.harga_beli) / data.harga) * 100)
            : 0;

    return (
        <AdminLayout title={`Edit Produk — ${product.kode_sku}`}>
            <Head title={`Edit ${product.nama} — Admin Molaris`} />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <Link
                    href="/admin/products"
                    className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-sky-400"
                >
                    <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Produk
                </Link>
                <div className="flex items-center gap-2">
                    <Badge variant="outline">SKU: {product.kode_sku}</Badge>
                    <Badge variant={product.status === 1 ? 'success' : 'outline'}>
                        {product.status === 1 ? 'Online' : 'Draft'}
                    </Badge>
                </div>
            </div>

            <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-12">
                {/* Left: Large Interactive Canvas & Sliders */}
                <div className="space-y-4 lg:col-span-5">
                    <Card className="sticky top-6 p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                                Preview &amp; Studio Gambar (1000×1000 WebP)
                            </span>
                            <button
                                type="button"
                                onClick={() => {
                                    setZoom(1);
                                    setOffsetX(0);
                                    setOffsetY(0);
                                    setWmScale(48);
                                    setWmOpacity(18);
                                    setWmAngle(-45);
                                    setImageDirty(true);
                                }}
                                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                            >
                                <RotateCcw className="h-3.5 w-3.5" /> Reset
                            </button>
                        </div>

                        <div className="overflow-hidden rounded-2xl border border-slate-700 bg-white shadow-inner">
                            <canvas
                                ref={canvasRef}
                                onPointerDown={(e) => {
                                    draggingRef.current = {
                                        active: true,
                                        startX: e.clientX,
                                        startY: e.clientY,
                                        origX: offsetX,
                                        origY: offsetY,
                                    };
                                    (e.target as HTMLElement).setPointerCapture(e.pointerId);
                                }}
                                onPointerMove={(e) => {
                                    if (!draggingRef.current.active) return;
                                    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
                                    const scale = 1000 / Math.max(1, rect.width);
                                    setOffsetX(
                                        draggingRef.current.origX +
                                            (e.clientX - draggingRef.current.startX) * scale
                                    );
                                    setOffsetY(
                                        draggingRef.current.origY +
                                            (e.clientY - draggingRef.current.startY) * scale
                                    );
                                    setImageDirty(true);
                                }}
                                onPointerUp={() => {
                                    draggingRef.current.active = false;
                                }}
                                className="aspect-square w-full cursor-grab touch-none active:cursor-grabbing"
                            />
                        </div>

                        <p className="mt-2.5 text-xs text-slate-400">
                            Tip: Drag langsung di atas gambar untuk menggeser posisi foto produk.
                        </p>

                        {/* Sliders */}
                        <div className="mt-4 space-y-3 border-t border-slate-800 pt-4">
                            <div className="flex items-center justify-between">
                                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-sky-300">
                                    <input
                                        type="checkbox"
                                        checked={wmEnabled}
                                        onChange={(e) => {
                                            setWmEnabled(e.target.checked);
                                            setImageDirty(true);
                                        }}
                                        className="rounded border-slate-600 bg-[#060913]"
                                    />
                                    <Sparkles className="h-3.5 w-3.5" />
                                    Tampilkan Watermark Logo Molaris
                                </label>
                                {imageDirty && (
                                    <Badge variant="warning">Gambar Siap Disimpan</Badge>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3 text-xs">
                                <div>
                                    <div className="mb-1 flex justify-between text-slate-300">
                                        <span>Zoom Gambar</span>
                                        <span className="font-semibold text-white">
                                            {zoom.toFixed(2)}x
                                        </span>
                                    </div>
                                    <input
                                        type="range"
                                        min={0.5}
                                        max={2.5}
                                        step={0.05}
                                        value={zoom}
                                        onChange={(e) => {
                                            setZoom(Number(e.target.value));
                                            setImageDirty(true);
                                        }}
                                        className="w-full accent-sky-400"
                                    />
                                </div>

                                <div>
                                    <div className="mb-1 flex justify-between text-slate-300">
                                        <span>Ukuran Logo WM</span>
                                        <span className="font-semibold text-white">{wmScale}%</span>
                                    </div>
                                    <input
                                        type="range"
                                        min={15}
                                        max={85}
                                        step={1}
                                        value={wmScale}
                                        onChange={(e) => {
                                            setWmScale(Number(e.target.value));
                                            setImageDirty(true);
                                        }}
                                        className="w-full accent-sky-400"
                                    />
                                </div>

                                <div>
                                    <div className="mb-1 flex justify-between text-slate-300">
                                        <span>Opasitas WM</span>
                                        <span className="font-semibold text-white">
                                            {wmOpacity}%
                                        </span>
                                    </div>
                                    <input
                                        type="range"
                                        min={5}
                                        max={60}
                                        step={1}
                                        value={wmOpacity}
                                        onChange={(e) => {
                                            setWmOpacity(Number(e.target.value));
                                            setImageDirty(true);
                                        }}
                                        className="w-full accent-sky-400"
                                    />
                                </div>

                                <div>
                                    <div className="mb-1 flex justify-between text-slate-300">
                                        <span>Kemiringan WM</span>
                                        <span className="font-semibold text-white">
                                            {wmAngle}°
                                        </span>
                                    </div>
                                    <input
                                        type="range"
                                        min={-90}
                                        max={90}
                                        step={5}
                                        value={wmAngle}
                                        onChange={(e) => {
                                            setWmAngle(Number(e.target.value));
                                            setImageDirty(true);
                                        }}
                                        className="w-full accent-sky-400"
                                    />
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Right: Image Search + Upload + Product Details */}
                <div className="space-y-5 lg:col-span-7">
                    {/* Google Image Search */}
                    <Card className="p-5">
                        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
                            <Globe className="h-4 w-4 text-sky-400" />
                            Cari Gambar Otomatis (Google Image Search)
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={googleQuery}
                                onChange={(e) => setGoogleQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        runGoogleImageSearch();
                                    }
                                }}
                                placeholder="Ketik nama alat + merek..."
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                            <Button
                                type="button"
                                disabled={searchingImages}
                                onClick={runGoogleImageSearch}
                            >
                                <Search className="h-4 w-4" />
                                {searchingImages ? 'Mencari...' : 'Cari'}
                            </Button>
                        </div>

                        {googleResults.length > 0 && (
                            <div className="mt-4">
                                <p className="mb-2 text-xs text-slate-400">
                                    Klik gambar di bawah untuk menerapkan ke Canvas:
                                </p>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    {googleResults.map((item, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            title={item.title}
                                            onClick={() => {
                                                setData('tautan_gambar', item.link);
                                                loadSourceIntoCanvas(item.link, true);
                                            }}
                                            className="overflow-hidden rounded-xl border border-slate-700 bg-white p-1.5 transition hover:border-sky-400 hover:ring-2 hover:ring-sky-400/40"
                                        >
                                            <img
                                                src={item.thumbnail}
                                                alt={item.title}
                                                className="h-24 w-full object-contain"
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="mt-4 grid gap-3 border-t border-slate-800 pt-4 sm:grid-cols-2">
                            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-900/50 px-3.5 py-2.5 text-xs text-slate-300 hover:border-sky-400">
                                <ImageIcon className="h-4 w-4 text-sky-400" />
                                <span className="truncate">Upload File dari HP / PC...</span>
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    className="hidden"
                                    onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        if (f) handleFileSelect(f);
                                    }}
                                />
                            </label>

                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={data.tautan_gambar}
                                    onChange={(e) => setData('tautan_gambar', e.target.value)}
                                    placeholder="Atau paste URL gambar..."
                                    className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-xs text-white"
                                />
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="secondary"
                                    disabled={!/^https?:\/\//i.test(data.tautan_gambar)}
                                    onClick={() => loadSourceIntoCanvas(data.tautan_gambar, true)}
                                >
                                    Muat
                                </Button>
                            </div>
                        </div>

                        {imgError && <p className="mt-2 text-xs text-rose-400">{imgError}</p>}
                    </Card>

                    {/* Product Info & Pricing */}
                    <Card className="p-5">
                        <h2 className="mb-4 font-display text-base font-bold text-white">
                            Informasi Produk, Harga Modal &amp; Spesifikasi
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-300">
                                    Nama Alat / Bahan
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={data.nama}
                                    onChange={(e) => setData('nama', e.target.value)}
                                    className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white"
                                />
                                {errors.nama && (
                                    <p className="mt-1 text-xs text-rose-400">{errors.nama}</p>
                                )}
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
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2 text-sm text-white"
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
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2 text-sm text-white"
                                    />
                                    <p className="mt-1 text-[11px] text-emerald-400">
                                        Margin: {formatRupiah(marginRp)} ({marginPct}%)
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Semester
                                    </label>
                                    <input
                                        type="text"
                                        value={data.semester}
                                        onChange={(e) => setData('semester', e.target.value)}
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Stok
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={data.stok}
                                        onChange={(e) => setData('stok', Number(e.target.value))}
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Status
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
                                        onChange={(e) =>
                                            setData('sistem_pengadaan', e.target.value)
                                        }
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
                                            setData(
                                                'estimasi_lead_time_hari',
                                                Number(e.target.value)
                                            )
                                        }
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-300">
                                        Merek / Brand
                                    </label>
                                    <input
                                        type="text"
                                        value={data.merek}
                                        onChange={(e) => setData('merek', e.target.value)}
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
                                    className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
                                />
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

                            <div className="pt-2">
                                <Button
                                    type="submit"
                                    size="lg"
                                    className="w-full"
                                    disabled={saving || processing}
                                >
                                    <Save className="h-4 w-4" />
                                    {saving
                                        ? 'Menyimpan Perubahan & WebP...'
                                        : 'Simpan Perubahan Produk'}
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>
            </form>
        </AdminLayout>
    );
}
