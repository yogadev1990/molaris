import { Link, router } from '@inertiajs/react';
import { Clock, Package, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import { formatPriorityLabel, formatRupiah, ProductCardItem } from '@/types/store';

function procurementBadgeVariant(code: string) {
    switch (code) {
        case 'po_jit':
            return 'warning';
        case 'preloved':
            return 'default';
        case 'ready_stock':
            return 'success';
        case 'contingent':
            return 'indigo';
        default:
            return 'outline';
    }
}

export default function ProductCard({ product }: { product: ProductCardItem }) {
    const [adding, setAdding] = useState(false);

    const addToCart = () => {
        setAdding(true);
        router.post(
            '/cart/add',
            { product_id: product.id, qty: 1 },
            {
                preserveScroll: true,
                onFinish: () => setAdding(false),
            },
        );
    };

    return (
        <Card className="group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-sky-400/50 hover:shadow-sky-500/15">
            <Link
                href={`/produk/${product.slug}`}
                className="relative block aspect-[4/3] w-full overflow-hidden border-b border-slate-800/80 bg-slate-950"
            >
                {product.image_url ? (
                    <img
                        src={product.image_url}
                        alt={product.nama}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-600">
                        <Package className="h-10 w-10" />
                    </div>
                )}

                {product.preorder && (
                    <div className="absolute left-3 top-3">
                        <Badge variant="warning">
                            <Clock className="h-3 w-3" /> Pre-Order
                        </Badge>
                    </div>
                )}
            </Link>

            <div className="flex flex-1 flex-col p-4">
                <div className="mb-2 flex flex-wrap gap-1.5">
                    {product.semester && <Badge variant="default">{product.semester}</Badge>}
                    <Badge variant={procurementBadgeVariant(product.sistem_pengadaan)}>
                        {product.sistem_pengadaan_label}
                    </Badge>
                </div>

                <Link
                    href={`/produk/${product.slug}`}
                    className="line-clamp-2 text-sm font-semibold leading-snug text-white transition-colors hover:text-sky-400"
                >
                    {product.nama}
                </Link>

                <div className="mt-1 text-xs text-slate-500">
                    SKU: {product.kode_sku} &bull; {formatPriorityLabel(product.prioritas_kebutuhan)}
                </div>

                <div className="mt-auto pt-3">
                    <div className="text-base font-bold text-sky-400">
                        {formatRupiah(product.harga)}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800/70 pt-3">
                        <span className="text-xs text-slate-400">
                            {product.stok <= 0 && product.preorder
                                ? 'Pre-Order'
                                : `Stok: ${product.stok}`}
                        </span>
                        <Button size="sm" variant="secondary" disabled={adding} onClick={addToCart}>
                            <ShoppingCart className="h-3.5 w-3.5 text-sky-400" />
                            {adding ? 'Menambahkan...' : '+ Keranjang'}
                        </Button>
                    </div>
                </div>
            </div>
        </Card>
    );
}
