import React from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Package,
    ShoppingBag,
    ClipboardList,
    History,
    Settings,
    Globe,
    Users,
    ExternalLink,
    LogOut,
} from 'lucide-react';
import BrandLogo from '@/Components/BrandLogo';

interface Props {
    title: string;
    children: React.ReactNode;
}

const NAV_ITEMS = [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/orders', label: 'Pesanan', icon: ShoppingBag },
    { href: '/admin/recap', label: 'Rekap & Batch PO', icon: ClipboardList },
    { href: '/admin/batches', label: 'Riwayat Batch PO', icon: History },
    { href: '/admin/products', label: 'Produk & Stok', icon: Package },
    { href: '/admin/users', label: 'Pengguna', icon: Users },
    { href: '/admin/seo', label: 'Meta & SEO', icon: Globe },
    { href: '/admin/settings', label: 'Pengaturan', icon: Settings },
];

export default function AdminLayout({ title, children }: Props) {
    const currentUrl = usePage().url;

    return (
        <div className="flex min-h-screen bg-[#060913] text-slate-100">
            {/* Sidebar */}
            <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800/80 bg-[#080d1a] p-5 md:flex print:hidden">
                <Link href="/admin" className="mb-8 flex items-center gap-2.5">
                    <BrandLogo heightClass="h-9" subtitle="Admin" />
                </Link>

                <nav className="flex-1 space-y-1.5">
                    {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const active =
                            item.href === '/admin'
                                ? currentUrl === '/admin'
                                : currentUrl.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                                    active
                                        ? 'bg-sky-400/15 text-sky-300 border border-sky-400/30'
                                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                                }`}
                            >
                                <Icon className="h-4 w-4" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="space-y-2 border-t border-slate-800/80 pt-4">
                    <Link
                        href="/"
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800/60 hover:text-white"
                    >
                        <ExternalLink className="h-3.5 w-3.5 text-sky-400" />
                        Lihat Storefront
                    </Link>
                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex items-center justify-between border-b border-slate-800/80 bg-[#080d1a]/80 px-6 py-4 backdrop-blur-md print:hidden">
                    <h1 className="font-display text-lg font-bold text-white sm:text-xl">
                        {title}
                    </h1>
                    <div className="flex items-center gap-3 md:hidden">
                        {NAV_ITEMS.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="rounded-lg bg-slate-800/70 px-2.5 py-1.5 text-xs text-slate-200"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>
                </header>

                <main className="flex-1 p-5 sm:p-8">{children}</main>
            </div>
        </div>
    );
}
