import React, { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Search,
    ShoppingBag,
    Trash2,
    X,
    Rocket,
    Clock,
    Compass,
    User,
    LogOut,
    LogIn,
    CheckCircle2,
    HelpCircle,
    MessageCircle,
    Menu,
} from 'lucide-react';
import BrandLogo from '@/Components/BrandLogo';
import { Button } from '@/Components/ui/button';
import { CartItem, formatRupiah, normalizeWhatsappNumber, StoreInfo } from '@/types/store';

interface Props {
    store: StoreInfo;
    cartCount: number;
    cartItems: CartItem[];
    initialSearch?: string;
    children: React.ReactNode;
}

export default function StoreLayout({
    store,
    cartCount,
    cartItems,
    initialSearch = '',
    children,
}: Props) {
    const [search, setSearch] = useState(initialSearch);
    const [searchOpen, setSearchOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const [toastProduct, setToastProduct] = useState<string | null>(null);
    const pageProps = usePage().props as {
        auth?: { user?: { id: number; name: string } | null };
        hasReadyStock?: boolean;
        flash?: { cart_added?: string | null };
    };
    const authUser = pageProps?.auth?.user;
    const hasReadyStock = Boolean(pageProps?.hasReadyStock);
    const cartAddedFlash = pageProps?.flash?.cart_added;

    useEffect(() => {
        if (!cartAddedFlash) return;
        setToastProduct(cartAddedFlash);
        const timer = setTimeout(() => setToastProduct(null), 3500);
        return () => clearTimeout(timer);
    }, [cartAddedFlash, cartCount]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setSearchOpen(false);
        router.get('/shop', { cari: search });
    };

    const cartTotal = cartItems.reduce((sum, item) => sum + item.harga * item.qty, 0);

    const whatsappCheckoutUrl = () => {
        const lines = cartItems.map(
            (i) =>
                `- ${i.nama} [${i.kode_sku}] x${i.qty}${i.preorder ? ' (PO)' : ''} = ${formatRupiah(i.harga * i.qty)}`,
        );
        const text = encodeURIComponent(
            `Halo ${store.nama}, saya ingin memesan:\n${lines.join('\n')}\nEstimasi Total: ${formatRupiah(cartTotal)}`,
        );
        const phone = normalizeWhatsappNumber(store.wasap);
        return phone ? `https://wa.me/${phone}?text=${text}` : '#';
    };

    return (
        <div className="flex min-h-screen flex-col">
            {/* Slim Announcement Bar */}
            {store.announcement_bar && store.announcement_bar.trim() !== '' && (
                <div className="border-b border-sky-500/20 bg-gradient-to-r from-sky-500/15 via-indigo-500/15 to-sky-500/15 px-4 py-1.5 text-center text-xs font-medium text-sky-200">
                    {store.announcement_bar}
                </div>
            )}

            {/* Sticky Glassmorphic Header */}
            <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060913]/85 backdrop-blur-xl">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
                    <Link href="/" className="flex items-center gap-3 shrink-0">
                        <BrandLogo heightClass="h-10" />
                    </Link>

                    <div className="flex items-center gap-1.5 sm:gap-2">
                        <Link
                            href="/shop"
                            className="hidden items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800/70 hover:text-white sm:inline-flex"
                        >
                            <Rocket className="h-4 w-4 text-sky-400" />
                            Katalog
                        </Link>
                        <Link
                            href="/paket-semester"
                            className="hidden items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium text-sky-300 hover:bg-sky-500/15 hover:text-white sm:inline-flex"
                        >
                            Paket Semester
                        </Link>
                        <Link
                            href="/cara-po"
                            className="hidden items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800/70 hover:text-white lg:inline-flex"
                        >
                            <HelpCircle className="h-4 w-4 text-sky-400" />
                            Cara PO &amp; FAQ
                        </Link>
                        <Link
                            href="/track"
                            className="hidden items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800/70 hover:text-white md:inline-flex"
                        >
                            Lacak Pesanan
                        </Link>
                        <Button
                            variant="outline"
                            size="sm"
                            type="button"
                            onClick={() => {
                                setMobileMenuOpen(false);
                                setSearchOpen((prev) => !prev);
                            }}
                            title="Cari Alat"
                            className="rounded-full px-2.5"
                        >
                            {searchOpen ? (
                                <X className="h-4 w-4 text-slate-300" />
                            ) : (
                                <Search className="h-4 w-4 text-sky-400" />
                            )}
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            type="button"
                            onClick={() => {
                                setSearchOpen(false);
                                setMobileMenuOpen((prev) => !prev);
                            }}
                            title="Menu"
                            className="rounded-full px-2.5 md:hidden"
                        >
                            {mobileMenuOpen ? (
                                <X className="h-4 w-4 text-slate-300" />
                            ) : (
                                <Menu className="h-4 w-4 text-slate-200" />
                            )}
                        </Button>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setCartOpen(true)}
                            className="relative rounded-full px-3.5"
                        >
                            <ShoppingBag className="h-4 w-4 text-sky-400" />
                            <span className="hidden sm:inline">Keranjang</span>
                            <span className="ml-0.5 rounded-full bg-sky-400 px-1.5 py-0.2 text-[11px] font-bold text-slate-950">
                                {cartCount}
                            </span>
                        </Button>
                        {authUser ? (
                            <div className="flex items-center gap-1.5">
                                <Link
                                    href="/orders"
                                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-sky-400/50 hover:text-white"
                                >
                                    <User className="h-3.5 w-3.5 text-sky-400" />
                                    <span className="hidden sm:inline">Pesanan</span>
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => router.post('/logout')}
                                    title="Logout"
                                    className="rounded-full border border-slate-700/80 bg-slate-900/80 p-2 text-slate-400 hover:border-rose-400/50 hover:text-rose-400"
                                >
                                    <LogOut className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        ) : (
                            <Link href="/login">
                                <Button variant="outline" size="sm" className="rounded-full">
                                    <LogIn className="h-3.5 w-3.5 text-sky-400" />
                                    <span className="hidden sm:inline">Masuk</span>
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Expandable Search Bar */}
                {searchOpen && (
                    <div className="border-t border-slate-800/70 bg-[#060913]/95 px-4 py-3 sm:px-6">
                        <form onSubmit={handleSearch} className="mx-auto flex max-w-3xl items-center gap-2">
                            <div className="flex w-full items-center rounded-full border border-slate-700/80 bg-slate-900/90 p-1 shadow-inner focus-within:border-sky-400/70">
                                <input
                                    type="text"
                                    autoFocus
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari alat praktikum, kode SKU, atau semester..."
                                    className="w-full border-0 bg-transparent px-4 py-1.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-0"
                                />
                                <Button type="submit" size="sm" className="rounded-full px-4">
                                    <Search className="h-4 w-4" />
                                    <span className="ml-1.5 hidden sm:inline">Cari</span>
                                </Button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Mobile Navigation Drawer */}
                {mobileMenuOpen && (
                    <nav className="border-t border-slate-800/70 bg-[#060913]/95 px-4 py-3 md:hidden">
                        <div className="grid gap-1.5 text-sm">
                            <Link
                                href="/shop"
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-xl px-3 py-2 font-medium text-slate-200 hover:bg-slate-800/70"
                            >
                                Katalog Alat
                            </Link>
                            <Link
                                href="/paket-semester"
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-xl bg-sky-500/10 px-3 py-2 font-semibold text-sky-300 hover:bg-sky-500/20"
                            >
                                Paket Wajib Semester 1–7
                            </Link>
                            <Link
                                href="/cara-po"
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-xl px-3 py-2 font-medium text-slate-200 hover:bg-slate-800/70"
                            >
                                Cara PO &amp; FAQ
                            </Link>
                            <Link
                                href="/track"
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-xl px-3 py-2 font-medium text-slate-200 hover:bg-slate-800/70"
                            >
                                Lacak Pesanan
                            </Link>
                            {authUser && (
                                <Link
                                    href="/orders"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-xl px-3 py-2 font-medium text-slate-200 hover:bg-slate-800/70"
                                >
                                    Pesanan Saya
                                </Link>
                            )}
                        </div>
                    </nav>
                )}
            </header>

            <main className="flex-1">{children}</main>

            {/* Footer */}
            <footer className="border-t border-slate-800/80 bg-[#04060e] py-10 text-sm text-slate-400">
                <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-3 sm:px-6">
                    <div>
                        <div className="flex items-center gap-2 font-display text-base font-bold text-white">
                            <Compass className="h-4 w-4 text-sky-400" />
                            {store.nama}
                        </div>
                        <p className="mt-2 leading-relaxed text-slate-400">
                            {store.slogan}
                        </p>
                    </div>
                    <div>
                        <div className="font-semibold text-white">Navigasi Cepat</div>
                        <ul className="mt-2 space-y-1.5">
                            <li>
                                <Link href="/shop" className="hover:text-sky-400">
                                    Semua Alat Praktikum
                                </Link>
                            </li>
                            <li>
                                <Link href="/paket-semester" className="hover:text-sky-400">
                                    Paket Wajib Semester 1–7
                                </Link>
                            </li>
                            <li>
                                <Link href="/preorder" className="hover:text-sky-400">
                                    Pre-Order (Just-in-Time)
                                </Link>
                            </li>
                            <li>
                                <Link href="/cara-po" className="hover:text-sky-400">
                                    Cara PO &amp; FAQ
                                </Link>
                            </li>
                            {hasReadyStock && (
                                <li>
                                    <Link href="/shop?pengadaan=ready_stock" className="hover:text-sky-400">
                                        Ready Stock
                                    </Link>
                                </li>
                            )}
                        </ul>
                    </div>
                    <div>
                        <div className="font-semibold text-white">Kontak</div>
                        <ul className="mt-2 space-y-1.5">
                            {store.wasap && <li>WhatsApp: {store.wasap}</li>}
                            {store.email && <li>Email: {store.email}</li>}
                            {store.alamat && <li>{store.alamat}</li>}
                        </ul>
                    </div>
                </div>
                <div className="mx-auto mt-8 max-w-7xl border-t border-slate-800/60 px-4 pt-6 text-center text-xs text-slate-500">
                    &copy; {new Date().getFullYear()} {store.nama}. Built with Love.
                </div>
            </footer>

            {/* Slide-over Cart Drawer */}
            {cartOpen && (
                <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
                    <div className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-[#0b1120] p-6 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                            <h2 className="font-display text-lg font-bold text-white">
                                Keranjang ({cartCount})
                            </h2>
                            <button
                                onClick={() => setCartOpen(false)}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex-1 space-y-3 overflow-y-auto py-4">
                            {cartItems.length === 0 ? (
                                <p className="py-12 text-center text-slate-500">
                                    Keranjang masih kosong.
                                </p>
                            ) : (
                                cartItems.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3"
                                    >
                                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-800">
                                            {item.image_url && (
                                                <img
                                                    src={item.image_url}
                                                    alt={item.nama}
                                                    className="h-full w-full object-cover"
                                                />
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="truncate text-sm font-semibold text-white">
                                                {item.nama}
                                            </div>
                                            <div className="text-xs text-slate-400">
                                                {item.kode_sku} &bull; {item.qty} pcs
                                            </div>
                                            <div className="text-sm font-bold text-sky-400">
                                                {formatRupiah(item.harga * item.qty)}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => router.delete(`/cart/${item.id}`)}
                                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        {cartItems.length > 0 && (
                            <div className="space-y-2.5 border-t border-slate-800 pt-4">
                                <div className="mb-2 flex items-center justify-between text-base font-bold text-white">
                                    <span>Total</span>
                                    <span className="text-sky-400">{formatRupiah(cartTotal)}</span>
                                </div>
                                <Link
                                    href="/checkout"
                                    onClick={() => setCartOpen(false)}
                                    className="block w-full"
                                >
                                    <Button className="w-full" size="lg">
                                        {authUser ? 'Lanjut ke Checkout' : 'Checkout Langsung (Tanpa Login)'}
                                    </Button>
                                </Link>
                                <a
                                    href={whatsappCheckoutUrl()}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block w-full"
                                >
                                    <Button variant="outline" className="w-full border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10" size="sm">
                                        <MessageCircle className="h-4 w-4" />
                                        Pesan Cepat via WhatsApp
                                    </Button>
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Toast Notification */}
            {toastProduct && (
                <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-[#0b1120]/95 px-4 py-3 text-sm shadow-2xl shadow-emerald-500/10 backdrop-blur-xl">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                    <div>
                        <div className="font-semibold text-white">Ditambahkan ke keranjang</div>
                        <div className="max-w-[220px] truncate text-xs text-slate-400">
                            {toastProduct}
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setToastProduct(null);
                            setCartOpen(true);
                        }}
                        className="ml-2 rounded-lg bg-sky-500/20 px-2.5 py-1 text-xs font-semibold text-sky-300 hover:bg-sky-500/30"
                    >
                        Lihat
                    </button>
                </div>
            )}
        </div>
    );
}
