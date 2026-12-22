import { Head, Link, router } from '@inertiajs/react';
import { Filter, X } from 'lucide-react';
import ProductCard from '@/Components/ProductCard';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import StoreLayout from '@/Layouts/StoreLayout';
import { CartItem, Paginated, ProductCardItem, StoreInfo } from '@/types/store';

interface Props {
    store: StoreInfo;
    cartCount: number;
    cartItems: CartItem[];
    products: Paginated<ProductCardItem>;
    brands?: string[];
    filters: {
        cari: string;
        semester: string;
        pengadaan: string;
        prioritas: string;
        merek?: string;
    };
}

const PROCUREMENT_OPTIONS = [
    { value: '', label: 'Semua Pengadaan' },
    { value: 'po_jit', label: 'PO (Just-in-Time)' },
    { value: 'ready_stock', label: 'Ready Stock' },
    { value: 'preloved', label: 'Preloved' },
    { value: 'contingent', label: 'Contingent' },
];

export default function Shop({
    store,
    cartCount,
    cartItems,
    products,
    brands = [],
    filters,
}: Props) {
    const applyFilter = (patch: Partial<typeof filters>) => {
        const next = { ...filters, ...patch };
        router.get('/shop', next, { preserveState: true });
    };

    const resetFilters = () => {
        router.get('/shop');
    };

    return (
        <StoreLayout
            store={store}
            cartCount={cartCount}
            cartItems={cartItems}
            initialSearch={filters.cari}
        >
            <Head title={`Katalog Alat — ${store.nama}`} />

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                            Katalog Alat &amp; Bahan Praktikum
                        </h1>
                        <p className="mt-1 text-sm text-slate-400">
                            Menampilkan {products.total} produk tersedia
                        </p>
                    </div>
                    {(filters.cari || filters.semester || filters.pengadaan || filters.prioritas || filters.merek) && (
                        <Button variant="ghost" size="sm" onClick={resetFilters}>
                            <X className="h-4 w-4" /> Reset Filter
                        </Button>
                    )}
                </div>

                {/* Filter Bar */}
                <Card className="mb-8 p-4">
                    <div className={`grid gap-3 ${brands.length > 0 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                        <select
                            value={filters.semester}
                            onChange={(e) => applyFilter({ semester: e.target.value })}
                            className="rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
                        >
                            <option value="">Semua Semester</option>
                            {[1, 2, 3, 4, 5, 6, 7].map((s) => (
                                <option key={s} value={`SEMESTER ${s}`}>
                                    Semester {s}
                                </option>
                            ))}
                        </select>

                        <select
                            value={filters.pengadaan}
                            onChange={(e) => applyFilter({ pengadaan: e.target.value })}
                            className="rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
                        >
                            {PROCUREMENT_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>

                        {brands.length > 0 && (
                            <select
                                value={filters.merek || ''}
                                onChange={(e) => applyFilter({ merek: e.target.value })}
                                className="rounded-xl border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
                            >
                                <option value="">Semua Merek</option>
                                {brands.map((brand) => (
                                    <option key={brand} value={brand}>
                                        {brand}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                </Card>

                {/* Product Grid */}
                {products.data.length === 0 ? (
                    <Card className="p-12 text-center">
                        <Filter className="mx-auto h-10 w-10 text-slate-600" />
                        <p className="mt-3 text-slate-300">
                            Tidak ada alat yang cocok dengan filter tersebut.
                        </p>
                        <Button variant="outline" size="sm" className="mt-4" onClick={resetFilters}>
                            Tampilkan Semua
                        </Button>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {products.data.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {products.last_page > 1 && (
                    <div className="mt-10 flex flex-wrap justify-center gap-2">
                        {products.links.map((link, idx) =>
                            link.url ? (
                                <Link
                                    key={idx}
                                    href={link.url}
                                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                                        link.active
                                            ? 'border-sky-400 bg-sky-400 text-slate-950'
                                            : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-sky-400/50'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ) : (
                                <span
                                    key={idx}
                                    className="rounded-xl border border-slate-800/60 px-3.5 py-2 text-xs text-slate-600"
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ),
                        )}
                    </div>
                )}
            </div>
        </StoreLayout>
    );
}
