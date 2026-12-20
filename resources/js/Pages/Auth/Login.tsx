import { Head, Link, useForm } from '@inertiajs/react';
import { LogIn } from 'lucide-react';
import { FormEventHandler } from 'react';
import { Button } from '@/Components/ui/button';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Masuk — Molaris" />

            <h1 className="font-display text-xl font-bold text-white">
                Masuk ke Akun Molaris
            </h1>
            <p className="mt-1 text-xs text-slate-400">
                Masuk untuk melanjutkan checkout &amp; melacak pesanan Anda.
            </p>

            {status && (
                <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-xs font-medium text-emerald-300">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="mt-5 space-y-4">
                <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        Email
                    </label>
                    <input
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        autoComplete="username"
                        autoFocus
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
                        name="password"
                        value={data.password}
                        autoComplete="current-password"
                        required
                        onChange={(e) => setData('password', e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                    {errors.password && (
                        <p className="mt-1 text-xs text-rose-400">{errors.password}</p>
                    )}
                </div>

                <div className="flex items-center justify-between text-xs">
                    <label className="flex items-center gap-2 text-slate-400">
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            className="rounded border-slate-700 bg-[#060913] text-sky-400 focus:ring-sky-400"
                        />
                        Ingat saya
                    </label>

                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            className="text-sky-400 hover:underline"
                        >
                            Lupa password?
                        </Link>
                    )}
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={processing}>
                    <LogIn className="h-4 w-4" />
                    {processing ? 'Memproses...' : 'Masuk'}
                </Button>

                <p className="text-center text-xs text-slate-400">
                    Belum punya akun?{' '}
                    <Link href={route('register')} className="font-semibold text-sky-400 hover:underline">
                        Daftar Sekarang
                    </Link>
                </p>
            </form>
        </GuestLayout>
    );
}
