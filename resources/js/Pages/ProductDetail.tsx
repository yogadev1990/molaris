import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Clock, Package, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import ProductCard from '@/Components/ProductCard';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import StoreLayout from '@/Layouts/StoreLayout';
import { CartItem, formatRupiah, ProductCardItem, StoreInfo } from '@/types/store';

interface Props {
    store: StoreInfo;
    cartCount: number;
    cartItems: CartItem[];
    product: ProductCardItem;
    related: ProductCardItem[];
}

export default function ProductDetail({
    store,
    cartCount,
    cartItems,
    product,
    related,
}: Props) {
    const [qty, setQty] = useState(1);

    const addToCart = () => {
        router.post('/cart/add', { product_id: product.id, qty }, { preserveScroll: true });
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

                            {/* Metadata Grid */}
                            <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-[#060913]/75 p-4 text-sm">
                                <div>
                                    <span className="text-slate-500">SKU:</span>{' '}
                                    <span className="font-semibold text-white">{product.kode_sku}</span>
                                </div>
                                <div>
                                    <span className="text-slate-500">Prioritas:</span>{' '}
                                    <span className="font-semibold text-white">
                                        {product.prioritas_kebutuhan}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-500">Status Stok:</span>{' '}
                                    <span className="font-semibold text-white">{product.status_stok}</span>
                                </div>
                                <div>
                                    <span className="text-slate-500">Stok Ready:</span>{' '}
                                    <span className="font-semibold text-white">{product.stok}</span>
                                </div>
                                {product.estimasi_lead_time_hari > 0 && (
                                    <div className="col-span-2 flex items-center gap-1.5 text-amber-300">
                                        <Clock className="h-4 w-4" />
                                        Estimasi Lead Time PO: {product.estimasi_lead_time_hari} hari
                                    </div>
                                )}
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
                                <Button size="lg" className="flex-1" onClick={addToCart}>
                                    <ShoppingCart className="h-4 w-4" />
                                    {product.preorder ? 'Pre-Order Sekarang' : 'Tambah ke Keranjang'}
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
