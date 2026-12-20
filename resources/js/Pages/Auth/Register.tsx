import { Head, Link, useForm } from '@inertiajs/react';
import { UserPlus } from 'lucide-react';
import { FormEventHandler } from 'react';
import { Button } from '@/Components/ui/button';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        no_wa: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Daftar — Molaris" />

            <h1 className="font-display text-xl font-bold text-white">
                Daftar Akun Baru
            </h1>
            <p className="mt-1 text-xs text-slate-400">
                Buat akun untuk checkout via Xendit dan menerima notifikasi WhatsApp.
            </p>

            <form onSubmit={submit} className="mt-5 space-y-4">
                <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        Nama Lengkap
                    </label>
                    <input
                        id="name"
                        type="text"
                        value={data.name}
                        autoComplete="name"
                        autoFocus
                        required
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder="Mis. Revanda Pratama"
                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                    {errors.name && (
                        <p className="mt-1 text-xs text-rose-400">{errors.name}</p>
                    )}
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        No. WhatsApp
                    </label>
                    <input
                        id="no_wa"
                        type="text"
                        value={data.no_wa}
                        required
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
                        Email
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={data.email}
                        autoComplete="username"
                        required
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="mahasiswa@univ.ac.id"
                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                    {errors.email && (
                        <p className="mt-1 text-xs text-rose-400">{errors.email}</p>
                    )}
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        value={data.password}
                        autoComplete="new-password"
                        required
                        onChange={(e) => setData('password', e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                    {errors.password && (
                        <p className="mt-1 text-xs text-rose-400">{errors.password}</p>
                    )}
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        Konfirmasi Password
                    </label>
                    <input
                        id="password_confirmation"
                        type="password"
                        value={data.password_confirmation}
                        autoComplete="new-password"
                        required
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                    {errors.password_confirmation && (
                        <p className="mt-1 text-xs text-rose-400">
                            {errors.password_confirmation}
                        </p>
                    )}
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={processing}>
                    <UserPlus className="h-4 w-4" />
                    {processing ? 'Mendaftar...' : 'Daftar'}
                </Button>

                <p className="text-center text-xs text-slate-400">
                    Sudah punya akun?{' '}
                    <Link href={route('login')} className="font-semibold text-sky-400 hover:underline">
                        Masuk di sini
                    </Link>
                </p>
            </form>
        </GuestLayout>
    );
}
