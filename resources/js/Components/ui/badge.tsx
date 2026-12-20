import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
    'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
    {
        variants: {
            variant: {
                default: 'border-sky-400/30 bg-sky-400/15 text-sky-300',
                indigo: 'border-indigo-400/30 bg-indigo-400/15 text-indigo-300',
                warning: 'border-amber-400/40 bg-amber-400 text-slate-950',
                success: 'border-emerald-400/30 bg-emerald-400/15 text-emerald-300',
                outline: 'border-slate-700 bg-slate-900/60 text-slate-300',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    },
);

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
        VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
    return (
        <div className={cn(badgeVariants({ variant }), className)} {...props} />
    );
}
