export interface WatermarkOptions {
    enabled: boolean;
    text: string;
    position: 'bottom-right' | 'bottom-left' | 'top-right' | 'center' | string;
    opacity: number;
    frameEnabled: boolean;
    logoUrl?: string | null;
}

function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Gagal memuat gambar ke Canvas.'));
        img.src = src;
    });
}

export async function renderWatermarkedWebp(
    source: File | string,
    opts: WatermarkOptions,
    filenameBase = 'product'
): Promise<{ file: File; previewUrl: string }> {
    const objectUrl = typeof source === 'string' ? source : URL.createObjectURL(source);

    try {
        const img = await loadImage(objectUrl);
        const maxDim = 1000;
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (width > maxDim || height > maxDim) {
            if (width >= height) {
                height = Math.max(1, Math.round((height * maxDim) / width));
                width = maxDim;
            } else {
                width = Math.max(1, Math.round((width * maxDim) / height));
                height = maxDim;
            }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            throw new Error('Browser tidak mendukung Canvas 2D.');
        }

        // Clean dark/white neutral backdrop & product image
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        if (opts.enabled) {
            const alpha = Math.min(1, Math.max(0.1, opts.opacity || 0.35));

            // Optional store frame & bottom brand bar
            if (opts.frameEnabled) {
                const border = Math.max(4, Math.round(Math.min(width, height) * 0.012));
                ctx.save();
                ctx.strokeStyle = 'rgba(14, 165, 233, 0.55)';
                ctx.lineWidth = border;
                ctx.strokeRect(border / 2, border / 2, width - border, height - border);

                const barH = Math.max(28, Math.round(height * 0.065));
                ctx.fillStyle = 'rgba(6, 9, 19, 0.82)';
                ctx.fillRect(0, height - barH, width, barH);
                ctx.fillStyle = '#38bdf8';
                ctx.fillRect(0, height - barH, width, Math.max(2, Math.round(border * 0.4)));
                ctx.restore();
            }

            // Watermark text
            const label = (opts.text || 'molaris.my.id • Dental Supply').trim();
            if (label) {
                const fontSize = Math.max(14, Math.round(Math.min(width, height) * 0.032));
                ctx.save();
                ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
                ctx.globalAlpha = opts.frameEnabled ? Math.max(0.85, alpha) : alpha;

                const padX = Math.round(width * 0.035);
                const padY = Math.round(height * 0.035);

                if (opts.position === 'center') {
                    ctx.translate(width / 2, height / 2);
                    ctx.rotate(-Math.PI / 10);
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
                    ctx.fillText(label, 2, 2);
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
                    ctx.fillText(label, 0, 0);
                } else {
                    ctx.textBaseline = 'middle';
                    let x = width - padX;
                    let y = height - Math.max(18, Math.round(height * 0.032));
                    ctx.textAlign = 'right';

                    if (opts.position === 'bottom-left') {
                        x = padX;
                        ctx.textAlign = 'left';
                    } else if (opts.position === 'top-right') {
                        y = padY + fontSize / 2;
                    }

                    ctx.fillStyle = 'rgba(6, 9, 19, 0.75)';
                    ctx.fillText(label, x + 1, y + 1);
                    ctx.fillStyle = '#f8fafc';
                    ctx.fillText(label, x, y);
                }

                ctx.restore();
            }
        }

        const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
                (b) => (b ? resolve(b) : reject(new Error('Gagal ekspor WebP dari Canvas.'))),
                'image/webp',
                0.85
            );
        });

        const file = new File([blob], `${filenameBase}-wm.webp`, { type: 'image/webp' });
        const previewUrl = URL.createObjectURL(blob);

        return { file, previewUrl };
    } finally {
        if (typeof source !== 'string') {
            URL.revokeObjectURL(objectUrl);
        }
    }
}
