import { Head, Link, router } from '@inertiajs/react';
import {
    CheckCircle2,
    Layers,
    Package,
    ShoppingCart,
    Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import StoreLayout from '@/Layouts/StoreLayout';
import { CartItem, formatRupiah, ProductCardItem, StoreInfo } from '@/types/store';

interface SemesterBundle {
    semester: string;
    semester_num: number;
    wajib_items: ProductCardItem[];
    opsional_items: ProductCardItem[];
    wajib_count: number;
    opsional_count: number;
    wajib_total: number;
    opsional_total: number;
    all_total: number;
}

interface Props {
    store: StoreInfo;
    cartCount: number;
    cartItems: CartItem[];
    bundles: SemesterBundle[];
}

export default function Bundles({ store, cartCount, cartItems, bundles }: Props) {
    const [activeSem, setActiveSem] = useState<number>(bundles[0]?.semester_num ?? 1);
    const [adding, setAdding] = useState(false);

    const currentBundle = useMemo(
        () => bundles.find((b) => b.semester_num === activeSem) ?? bundles[0],
        [bundles, activeSem]
    );

    const [selectedIds, setSelectedIds] = useState<number[]>(() =>
        (currentBundle?.wajib_items ?? []).map((i) => i.id)
    );

    useEffect(() => {
        if (!currentBundle) return;
        setSelectedIds(currentBundle.wajib_items.map((i) => i.id));
    }, [currentBundle?.semester_num]);

    const allItems = useMemo(
        () => [
            ...(currentBundle?.wajib_items ?? []),
            ...(currentBundle?.opsional_items ?? []),
        ],
        [currentBundle]
    );

    const selectedTotal = useMemo(() => {
        const set = new Set(selectedIds);
        return allItems.reduce((sum, item) => (set.has(item.id) ? sum + item.harga : sum), 0);
    }, [allItems, selectedIds]);

    const toggleItem = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const selectWajibOnly = () => {
        if (!currentBundle) return;
        setSelectedIds(currentBundle.wajib_items.map((i) => i.id));
    };

    const selectAll = () => {
        setSelectedIds(allItems.map((i) => i.id));
    };

    const addBundle = (ids: number[]) => {
        if (!currentBundle || ids.length === 0) return;
        setAdding(true);
        router.post(
            '/cart/add-bundle',
            {
                semester: currentBundle.semester,
                product_ids: ids,
            },
            {
                preserveScroll: true,
                onFinish: () => setAdding(false),
            }
        );
    };

    return (
        <StoreLayout store={store} cartCount={cartCount} cartItems={cartItems}>
            <Head title={`Paket Wajib Semester 1–7 — ${store.nama}`} />

            <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:pb-10">
                {/* Header */}
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-300">
                            <Sparkles className="h-3.5 w-3.5" />
                            Bundling Praktikum FKG
                        </div>
                        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                            Paket Wajib Semester 1–7
                        </h1>
                        <p className="mt-1 max-w-2xl text-sm text-slate-400">
                            Pilih semester Anda, cek daftar alat wajib praktikum, hapus centang
                            jika sudah punya, lalu masukkan semuanya ke keranjang dalam 1 klik.
                        </p>
                    </div>
                </div>

                {/* Semester Tabs */}
                <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                    {bundles.map((b) => {
                        const active = b.semester_num === currentBundle?.semester_num;
                        return (
                            <button
                                key={b.semester_num}
                                type="button"
                                onClick={() => setActiveSem(b.semester_num)}
                                className={`rounded-2xl border p-3.5 text-left transition ${
                                    active
                                        ? 'border-sky-400 bg-sky-500/15 shadow-lg shadow-sky-500/10'
                                        : 'border-slate-800 bg-[#0b1120] hover:border-slate-700'
                                }`}
                            >
                                <div className="text-xs font-semibold text-sky-400">
                                    Semester {b.semester_num}
                                </div>
                                <div className="mt-1 font-display text-sm font-bold text-white">
                                    {b.wajib_count} Alat Wajib
                                </div>
                                {b.opsional_count > 0 && (
                                    <div className="text-[11px] text-slate-400">
                                        +{b.opsional_count} opsional
                                    </div>
                                )}
                                <div className="mt-2 text-xs font-semibold text-emerald-400">
                                    {formatRupiah(b.wajib_total)}
                                </div>
                            </button>
                        );
                    })}
                </div>

                {currentBundle && (
                    <div className="grid gap-8 lg:grid-cols-12">
                        {/* Left: Item Checklist */}
                        <div className="space-y-6 lg:col-span-8">
                            {/* Wajib Praktikum */}
                            <Card className="p-5">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                                        <h2 className="font-display text-lg font-bold text-white">
                                            Alat Wajib Praktikum ({currentBundle.wajib_count})
                                        </h2>
                                    </div>
                                    <Button size="sm" variant="secondary" onClick={selectWajibOnly}>
                                        Pilih Hanya Wajib
                                    </Button>
                                </div>

                                <div className="divide-y divide-slate-800/70">
                                    {currentBundle.wajib_items.map((item) => {
                                        const checked = selectedIds.includes(item.id);
                                        return (
                                            <label
                                                key={item.id}
                                                className="flex cursor-pointer items-center gap-3 py-3 transition hover:bg-slate-900/40"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => toggleItem(item.id)}
                                                    className="h-4 w-4 rounded border-slate-600 bg-[#060913] text-sky-500"
                                                />
                                                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                                                    {item.image_url ? (
                                                        <img
                                                            src={item.image_url}
                                                            alt={item.nama}
                                                            loading="lazy"
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full w-full items-center justify-center text-slate-600">
                                                            <Package className="h-5 w-5" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <Link
                                                        href={`/produk/${item.slug}`}
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="line-clamp-1 text-sm font-semibold text-white hover:text-sky-400"
                                                    >
                                                        {item.nama}
                                                    </Link>
                                                    <div className="text-xs text-slate-500">
                                                        {item.kode_sku} &bull; {item.sistem_pengadaan_label}
                                                    </div>
                                                </div>
                                                <div className="text-right text-sm font-bold text-sky-400">
                                                    {formatRupiah(item.harga)}
                                                </div>
                                            </label>
                                        );
                                    })}
                                </div>
                            </Card>

                            {/* Opsional */}
                            {currentBundle.opsional_items.length > 0 && (
                                <Card className="p-5">
                                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                                        <div className="flex items-center gap-2">
                                            <Layers className="h-5 w-5 text-slate-400" />
                                            <h2 className="font-display text-lg font-bold text-white">
                                                Alat Opsional / Tambahan ({currentBundle.opsional_count})
                                            </h2>
                                        </div>
                                        <Button size="sm" variant="outline" onClick={selectAll}>
                                            Centang Semua (+Opsional)
                                        </Button>
                                    </div>

                                    <div className="divide-y divide-slate-800/70">
                                        {currentBundle.opsional_items.map((item) => {
                                            const checked = selectedIds.includes(item.id);
                                            return (
                                                <label
                                                    key={item.id}
                                                    className="flex cursor-pointer items-center gap-3 py-3 transition hover:bg-slate-900/40"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={() => toggleItem(item.id)}
                                                        className="h-4 w-4 rounded border-slate-600 bg-[#060913] text-sky-500"
                                                    />
                                                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                                                        {item.image_url ? (
                                                            <img
                                                                src={item.image_url}
                                                                alt={item.nama}
                                                                loading="lazy"
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full w-full items-center justify-center text-slate-600">
                                                                <Package className="h-5 w-5" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <Link
                                                            href={`/produk/${item.slug}`}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="line-clamp-1 text-sm font-semibold text-white hover:text-sky-400"
                                                        >
                                                            {item.nama}
                                                        </Link>
                                                        <div className="text-xs text-slate-500">
                                                            {item.kode_sku} &bull; Opsional
                                                        </div>
                                                    </div>
                                                    <div className="text-right text-sm font-bold text-slate-300">
                                                        {formatRupiah(item.harga)}
                                                    </div>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </Card>
                            )}
                        </div>

                        {/* Right: Sticky Summary Box */}
                        <div className="lg:col-span-4">
                            <Card className="sticky top-24 p-6">
                                <Badge className="mb-3">{currentBundle.semester}</Badge>
                                <h3 className="font-display text-lg font-bold text-white">
                                    Ringkasan Paket
                                </h3>

                                <div className="mt-4 space-y-2 border-b border-slate-800 pb-4 text-sm">
                                    <div className="flex justify-between text-slate-300">
                                        <span>Alat dipilih</span>
                                        <span className="font-semibold text-white">
                                            {selectedIds.length} item
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-slate-300">
                                        <span>Paket Wajib Penuh</span>
                                        <span>{formatRupiah(currentBundle.wajib_total)}</span>
                                    </div>
                                    <div className="flex justify-between text-base font-bold text-white">
                                        <span>Total Pilihan Anda</span>
                                        <span className="text-sky-400">
                                            {formatRupiah(selectedTotal)}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-5 space-y-2.5">
                                    <Button
                                        size="lg"
                                        className="w-full"
                                        disabled={adding || selectedIds.length === 0}
                                        onClick={() => addBundle(selectedIds)}
                                    >
                                        <ShoppingCart className="h-4 w-4" />
                                        {adding
                                            ? 'Menambahkan...'
                                            : `Masukkan ${selectedIds.length} Item ke Keranjang`}
                                    </Button>

                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="w-full"
                                        disabled={adding}
                                        onClick={() =>
                                            addBundle(currentBundle.wajib_items.map((i) => i.id))
                                        }
                                    >
                                        1-Klik Semua Wajib ({currentBundle.wajib_count} Alat)
                                    </Button>
                                </div>

                                <p className="mt-4 text-xs leading-relaxed text-slate-400">
                                    Setelah masuk keranjang, Anda bisa langsung{' '}
                                    <Link href="/checkout" className="text-sky-400 underline">
                                        Checkout tanpa login
                                    </Link>{' '}
                                    atau pesan lewat WhatsApp.
                                </p>
                            </Card>
                        </div>
                    </div>
                )}
            </div>

            {/* Sticky Mobile Bottom Bar */}
            {currentBundle && (
                <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-800 bg-[#0b1120]/95 px-4 py-3 backdrop-blur-xl lg:hidden">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
                        <div className="min-w-0">
                            <div className="text-xs text-slate-400">
                                {selectedIds.length} alat dipilih ({currentBundle.semester})
                            </div>
                            <div className="font-display text-base font-bold text-sky-400">
                                {formatRupiah(selectedTotal)}
                            </div>
                        </div>
                        <Button
                            size="sm"
                            disabled={adding || selectedIds.length === 0}
                            onClick={() => addBundle(selectedIds)}
                            className="shrink-0"
                        >
                            <ShoppingCart className="h-4 w-4" />
                            {adding ? 'Menambahkan...' : 'Masukkan Keranjang'}
                        </Button>
                    </div>
                </div>
            )}
        </StoreLayout>
    );
}
