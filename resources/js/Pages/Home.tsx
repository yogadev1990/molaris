import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Clock, GraduationCap, Layers, Repeat, Sparkles, Stethoscope, Tag, Truck, Users } from 'lucide-react';
import ProductCard from '@/Components/ProductCard';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import StoreLayout from '@/Layouts/StoreLayout';
import { CartItem, normalizeWhatsappNumber, ProductCardItem, StoreInfo } from '@/types/store';

interface Props {
    store: StoreInfo;
    cartCount: number;
    cartItems: CartItem[];
    featured: ProductCardItem[];
    totalProducts: number;
    semesters: string[];
    brands?: string[];
}

const CLINIC_DEPARTMENTS = [
    { label: 'Konservasi', query: 'Konservasi' },
    { label: 'Periodonsia', query: 'Perio' },
    { label: 'Bedah Mulut', query: 'Bedah' },
    { label: 'Prostodonsia', query: 'Prosto' },
    { label: 'Ortodonsia', query: 'Orto' },
    { label: 'BHP & Consumable', query: 'BHP' },
];

export default function Home({
    store,
    cartCount,
    cartItems,
    featured,
    totalProducts,
    semesters,
    brands = [],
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
                            {store.hero_badge || `${store.nama} • Dental Supply & Skill Lab`}
                        </Badge>
                        <h1 className="font-display text-3xl font-bold leading-tight text-white sm:text-5xl">
                            {store.hero_title || 'Penyedia Alat Praktikum Kedokteran Gigi'}
                        </h1>
                        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-400">
                            {store.hero_subtitle ||
                                'Terbaik di Palembang. Semua kebutuhan alat & bahan praktikum mahasiswa kedokteran gigi tersusun rapi dalam satu tempat. Bebas pusing, liburan aman!'}
                        </p>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <Link href="/paket-semester">
                                <Button size="lg">
                                    <Sparkles className="h-4 w-4" />
                                    Pilih Paket Semester
                                </Button>
                            </Link>
                            <Link href="/shop">
                                <Button size="lg" variant="outline">
                                    Jelajahi Katalog
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <Card className="p-6">
                            <div className="mb-4 flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
                                    Stok Toko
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

            {/* Jalur Masuk: Preklinik vs Klinik & Praktisi */}
            <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
                <div className="grid gap-5 lg:grid-cols-2">
                    {/* Jalur Preklinik */}
                    <Card className="p-6">
                        <div className="mb-3 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                                <div className="rounded-xl bg-sky-400/15 p-2 text-sky-400">
                                    <GraduationCap className="h-5 w-5" />
                                </div>
                                <div>
                                    <h2 className="font-display text-lg font-bold text-white">
                                        Jalur Preklinik (Semester 1–7)
                                    </h2>
                                    <p className="text-xs text-slate-400">
                                        Cari alat wajib praktikum per semester atau ambil 1 paket sekaligus.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                            {(semesters.length > 0
                                ? semesters
                                : ['SEMESTER 1', 'SEMESTER 2', 'SEMESTER 3', 'SEMESTER 4', 'SEMESTER 5', 'SEMESTER 6', 'SEMESTER 7']
                            ).map((sem) => (
                                <Link
                                    key={sem}
                                    href={`/shop?semester=${encodeURIComponent(sem)}`}
                                    className="rounded-xl border border-slate-700/80 bg-[#060913] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-400 hover:text-white"
                                >
                                    {sem}
                                </Link>
                            ))}
                        </div>
                        <div className="mt-4 border-t border-slate-800/80 pt-4">
                            <Link href="/paket-semester">
                                <Button size="sm" className="w-full sm:w-auto">
                                    <Sparkles className="h-3.5 w-3.5" />
                                    Buka Paket Wajib Semester 1–7
                                </Button>
                            </Link>
                        </div>
                    </Card>

                    {/* Jalur Klinik / Koas & Praktisi */}
                    <Card className="p-6">
                        <div className="mb-3 flex items-center gap-2.5">
                            <div className="rounded-xl bg-emerald-400/15 p-2 text-emerald-400">
                                <Stethoscope className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="font-display text-lg font-bold text-white">
                                    Jalur Klinik, Koas &amp; Praktisi
                                </h2>
                                <p className="text-xs text-slate-400">
                                    Cari instrumen &amp; bahan habis pakai berdasarkan stase / departemen.
                                </p>
                            </div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                            {CLINIC_DEPARTMENTS.map((dept) => (
                                <Link
                                    key={dept.label}
                                    href={`/shop?cari=${encodeURIComponent(dept.query)}`}
                                    className="rounded-xl border border-slate-700/80 bg-[#060913] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-400 hover:text-white"
                                >
                                    {dept.label}
                                </Link>
                            ))}
                        </div>
                        <div className="mt-4 border-t border-slate-800/80 pt-4">
                            <Link href="/shop">
                                <Button size="sm" variant="outline" className="w-full sm:w-auto">
                                    Jelajahi Semua Instrumen &amp; BHP
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Button>
                            </Link>
                        </div>
                    </Card>
                </div>
            </section>

            {/* Strip Belanja per Merek (hanya tampil jika >= 5 merek asli terisi) */}
            {brands.length >= 5 && (
                <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
                    <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm font-bold text-white">
                            <Tag className="h-4 w-4 text-sky-400" />
                            Belanja per Merek
                        </div>
                        <Link href="/shop" className="text-xs text-sky-400 hover:underline">
                            Semua Merek
                        </Link>
                    </div>
                    <div className="flex gap-2.5 overflow-x-auto pb-2">
                        {brands.map((brand) => (
                            <Link
                                key={brand}
                                href={`/shop?merek=${encodeURIComponent(brand)}`}
                                className="shrink-0 rounded-full border border-slate-700/80 bg-[#0b1120] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-400 hover:bg-sky-500/15 hover:text-white"
                            >
                                {brand}
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* 3 Kartu Promo Statis (Ringan & Cepat Dimuat) */}
            <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
                <div className="grid gap-4 md:grid-cols-3">
                    <a
                        href={
                            normalizeWhatsappNumber(store.wasap)
                                ? `https://wa.me/${normalizeWhatsappNumber(store.wasap)}?text=${encodeURIComponent(`Halo ${store.nama}, saya ingin koordinasi PO Kolektif Angkatan / Komting.`)}`
                                : '/paket-semester'
                        }
                        target={normalizeWhatsappNumber(store.wasap) ? '_blank' : undefined}
                        rel="noreferrer"
                        className="group block"
                    >
                        <Card className="h-full border-sky-500/30 bg-sky-500/5 p-5 transition hover:-translate-y-0.5 hover:border-sky-400/60">
                            <div className="mb-2.5 inline-flex rounded-xl bg-sky-400/15 p-2 text-sky-400">
                                <Users className="h-5 w-5" />
                            </div>
                            <h3 className="font-display text-base font-bold text-white group-hover:text-sky-300">
                                PO Kolektif Angkatan
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                Koordinasi 1 batch untuk 1 kelas/komting? Hubungi admin untuk rekap &amp; harga kolektif.
                            </p>
                        </Card>
                    </a>

                    <Link href="/shop?pengadaan=preloved" className="group block">
                        <Card className="h-full border-indigo-500/30 bg-indigo-500/5 p-5 transition hover:-translate-y-0.5 hover:border-indigo-400/60">
                            <div className="mb-2.5 inline-flex rounded-xl bg-indigo-400/15 p-2 text-indigo-400">
                                <Repeat className="h-5 w-5" />
                            </div>
                            <h3 className="font-display text-base font-bold text-white group-hover:text-indigo-300">
                                Titip Jual Preloved FKG
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                Alat praktikum bekas masih layak pakai? Titip jual atau cari unit preloved hemat.
                            </p>
                        </Card>
                    </Link>

                    <Link href="/cara-po" className="group block">
                        <Card className="h-full border-emerald-500/30 bg-emerald-500/5 p-5 transition hover:-translate-y-0.5 hover:border-emerald-400/60">
                            <div className="mb-2.5 inline-flex rounded-xl bg-emerald-400/15 p-2 text-emerald-400">
                                <Truck className="h-5 w-5" />
                            </div>
                            <h3 className="font-display text-base font-bold text-white group-hover:text-emerald-300">
                                Gratis Antar Kampus KG
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                Janjian serah terima di kampus Indralaya atau ambil di kos tanpa ongkos kirim.
                            </p>
                        </Card>
                    </Link>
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
