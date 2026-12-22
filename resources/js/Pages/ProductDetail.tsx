import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, CalendarCheck2, CheckCircle2, Clock, Info, Layers, Package, Ruler, ShoppingCart, Tag } from 'lucide-react';
import { useState } from 'react';
import ProductCard from '@/Components/ProductCard';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import StoreLayout from '@/Layouts/StoreLayout';
import { CartItem, formatPriorityLabel, formatRupiah, ProductCardItem, StoreInfo } from '@/types/store';

interface Props {
    store: StoreInfo;
    cartCount: number;
    cartItems: CartItem[];
    product: ProductCardItem;
    related: ProductCardItem[];
}

function formatEtaRange(minDays: number, maxDays: number): string {
    const fmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    const start = new Date();
    start.setDate(start.getDate() + minDays);
    const end = new Date();
    end.setDate(end.getDate() + Math.max(minDays, maxDays));
    return `${fmt.format(start)} – ${fmt.format(end)}`;
}

export default function ProductDetail({
    store,
    cartCount,
    cartItems,
    product,
    related,
}: Props) {
    const [qty, setQty] = useState(1);
    const [adding, setAdding] = useState(false);
    const isPo = product.preorder || product.sistem_pengadaan === 'po_jit' || product.estimasi_lead_time_hari > 0;
    const defaultMin = store.po_min_hari || 7;
    const defaultMax = Math.max(defaultMin, store.po_max_hari || 14);
    const minLeadDays = product.estimasi_lead_time_hari > 0 ? product.estimasi_lead_time_hari : defaultMin;
    const maxLeadDays = product.estimasi_lead_time_hari > 0 ? product.estimasi_lead_time_hari + 3 : defaultMax;

    const addToCart = () => {
        setAdding(true);
        router.post(
            '/cart/add',
            { product_id: product.id, qty },
            {
                preserveScroll: true,
                onFinish: () => setAdding(false),
            },
        );
    };

    return (
        <StoreLayout store={store} cartCount={cartCount} cartItems={cartItems}>
            <Head title={`${product.nama} — ${store.nama}`} />

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
                <Link
                    href="/shop"
                    className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-sky-400"
                >
                    <ArrowLeft className="h-4 w-4" /> Kembali ke Katalog
                </Link>

                <div className="grid gap-8 lg:grid-cols-12">
                    {/* Image */}
                    <div className="lg:col-span-6">
                        <Card className="overflow-hidden p-4">
                            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-slate-950">
                                {product.image_url ? (
                                    <img
                                        src={product.image_url}
                                        alt={product.nama}
                                        className="max-h-full w-full object-contain"
                                    />
                                ) : (
                                    <Package className="h-16 w-16 text-slate-700" />
                                )}
                            </div>
                        </Card>
                    </div>

                    {/* Info */}
                    <div className="lg:col-span-6">
                        <Card className="p-6 sm:p-8">
                            <div className="mb-3 flex flex-wrap gap-2">
                                {product.semester && <Badge>{product.semester}</Badge>}
                                <Badge variant={product.preorder ? 'warning' : 'success'}>
                                    {product.sistem_pengadaan_label}
                                </Badge>
                                <Badge variant="outline">{product.kondisi}</Badge>
                            </div>

                            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                                {product.nama}
                            </h1>

                            <div className="mt-4 font-display text-3xl font-bold text-sky-400">
                                {formatRupiah(product.harga)}
                            </div>

                            {/* PO / Estimasi Kedatangan Banner */}
                            {isPo ? (
                                <div className="mt-5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
                                    <div className="flex items-start gap-3">
                                        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                                        <div className="space-y-1 text-sm">
                                            <div className="font-semibold text-amber-200">
                                                Estimasi Kedatangan PO:{' '}
                                                {product.estimasi_lead_time_hari > 0
                                                    ? `${minLeadDays}–${maxLeadDays} hari`
                                                    : `±${minLeadDays}–${maxLeadDays} hari (sesuai batch supplier)`}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-amber-100/90">
                                                <CalendarCheck2 className="h-3.5 w-3.5 text-amber-300" />
                                                Perkiraan barang tiba:{' '}
                                                <span className="font-semibold">
                                                    {formatEtaRange(minLeadDays, maxLeadDays)}
                                                </span>
                                            </div>
                                            <p className="text-xs leading-relaxed text-amber-100/75">
                                                {store.po_note ||
                                                    'Pesanan diproses dalam batch PO ke supplier utama, lalu didistribusikan sesuai antrean order lunas.'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
                                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                                    <div className="text-sm">
                                        <div className="font-semibold text-emerald-300">
                                            Ready Stock — Siap Kirim
                                        </div>
                                        <p className="text-xs text-emerald-100/80">
                                            Stok tersedia ({product.stok} pcs).{' '}
                                            {store.ready_stock_note ||
                                                'Pengiriman diproses 1–2 hari kerja setelah pembayaran.'}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Fungsi Singkat */}
                            <div className="mt-5 rounded-xl border border-slate-800 bg-[#060913]/80 p-4">
                                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-400">
                                    <Info className="h-3.5 w-3.5" />
                                    Fungsi Singkat
                                </div>
                                <p className="text-sm leading-relaxed text-slate-200">
                                    {product.fungsi_singkat || 'Alat pendukung praktikum dan kebutuhan klinik kedokteran gigi sesuai standar kurikulum FKG.'}
                                </p>
                            </div>

                            {/* Spesifikasi & Metadata Grid */}
                            <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-[#060913]/75 p-4 text-sm sm:grid-cols-2">
                                <div className="flex items-start gap-2">
                                    <Tag className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                                    <div>
                                        <div className="text-xs text-slate-500">Merek / Brand</div>
                                        <div className="font-semibold text-white">
                                            {product.merek || 'Standar Praktikum / OEM'}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <Ruler className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                                    <div>
                                        <div className="text-xs text-slate-500">Spesifikasi / Ukuran</div>
                                        <div className="font-semibold text-white">
                                            {product.spesifikasi || 'Sesuai standar praktikum FKG'}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <Layers className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                                    <div>
                                        <div className="text-xs text-slate-500">SKU &amp; Prioritas</div>
                                        <div className="font-semibold text-white">
                                            {product.kode_sku} • {formatPriorityLabel(product.prioritas_kebutuhan)}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <Package className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                                    <div>
                                        <div className="text-xs text-slate-500">Status Stok</div>
                                        <div className="font-semibold text-white">
                                            {product.status_stok} (Ready: {product.stok})
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {product.tags.length > 0 && (
                                <div className="mt-4 flex flex-wrap gap-1.5">
                                    {product.tags.map((tag) => (
                                        <Badge key={tag} variant="outline">
                                            #{tag}
                                        </Badge>
                                    ))}
                                </div>
                            )}

                            {/* Action */}
                            <div className="mt-6 flex items-center gap-3">
                                <input
                                    type="number"
                                    min={1}
                                    max={99}
                                    value={qty}
                                    onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                                    className="w-20 rounded-xl border border-slate-700 bg-[#060913] px-3 py-2.5 text-center text-sm font-semibold text-white focus:border-sky-400 focus:outline-none"
                                />
                                <Button size="lg" className="flex-1" disabled={adding} onClick={addToCart}>
                                    <ShoppingCart className="h-4 w-4" />
                                    {adding
                                        ? 'Menambahkan...'
                                        : product.preorder
                                          ? 'Pre-Order Sekarang'
                                          : 'Tambah ke Keranjang'}
                                </Button>
                            </div>

                            {product.deskripsi && (
                                <div className="mt-8 border-t border-slate-800 pt-6">
                                    <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-300">
                                        Keterangan
                                    </h2>
                                    <div
                                        className="prose prose-invert mt-2 max-w-none text-sm text-slate-300"
                                        dangerouslySetInnerHTML={{ __html: product.deskripsi }}
                                    />
                                </div>
                            )}
                        </Card>
                    </div>
                </div>

                {/* Related */}
                {related.length > 0 && (
                    <section className="mt-14">
                        <h2 className="mb-6 font-display text-xl font-bold text-white">
                            Alat Lainnya di {product.semester || 'Katalog'}
                        </h2>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {related.map((item) => (
                                <ProductCard key={item.id} product={item} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </StoreLayout>
    );
}
