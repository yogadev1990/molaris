import { Head, useForm } from '@inertiajs/react';
import { Image as ImageIcon, Save } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import AdminLayout from '@/Layouts/AdminLayout';
import { StoreInfo } from '@/types/store';

export default function Settings({ settings }: { settings: StoreInfo }) {
    const { data, setData, post, processing, recentlySuccessful, errors } = useForm<{
        _method: string;
        nama: string;
        slogan: string;
        wasap: string;
        email: string;
        alamat: string;
        instagram: string;
        logo: File | null;
        favicon: File | null;
    }>({
        _method: 'patch',
        nama: settings.nama || '',
        slogan: settings.slogan || '',
        wasap: settings.wasap || '',
        email: settings.email || '',
        alamat: settings.alamat || '',
        instagram: settings.instagram || '',
        logo: null,
        favicon: null,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/settings', {
            forceFormData: true,
        });
    };

    return (
        <AdminLayout title="Pengaturan Toko">
            <Head title="Pengaturan Toko — Admin Molaris" />

            <Card className="max-w-2xl p-6">
                <form onSubmit={submit} className="space-y-5">
                    {/* Logo & Favicon Upload */}
                    <div className="grid gap-4 rounded-xl border border-slate-800 bg-[#060913]/70 p-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-xs font-semibold text-slate-300">
                                Logo Utama (PNG)
                            </label>
                            {settings.logo_url && (
                                <div className="mb-2 flex h-14 items-center rounded-lg border border-slate-800 bg-slate-900/80 px-3">
                                    <img
                                        src={settings.logo_url}
                                        alt="Logo saat ini"
                                        className="max-h-10 w-auto object-contain"
                                    />
                                </div>
                            )}
                            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-900/50 px-3 py-2 text-xs text-slate-300 hover:border-sky-400">
                                <ImageIcon className="h-4 w-4 text-sky-400" />
                                <span className="truncate">
                                    {data.logo ? data.logo.name : 'Pilih file PNG logo...'}
                                </span>
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                    className="hidden"
                                    onChange={(e) =>
                                        setData('logo', e.target.files?.[0] ?? null)
                                    }
                                />
                            </label>
                            {errors.logo && (
                                <p className="mt-1 text-xs text-rose-400">{errors.logo}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-xs font-semibold text-slate-300">
                                Favicon (PNG / ICO)
                            </label>
                            {settings.favicon_url && (
                                <div className="mb-2 flex h-14 items-center rounded-lg border border-slate-800 bg-slate-900/80 px-3">
                                    <img
                                        src={settings.favicon_url}
                                        alt="Favicon saat ini"
                                        className="h-8 w-8 object-contain"
                                    />
                                </div>
                            )}
                            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-900/50 px-3 py-2 text-xs text-slate-300 hover:border-sky-400">
                                <ImageIcon className="h-4 w-4 text-sky-400" />
                                <span className="truncate">
                                    {data.favicon ? data.favicon.name : 'Pilih file PNG favicon...'}
                                </span>
                                <input
                                    type="file"
                                    accept="image/png,image/x-icon,image/webp"
                                    className="hidden"
                                    onChange={(e) =>
                                        setData('favicon', e.target.files?.[0] ?? null)
                                    }
                                />
                            </label>
                            {errors.favicon && (
                                <p className="mt-1 text-xs text-rose-400">{errors.favicon}</p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                            Nama Toko
                        </label>
                        <input
                            type="text"
                            required
                            value={data.nama}
                            onChange={(e) => setData('nama', e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                            Slogan
                        </label>
                        <input
                            type="text"
                            required
                            value={data.slogan}
                            onChange={(e) => setData('slogan', e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                No. WhatsApp Admin
                            </label>
                            <input
                                type="text"
                                value={data.wasap}
                                onChange={(e) => setData('wasap', e.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Email Toko
                            </label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Instagram
                            </label>
                            <input
                                type="text"
                                value={data.instagram}
                                onChange={(e) => setData('instagram', e.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Alamat / Lokasi Kampus
                            </label>
                            <input
                                type="text"
                                value={data.alamat}
                                onChange={(e) => setData('alamat', e.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                        <Button type="submit" disabled={processing}>
                            <Save className="h-4 w-4" />
                            {processing ? 'Menyimpan...' : 'Simpan Pengaturan'}
                        </Button>
                        {recentlySuccessful && (
                            <span className="text-xs font-semibold text-emerald-400">
                                Tersimpan!
                            </span>
                        )}
                    </div>
                </form>
            </Card>
        </AdminLayout>
    );
}
