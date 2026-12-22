import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CreditCard, MapPin, ShieldCheck, Truck } from 'lucide-react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import StoreLayout from '@/Layouts/StoreLayout';
import { CartItem, formatRupiah, StoreInfo } from '@/types/store';

interface CourierOption {
    code: 'ambil_kos' | 'janjian_kampus' | 'gojek';
    name: string;
    description: string;
    ongkir: number;
}

interface Props {
    store: StoreInfo;
    cartCount: number;
    cartItems: CartItem[];
    couriers: CourierOption[];
    xenditReady: boolean;
    prefill: {
        nama: string;
        email: string;
        no_wa: string;
    };
}

export default function Checkout({
    store,
    cartCount,
    cartItems,
    couriers,
    xenditReady,
    prefill,
}: Props) {
    const { data, setData, post, processing, errors } = useForm({
        nama: prefill.nama || '',
        no_wa: prefill.no_wa || '',
        email: prefill.email || '',
        semester_angkatan: '',
        kurir: 'janjian_kampus' as CourierOption['code'],
        catatan_lokasi: '',
        catatan: '',
    });

    const selectedCourier = couriers.find((c) => c.code === data.kurir) ?? couriers[0];
    const subtotal = cartItems.reduce((sum, item) => sum + item.harga * item.qty, 0);
    const total = subtotal + (selectedCourier?.ongkir ?? 0);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/checkout');
    };

    return (
        <StoreLayout store={store} cartCount={cartCount} cartItems={cartItems}>
            <Head title={`Checkout — ${store.nama}`} />

            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <Link
                    href="/shop"
                    className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-sky-400"
                >
                    <ArrowLeft className="h-4 w-4" /> Kembali Belanja
                </Link>

                <h1 className="mb-8 font-display text-2xl font-bold text-white sm:text-3xl">
                    Checkout Pesanan
                </h1>

                <form onSubmit={submit} className="grid gap-8 lg:grid-cols-12">
                    {/* Left: Form & Courier */}
                    <div className="space-y-6 lg:col-span-7">
                        <Card className="p-6">
                            <h2 className="mb-4 font-display text-lg font-bold text-white">
                                1. Data Pembeli
                            </h2>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                        Nama Lengkap *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={data.nama}
                                        onChange={(e) => setData('nama', e.target.value)}
                                        placeholder="Mis. Revanda Pratama"
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                                    />
                                    {errors.nama && (
                                        <p className="mt-1 text-xs text-rose-400">{errors.nama}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                        No. WhatsApp *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={data.no_wa}
                                        onChange={(e) => setData('no_wa', e.target.value)}
                                        placeholder="0812xxxxxxxx"
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                                    />
                                    {errors.no_wa && (
                                        <p className="mt-1 text-xs text-rose-400">{errors.no_wa}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                        Email (opsional, untuk notifikasi invoice Xendit)
                                    </label>
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="mahasiswa@univ.ac.id"
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                        Semester / Angkatan (opsional)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.semester_angkatan}
                                        onChange={(e) => setData('semester_angkatan', e.target.value)}
                                        placeholder="Contoh: Semester 5 / Angkatan 2024"
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                                    />
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
                                <Truck className="h-5 w-5 text-sky-400" />
                                2. Metode Pengambilan / Pengiriman
                            </h2>
                            <div className="space-y-3">
                                {couriers.map((courier) => {
                                    const active = data.kurir === courier.code;
                                    return (
                                        <label
                                            key={courier.code}
                                            className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-4 transition ${
                                                active
                                                    ? 'border-sky-400 bg-sky-400/10'
                                                    : 'border-slate-800 bg-[#060913]/60 hover:border-slate-700'
                                            }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <input
                                                    type="radio"
                                                    name="kurir"
                                                    value={courier.code}
                                                    checked={active}
                                                    onChange={() => setData('kurir', courier.code)}
                                                    className="mt-1 text-sky-400 focus:ring-sky-400"
                                                />
                                                <div>
                                                    <div className="text-sm font-semibold text-white">
                                                        {courier.name}
                                                    </div>
                                                    <div className="mt-0.5 text-xs text-slate-400">
                                                        {courier.description}
                                                    </div>
                                                </div>
                                            </div>
                                            <Badge variant={courier.ongkir === 0 ? 'success' : 'default'}>
                                                {courier.ongkir === 0
                                                    ? 'Gratis'
                                                    : formatRupiah(courier.ongkir)}
                                            </Badge>
                                        </label>
                                    );
                                })}
                            </div>

                            <div className="mt-4 space-y-4">
                                <div>
                                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                                        <MapPin className="h-3.5 w-3.5 text-sky-400" />
                                        {data.kurir === 'gojek'
                                            ? 'Alamat Lengkap Pengiriman Gojek'
                                            : data.kurir === 'janjian_kampus'
                                            ? 'Lokasi & Jam Janjian di Kampus (mis. Gedung KG Indralaya, 13.00)'
                                            : 'Estimasi Jam Ambil ke Kos'}
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={data.catatan_lokasi}
                                        onChange={(e) => setData('catatan_lokasi', e.target.value)}
                                        placeholder="Tuliskan detail lokasi atau jadwal pertemuan..."
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                                        Catatan Tambahan (opsional)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.catatan}
                                        onChange={(e) => setData('catatan', e.target.value)}
                                        placeholder="Mis. ukuran jaslab L, warna tertentu, dll."
                                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                                    />
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Right: Order Summary */}
                    <div className="lg:col-span-5">
                        <Card className="sticky top-24 p-6">
                            <h2 className="mb-4 font-display text-lg font-bold text-white">
                                Ringkasan Pesanan
                            </h2>

                            <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                                {cartItems.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between gap-3 border-b border-slate-800/70 pb-3 text-sm"
                                    >
                                        <div className="min-w-0">
                                            <div className="truncate font-medium text-white">
                                                {item.nama}
                                            </div>
                                            <div className="text-xs text-slate-400">
                                                {item.kode_sku} &times; {item.qty}
                                            </div>
                                        </div>
                                        <div className="shrink-0 font-semibold text-sky-400">
                                            {formatRupiah(item.harga * item.qty)}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-4 space-y-2 border-t border-slate-800 pt-4 text-sm">
                                <div className="flex justify-between text-slate-400">
                                    <span>Subtotal</span>
                                    <span>{formatRupiah(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-slate-400">
                                    <span>Ongkos Kirim ({selectedCourier?.name})</span>
                                    <span>
                                        {selectedCourier?.ongkir
                                            ? formatRupiah(selectedCourier.ongkir)
                                            : 'Rp 0'}
                                    </span>
                                </div>
                                <div className="flex justify-between border-t border-slate-800 pt-3 text-base font-bold text-white">
                                    <span>Total Bayar</span>
                                    <span className="text-sky-400">{formatRupiah(total)}</span>
                                </div>
                            </div>

                            <div className="mt-5 rounded-xl border border-slate-800 bg-[#060913]/70 p-3 text-xs text-slate-400">
                                <div className="flex items-center gap-2 font-semibold text-slate-200">
                                    <CreditCard className="h-4 w-4 text-sky-400" />
                                    Pembayaran via Xendit (QRIS, VA, E-Wallet)
                                </div>
                                {!xenditReady && (
                                    <p className="mt-1 text-amber-300">
                                        Mode Sandbox/Lokal: XENDIT_SECRET_KEY belum diisi di .env,
                                        pesanan tetap tercatat di database.
                                    </p>
                                )}
                            </div>

                            <Button
                                type="submit"
                                size="lg"
                                disabled={processing}
                                className="mt-5 w-full"
                            >
                                <ShieldCheck className="h-4 w-4" />
                                {processing ? 'Memproses Pesanan...' : 'Buat Pesanan & Bayar'}
                            </Button>
                        </Card>
                    </div>
                </form>
            </div>
        </StoreLayout>
    );
}
