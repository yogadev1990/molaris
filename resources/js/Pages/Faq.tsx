import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Clock,
    CreditCard,
    HelpCircle,
    PackageCheck,
    RotateCcw,
    Truck,
} from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import StoreLayout from '@/Layouts/StoreLayout';
import { CartItem, StoreInfo } from '@/types/store';

interface Props {
    store: StoreInfo;
    cartCount: number;
    cartItems: CartItem[];
}

const STEPS = [
    {
        icon: PackageCheck,
        title: '1. Pilih Alat Praktikum',
        desc: 'Cari alat sesuai semester atau kode SKU, lalu tambahkan ke keranjang.',
    },
    {
        icon: CreditCard,
        title: '2. Checkout Tanpa Login & Bayar',
        desc: 'Isi Nama, No. WhatsApp, dan pilih metode serah terima. Bayar otomatis via QRIS / Virtual Account (Xendit) atau konfirmasi via WhatsApp.',
    },
    {
        icon: Clock,
        title: '3. Proses Batch PO ke Supplier',
        desc: 'Pesanan lunas langsung masuk batch PO terdekat sesuai estimasi lead time yang tertera di halaman produk.',
    },
    {
        icon: Truck,
        title: '4. Distribusi / Ambil Barang',
        desc: 'Setelah barang tiba, pilih janjian di kampus (KG Indralaya), ambil di kos, atau kirim via Gojek Instant.',
    },
];

const FAQS = [
    {
        q: 'Berapa lama estimasi barang Pre-Order (PO) tiba?',
        a: 'Rata-rata estimasi kedatangan adalah 7–14 hari kerja (tergantung lead time masing-masing alat dan jadwal cut-off batch PO ke supplier utama). Estimasi spesifik selalu ditampilkan di halaman detail tiap produk.',
    },
    {
        q: 'Apakah harus membuat akun / login untuk memesan?',
        a: 'Tidak wajib. Mahasiswa bisa langsung menggunakan Guest Checkout cukup dengan mengisi Nama, No. WhatsApp aktif, Semester/Angkatan, dan pilihan pengiriman, atau pesan cepat lewat WhatsApp dari keranjang.',
    },
    {
        q: 'Metode pembayaran apa saja yang tersedia?',
        a: 'Pembayaran otomatis diproses melalui Xendit (QRIS, Virtual Account bank, e-wallet) sehingga status pesanan langsung terverifikasi tanpa perlu kirim bukti transfer manual.',
    },
    {
        q: 'Bagaimana kebijakan pembatalan & retur barang?',
        a: 'Pesanan yang belum masuk proses batch PO supplier dapat dibatalkan dengan menghubungi admin via WhatsApp. Jika barang yang diterima cacat produksi, rusak, atau tidak sesuai pesanan, tersedia garansi tukar unit/retur maksimal 2x24 jam setelah barang diterima (sertakan video unboxing).',
    },
    {
        q: 'Bagaimana cara melacak status pesanan saya?',
        a: 'Gunakan menu Lacak Pesanan (/track) dengan memasukkan nomor Invoice (INV-...) yang didapat setelah checkout.',
    },
];

export default function Faq({ store, cartCount, cartItems }: Props) {
    const poMin = store.po_min_hari || 7;
    const poMax = Math.max(poMin, store.po_max_hari || 14);

    const faqs = FAQS.map((item, idx) => {
        if (idx === 0) {
            return {
                ...item,
                a: `Rata-rata estimasi kedatangan adalah ${poMin}–${poMax} hari kerja (tergantung lead time masing-masing alat dan jadwal cut-off batch PO ke supplier utama). Estimasi spesifik selalu ditampilkan di halaman detail tiap produk.`,
            };
        }
        if (idx === 3 && store.return_policy) {
            return { ...item, a: store.return_policy };
        }
        return item;
    });

    return (
        <StoreLayout store={store} cartCount={cartCount} cartItems={cartItems}>
            <Head title={`Cara PO & FAQ — ${store.nama}`} />

            <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
                <div className="mb-10 text-center">
                    <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3.5 py-1 text-xs font-semibold text-sky-300">
                        <HelpCircle className="h-3.5 w-3.5" />
                        Panduan Pemesanan &amp; Pre-Order
                    </div>
                    <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
                        Cara Pre-Order &amp; FAQ
                    </h1>
                    <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-400">
                        Alur pemesanan alat praktikum kedokteran gigi, pembayaran otomatis, estimasi
                        kedatangan barang, serta kebijakan retur di {store.nama}.
                    </p>
                </div>

                {/* Alur PO */}
                <div className="mb-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {STEPS.map((step) => {
                        const Icon = step.icon;
                        return (
                            <Card key={step.title} className="p-5">
                                <div className="mb-3 inline-flex rounded-xl bg-sky-400/15 p-2.5 text-sky-400">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <h2 className="font-display text-sm font-bold text-white">
                                    {step.title}
                                </h2>
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                                    {step.desc}
                                </p>
                            </Card>
                        );
                    })}
                </div>

                {/* FAQ List */}
                <div className="space-y-4">
                    <h2 className="font-display text-xl font-bold text-white">
                        Pertanyaan yang Sering Diajukan
                    </h2>
                    {faqs.map((item) => (
                        <Card key={item.q} className="p-5">
                            <h3 className="font-display text-base font-semibold text-white">
                                {item.q}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.a}</p>
                        </Card>
                    ))}
                </div>

                {/* Return / Cancel highlight & CTA */}
                <Card className="mt-10 flex flex-col items-start justify-between gap-4 border-sky-500/30 bg-sky-500/10 p-6 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                        <div>
                            <div className="font-display text-base font-bold text-white">
                                Siap pesan alat praktikum?
                            </div>
                            <p className="text-xs text-slate-300">
                                Jelajahi katalog berdasarkan semester atau langsung lacak pesananmu.
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link href="/shop">
                            <Button size="sm">
                                Lihat Katalog <ArrowRight className="h-4 w-4" />
                            </Button>
                        </Link>
                        <Link href="/track">
                            <Button size="sm" variant="outline">
                                Lacak Pesanan
                            </Button>
                        </Link>
                    </div>
                </Card>
            </div>
        </StoreLayout>
    );
}
