import { Head, useForm } from '@inertiajs/react';
import { Globe, Image as ImageIcon, Save } from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import AdminLayout from '@/Layouts/AdminLayout';
import { StoreInfo } from '@/types/store';

export default function SeoSettings({ settings }: { settings: StoreInfo }) {
    const { data, setData, post, processing, recentlySuccessful, errors } = useForm<{
        _method: string;
        meta_title: string;
        meta_description: string;
        meta_keywords: string;
        meta_robots: string;
        meta_theme_color: string;
        twitter_card: string;
        meta_image: File | null;
    }>({
        _method: 'patch',
        meta_title: settings.meta_title || settings.nama || '',
        meta_description: settings.meta_description || settings.slogan || '',
        meta_keywords: settings.meta_keywords || '',
        meta_robots: settings.meta_robots || 'index, follow',
        meta_theme_color: settings.meta_theme_color || '#060913',
        twitter_card: settings.twitter_card || 'summary_large_image',
        meta_image: null,
    });

    const previewImageUrl = useMemo(() => {
        if (data.meta_image) {
            return URL.createObjectURL(data.meta_image);
        }
        return settings.meta_image_url || settings.logo_url || null;
    }, [data.meta_image, settings.meta_image_url, settings.logo_url]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/seo', {
            forceFormData: true,
        });
    };

    return (
        <AdminLayout title="Meta Tag & SEO">
            <Head title="Meta Tag & SEO — Admin Molaris" />

            <div className="grid gap-6 lg:grid-cols-5">
                <Card className="p-6 lg:col-span-3">
                    <form onSubmit={submit} className="space-y-5">
                        <div>
                            <label className="mb-2 block text-xs font-semibold text-slate-300">
                                Thumbnail Share / OG Image (Rekomendasi 1200x630 PNG/JPG/WebP)
                            </label>
                            {previewImageUrl && (
                                <div className="mb-3 overflow-hidden rounded-xl border border-slate-800 bg-slate-900/80">
                                    <img
                                        src={previewImageUrl}
                                        alt="Preview OG Thumbnail"
                                        className="h-44 w-full object-cover"
                                    />
                                </div>
                            )}
                            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-900/50 px-3.5 py-2.5 text-xs text-slate-300 hover:border-sky-400">
                                <ImageIcon className="h-4 w-4 text-sky-400" />
                                <span className="truncate">
                                    {data.meta_image
                                        ? data.meta_image.name
                                        : 'Pilih gambar thumbnail (OG / Twitter Card)...'}
                                </span>
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    className="hidden"
                                    onChange={(e) =>
                                        setData('meta_image', e.target.files?.[0] ?? null)
                                    }
                                />
                            </label>
                            {errors.meta_image && (
                                <p className="mt-1 text-xs text-rose-400">{errors.meta_image}</p>
                            )}
                        </div>

                        <div>
                            <div className="mb-1.5 flex items-center justify-between">
                                <label className="text-xs font-semibold text-slate-300">
                                    Meta Title (`title`, `og:title`, `twitter:title`)
                                </label>
                                <span className="text-[11px] text-slate-500">
                                    {data.meta_title.length}/160
                                </span>
                            </div>
                            <input
                                type="text"
                                required
                                maxLength={160}
                                value={data.meta_title}
                                onChange={(e) => setData('meta_title', e.target.value)}
                                placeholder="Molaris — Dental Supply & Praktikum Kedokteran Gigi"
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                            {errors.meta_title && (
                                <p className="mt-1 text-xs text-rose-400">{errors.meta_title}</p>
                            )}
                        </div>

                        <div>
                            <div className="mb-1.5 flex items-center justify-between">
                                <label className="text-xs font-semibold text-slate-300">
                                    Meta Description (`description`, `og:description`, `twitter:description`)
                                </label>
                                <span className="text-[11px] text-slate-500">
                                    {data.meta_description.length}/320
                                </span>
                            </div>
                            <textarea
                                required
                                rows={3}
                                maxLength={320}
                                value={data.meta_description}
                                onChange={(e) => setData('meta_description', e.target.value)}
                                placeholder="Deskripsi singkat toko yang tampil saat link dibagikan di WhatsApp, Telegram, atau Google."
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                            {errors.meta_description && (
                                <p className="mt-1 text-xs text-rose-400">
                                    {errors.meta_description}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                Meta Keywords (pisahkan dengan koma)
                            </label>
                            <input
                                type="text"
                                maxLength={500}
                                value={data.meta_keywords}
                                onChange={(e) => setData('meta_keywords', e.target.value)}
                                placeholder="dental supply, alat kedokteran gigi, praktikum fkg, molaris"
                                className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                            />
                            {errors.meta_keywords && (
                                <p className="mt-1 text-xs text-rose-400">{errors.meta_keywords}</p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                    Robots
                                </label>
                                <select
                                    value={data.meta_robots}
                                    onChange={(e) => setData('meta_robots', e.target.value)}
                                    className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                                >
                                    <option value="index, follow">index, follow</option>
                                    <option value="noindex, nofollow">noindex, nofollow</option>
                                    <option value="index, nofollow">index, nofollow</option>
                                    <option value="noindex, follow">noindex, follow</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                    Twitter Card
                                </label>
                                <select
                                    value={data.twitter_card}
                                    onChange={(e) => setData('twitter_card', e.target.value)}
                                    className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                                >
                                    <option value="summary_large_image">summary_large_image</option>
                                    <option value="summary">summary</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                    Theme Color
                                </label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={data.meta_theme_color}
                                        onChange={(e) =>
                                            setData('meta_theme_color', e.target.value)
                                        }
                                        className="h-10 w-12 cursor-pointer rounded-lg border border-slate-700 bg-[#060913] p-1"
                                    />
                                    <input
                                        type="text"
                                        value={data.meta_theme_color}
                                        onChange={(e) =>
                                            setData('meta_theme_color', e.target.value)
                                        }
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                                    />
                                </div>
                                {errors.meta_theme_color && (
                                    <p className="mt-1 text-xs text-rose-400">
                                        {errors.meta_theme_color}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-3 pt-2">
                            <Button type="submit" disabled={processing}>
                                <Save className="h-4 w-4" />
                                {processing ? 'Menyimpan...' : 'Simpan Meta Tag'}
                            </Button>
                            {recentlySuccessful && (
                                <span className="text-xs font-semibold text-emerald-400">
                                    Meta tag tersimpan!
                                </span>
                            )}
                        </div>
                    </form>
                </Card>

                {/* Live Social Share Preview */}
                <div className="space-y-4 lg:col-span-2">
                    <Card className="p-5">
                        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-400">
                            <Globe className="h-4 w-4" />
                            Preview Share Link
                        </div>

                        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#060913]">
                            {previewImageUrl ? (
                                <img
                                    src={previewImageUrl}
                                    alt="Social preview"
                                    className="h-40 w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-40 items-center justify-center bg-slate-900 text-xs text-slate-500">
                                    Belum ada thumbnail OG
                                </div>
                            )}
                            <div className="space-y-1 p-3.5">
                                <p className="text-[11px] uppercase tracking-wider text-slate-500">
                                    molaris.my.id
                                </p>
                                <p className="line-clamp-2 text-sm font-semibold text-white">
                                    {data.meta_title || 'Judul Halaman'}
                                </p>
                                <p className="line-clamp-2 text-xs text-slate-400">
                                    {data.meta_description || 'Deskripsi halaman...'}
                                </p>
                            </div>
                        </div>
                        <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                            Preview di atas menggambarkan tampilan link saat dibagikan di WhatsApp,
                            Telegram, Facebook, dan X/Twitter.
                        </p>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
