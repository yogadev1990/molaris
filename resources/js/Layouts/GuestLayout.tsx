import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import BrandLogo from '@/Components/BrandLogo';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
            <Link href="/" className="mb-6 flex items-center gap-3">
                <BrandLogo heightClass="h-12" />
            </Link>

            <div className="w-full max-w-md rounded-2xl border border-slate-800/80 bg-slate-900/75 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                {children}
            </div>
        </div>
    );
}
