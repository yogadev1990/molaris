import { usePage } from '@inertiajs/react';
import { StoreInfo } from '@/types/store';

interface Props {
    heightClass?: string;
    subtitle?: string;
}

export default function BrandLogo({ heightClass = 'h-10', subtitle }: Props) {
    const store = (usePage().props as { store?: StoreInfo })?.store;
    const nama = store?.nama || 'Molaris';
    const logoUrl = store?.logo_url;

    if (logoUrl) {
        return (
            <div className="flex items-center gap-2.5">
                <img
                    src={logoUrl}
                    alt={nama}
                    className={`${heightClass} w-auto object-contain`}
                />
                {subtitle && (
                    <span className="hidden text-[10px] uppercase tracking-widest text-sky-400 sm:inline">
                        {subtitle}
                    </span>
                )}
            </div>
        );
    }

    return (
        <div>
            <div className="font-display text-lg font-bold tracking-wider text-white">
                {nama.toUpperCase()}
            </div>
            {subtitle && (
                <div className="text-[10px] uppercase tracking-widest text-sky-400">
                    {subtitle}
                </div>
            )}
        </div>
    );
}
