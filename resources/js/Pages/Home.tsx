import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Clock, Layers, Sparkles } from 'lucide-react';
import ProductCard from '@/Components/ProductCard';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import StoreLayout from '@/Layouts/StoreLayout';
import { CartItem, ProductCardItem, StoreInfo } from '@/types/store';

interface Props {
    store: StoreInfo;
    cartCount: number;
    cartItems: CartItem[];
    featured: ProductCardItem[];
    totalProducts: number;
    semesters: string[];
}

export default function Home({
    store,
    cartCount,
    cartItems,
    featured,
    totalProducts,
    semesters,
}: Props) {
    return (
        <StoreLayout store={store} cartCount={cartCount} cartItems={cartItems}>
            <Head title={`${store.nama} — ${store.slogan}`} />

            {/* Space Hero */}
            <section className="border-b border-slate-800/80 bg-[radial-gradient(circle_at_75%_25%,rgba(56,189,248,0.14),transparent_55%)] py-14 sm:py-20">
                <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                        <Badge className="mb-4 px-3 py-1 text-xs uppercase tracking-wider">
                            <Sparkles className="h-3.5 w-3.5" />
                            {store.nama} &bull; Dental Supply &amp; Skill Lab
                        </Badge>
                        <h1 className="font-display text-3xl font-bold leading-tight text-white sm:text-5xl">
                            Navigasi Presisi{' '}
                            <span className="bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
                                Alat Praktikum
                            </span>{' '}
                            Kedokteran Gigi
                        </h1>
                        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-400">
                            Dari Pre-Order Just-in-Time hingga Ready Stock per semester &mdash;
                            semua kebutuhan alat &amp; bahan praktikum mahasiswa kedokteran gigi
                            tersusun rapi dalam satu orbit.
                        </p>

                        <div className="mt-6 flex flex-wrap gap-2.5">
                            <Link href="/shop">
                                <Button size="sm">Semua Alat</Button>
                            </Link>
                            {semesters.map((sem) => (
                                <Link
                                    key={sem}
                                    href={`/shop?semester=${encodeURIComponent(sem)}`}
                                    className="inline-flex items-center rounded-xl border border-slate-700/80 bg-slate-900/80 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-400 hover:bg-sky-400/15 hover:text-white"
                                >
                                    {sem}
                                </Link>
                            ))}
                            <Link
                                href="/preorder"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-400/10 px-3.5 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-400/20"
                            >
                                <Clock className="h-3.5 w-3.5" />
                                Pre-Order
                            </Link>
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <Card className="p-6">
                            <div className="mb-4 flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
                                    Status Orbit Katalog
                                </span>
                                <Badge variant="success">Aktif</Badge>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-xl border border-slate-800 bg-[#060913]/80 p-3.5">
                                    <div className="text-xs text-slate-400">Total Katalog</div>
                                    <div className="mt-1 font-display text-2xl font-bold text-white">
                                        {totalProducts}+ Item
                                    </div>
                                </div>
                                <div className="rounded-xl border border-slate-800 bg-[#060913]/80 p-3.5">
                                    <div className="text-xs text-slate-400">Cakupan Kurikulum</div>
                                    <div className="mt-1 font-display text-2xl font-bold text-white">
                                        {semesters.length || 7} Semester
                                    </div>
                                </div>
                                <div className="col-span-2 rounded-xl border border-slate-800 bg-[#060913]/80 p-3.5">
                                    <div className="mb-2 flex items-center gap-1.5 text-xs text-slate-400">
                                        <Layers className="h-3.5 w-3.5 text-sky-400" />
                                        Model Pengadaan
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        <Badge variant="warning">PO (Just-in-Time)</Badge>
                                        <Badge variant="success">Ready Stock</Badge>
                                        <Badge variant="default">Preloved</Badge>
                                        <Badge variant="indigo">Contingent</Badge>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </section>

            {/* Featured Catalog */}
            <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
                <div className="mb-8 flex items-end justify-between gap-4">
                    <div>
                        <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                            Katalog Alat &amp; Bahan Terbaru
                        </h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Pilih berdasarkan semester, sistem pengadaan, atau cari langsung kode SKU.
                        </p>
                    </div>
                    <Link href="/shop">
                        <Button variant="outline" size="sm">
                            Lihat Semua <ArrowRight className="h-4 w-4" />
                        </Button>
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {featured.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </section>
        </StoreLayout>
    );
}
