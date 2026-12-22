import { Head, router, usePage } from '@inertiajs/react';
import { Search, Shield, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import AdminLayout from '@/Layouts/AdminLayout';
import { Paginated } from '@/types/store';

interface AdminUserRow {
    id: number;
    name: string;
    email: string;
    no_wa: string;
    role: 'admin' | 'customer' | string;
    created_at: string;
}

interface Props {
    users: Paginated<AdminUserRow>;
    filters: { cari: string; role: string };
    stats: {
        total: number;
        admins: number;
        customers: number;
    };
}

export default function Users({ users, filters, stats }: Props) {
    const [cari, setCari] = useState(filters.cari);
    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const currentUserId = (usePage().props as { auth?: { user?: { id: number } | null } })?.auth?.user?.id;
    const errors = (usePage().props as { errors?: { role?: string } })?.errors;

    const changeRole = (user: AdminUserRow, nextRole: 'admin' | 'customer') => {
        setUpdatingId(user.id);
        router.patch(
            `/admin/users/${user.id}/role`,
            { role: nextRole },
            {
                preserveScroll: true,
                onFinish: () => setUpdatingId(null),
            }
        );
    };

    return (
        <AdminLayout title="Manajemen Pengguna">
            <Head title="Pengguna — Admin Molaris" />

            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <Card className="p-4">
                    <div className="text-xs text-slate-400">Total Akun</div>
                    <div className="mt-1 font-display text-2xl font-bold text-white">
                        {stats.total}
                    </div>
                </Card>
                <Card className="p-4">
                    <div className="text-xs text-slate-400">Admin</div>
                    <div className="mt-1 font-display text-2xl font-bold text-sky-400">
                        {stats.admins}
                    </div>
                </Card>
                <Card className="p-4">
                    <div className="text-xs text-slate-400">Customer / Mahasiswa</div>
                    <div className="mt-1 font-display text-2xl font-bold text-emerald-400">
                        {stats.customers}
                    </div>
                </Card>
            </div>

            {errors?.role && (
                <div className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                    {errors.role}
                </div>
            )}

            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex gap-2">
                    {[
                        { value: '', label: 'Semua' },
                        { value: 'admin', label: 'Admin' },
                        { value: 'customer', label: 'Customer' },
                    ].map((tab) => (
                        <Button
                            key={tab.value}
                            size="sm"
                            variant={filters.role === tab.value ? 'default' : 'secondary'}
                            onClick={() =>
                                router.get('/admin/users', { role: tab.value, cari })
                            }
                        >
                            {tab.label}
                        </Button>
                    ))}
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.get('/admin/users', { role: filters.role, cari });
                    }}
                    className="flex gap-2"
                >
                    <input
                        type="text"
                        value={cari}
                        onChange={(e) => setCari(e.target.value)}
                        placeholder="Cari nama / email / WA..."
                        className="rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                    <Button type="submit" size="sm">
                        <Search className="h-4 w-4" />
                    </Button>
                </form>
            </div>

            <Card className="p-5">
                {users.data.length === 0 ? (
                    <p className="py-12 text-center text-sm text-slate-500">
                        Tidak ada pengguna pada filter ini.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                <tr>
                                    <th className="py-3 pr-4">Pengguna</th>
                                    <th className="py-3 pr-4">No. WhatsApp</th>
                                    <th className="py-3 pr-4">Terdaftar</th>
                                    <th className="py-3 pr-4">Role</th>
                                    <th className="py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/70">
                                {users.data.map((u) => {
                                    const isSelf = u.id === currentUserId;
                                    const isAdmin = u.role === 'admin';
                                    return (
                                        <tr key={u.id}>
                                            <td className="py-3 pr-4">
                                                <div className="font-semibold text-white">
                                                    {u.name}{' '}
                                                    {isSelf && (
                                                        <span className="text-xs text-sky-400">
                                                            (Anda)
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-xs text-slate-400">{u.email}</div>
                                            </td>
                                            <td className="py-3 pr-4 text-slate-300">
                                                {u.no_wa || '-'}
                                            </td>
                                            <td className="py-3 pr-4 text-xs text-slate-500">
                                                {u.created_at}
                                            </td>
                                            <td className="py-3 pr-4">
                                                <Badge variant={isAdmin ? 'default' : 'outline'}>
                                                    {isAdmin ? (
                                                        <ShieldCheck className="h-3 w-3" />
                                                    ) : (
                                                        <UserIcon className="h-3 w-3" />
                                                    )}
                                                    {u.role}
                                                </Badge>
                                            </td>
                                            <td className="py-3 text-right">
                                                {isAdmin ? (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        disabled={isSelf || updatingId === u.id}
                                                        onClick={() => changeRole(u, 'customer')}
                                                    >
                                                        Jadikan Customer
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        size="sm"
                                                        variant="secondary"
                                                        disabled={updatingId === u.id}
                                                        onClick={() => changeRole(u, 'admin')}
                                                    >
                                                        <Shield className="h-3.5 w-3.5 text-sky-400" />
                                                        Angkat Admin
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </AdminLayout>
    );
}
