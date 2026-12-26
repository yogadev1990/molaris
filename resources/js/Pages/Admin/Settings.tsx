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
        hero_badge: string;
        hero_title: string;
        hero_subtitle: string;
        announcement_bar: string;
        po_min_hari: number;
        po_max_hari: number;
        po_note: string;
        ready_stock_note: string;
        return_policy: string;
        wm_enabled: boolean;
        wm_text: string;
        wm_position: string;
        wm_opacity: number;
        wm_frame_enabled: boolean;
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
        hero_badge: settings.hero_badge || '',
        hero_title: settings.hero_title || '',
        hero_subtitle: settings.hero_subtitle || '',
        announcement_bar: settings.announcement_bar || '',
        po_min_hari: settings.po_min_hari ?? 7,
        po_max_hari: settings.po_max_hari ?? 14,
        po_note: settings.po_note || '',
        ready_stock_note: settings.ready_stock_note || '',
        return_policy: settings.return_policy || '',
        wm_enabled: settings.wm_enabled ?? true,
        wm_text: settings.wm_text || 'molaris.my.id • Dental Supply',
        wm_position: settings.wm_position || 'bottom-right',
        wm_opacity: settings.wm_opacity ?? 0.35,
        wm_frame_enabled: settings.wm_frame_enabled ?? true,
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

                    {/* Konten Hero Beranda */}
                    <div className="space-y-4 border-t border-slate-800 pt-5">
                        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-sky-400">
                            Konten Hero &amp; Announcement Bar
                        </h3>
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Announcement Bar (Paling Atas — kosongkan untuk sembunyikan)
                            </label>
                            <input
                                type="text"
                                value={data.announcement_bar}
                                onChange={(e) => setData('announcement_bar', e.target.value)}
                                placeholder="Batch PO Minggu Ini Tutup Jumat 20.00 WIB • Gratis Antar ke Kampus KG Indralaya"
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Badge Hero
                            </label>
                            <input
                                type="text"
                                value={data.hero_badge}
                                onChange={(e) => setData('hero_badge', e.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Judul Utama Beranda (H1)
                            </label>
                            <input
                                type="text"
                                value={data.hero_title}
                                onChange={(e) => setData('hero_title', e.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Subjudul / Deskripsi Hero
                            </label>
                            <textarea
                                rows={2}
                                value={data.hero_subtitle}
                                onChange={(e) => setData('hero_subtitle', e.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Pengaturan Pre-Order & Kebijakan */}
                    <div className="space-y-4 border-t border-slate-800 pt-5">
                        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-amber-400">
                            Pre-Order, Pengiriman &amp; Kebijakan Retur
                        </h3>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                    Estimasi PO Minimum (Hari)
                                </label>
                                <input
                                    type="number"
                                    min={1}
                                    value={data.po_min_hari}
                                    onChange={(e) => setData('po_min_hari', Number(e.target.value))}
                                    className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                    Estimasi PO Maksimum (Hari)
                                </label>
                                <input
                                    type="number"
                                    min={1}
                                    value={data.po_max_hari}
                                    onChange={(e) => setData('po_max_hari', Number(e.target.value))}
                                    className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Catatan Alur Batch PO (tampil di Detail Produk)
                            </label>
                            <textarea
                                rows={2}
                                value={data.po_note}
                                onChange={(e) => setData('po_note', e.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Catatan Pengiriman Ready Stock
                            </label>
                            <input
                                type="text"
                                value={data.ready_stock_note}
                                onChange={(e) => setData('ready_stock_note', e.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Kebijakan Pembatalan &amp; Retur (tampil di Halaman FAQ)
                            </label>
                            <textarea
                                rows={3}
                                value={data.return_policy}
                                onChange={(e) => setData('return_policy', e.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Template Watermark Foto Produk */}
                    <div className="space-y-4 border-t border-slate-800 pt-5">
                        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-indigo-400">
                            Template Watermark Foto Produk (Canvas)
                        </h3>
                        <div className="flex flex-wrap gap-5">
                            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-200">
                                <input
                                    type="checkbox"
                                    checked={data.wm_enabled}
                                    onChange={(e) => setData('wm_enabled', e.target.checked)}
                                    className="rounded border-slate-600 bg-[#060913]"
                                />
                                Aktifkan Watermark Toko
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-200">
                                <input
                                    type="checkbox"
                                    checked={data.wm_frame_enabled}
                                    onChange={(e) => setData('wm_frame_enabled', e.target.checked)}
                                    className="rounded border-slate-600 bg-[#060913]"
                                />
                                Aktifkan Bingkai &amp; Bar Footer Toko
                            </label>
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Teks Watermark
                            </label>
                            <input
                                type="text"
                                value={data.wm_text}
                                onChange={(e) => setData('wm_text', e.target.value)}
                                placeholder="molaris.my.id • Dental Supply"
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                    Posisi Watermark
                                </label>
                                <select
                                    value={data.wm_position}
                                    onChange={(e) => setData('wm_position', e.target.value)}
                                    className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                                >
                                    <option value="bottom-right">Kanan Bawah</option>
                                    <option value="bottom-left">Kiri Bawah</option>
                                    <option value="top-right">Kanan Atas</option>
                                    <option value="center">Tengah (Diagonal)</option>
                                </select>
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                    Opasitas Teks ({Math.round(data.wm_opacity * 100)}%)
                                </label>
                                <input
                                    type="range"
                                    min={0.1}
                                    max={1}
                                    step={0.05}
                                    value={data.wm_opacity}
                                    onChange={(e) => setData('wm_opacity', Number(e.target.value))}
                                    className="mt-2 w-full accent-sky-400"
                                />
                            </div>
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
