export interface StoreInfo {
    nama: string;
    slogan: string;
    wasap: string;
    email: string;
    alamat: string;
    instagram: string;
    logo_url: string | null;
    favicon_url?: string | null;
    meta_title?: string;
    meta_description?: string;
    meta_keywords?: string;
    meta_robots?: string;
    meta_theme_color?: string;
    twitter_card?: string;
    meta_image_url?: string | null;
    hero_badge?: string;
    hero_title?: string;
    hero_subtitle?: string;
    announcement_bar?: string;
    po_min_hari?: number;
    po_max_hari?: number;
    po_note?: string;
    ready_stock_note?: string;
    return_policy?: string;
    wm_enabled?: boolean;
    wm_text?: string;
    wm_position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'center' | string;
    wm_opacity?: number;
    wm_frame_enabled?: boolean;
}

export interface ProductCardItem {
    id: number;
    kode_sku: string;
    nama: string;
    slug: string;
    deskripsi: string;
    harga: number;
    hargacoret: number;
    stok: number;
    preorder: boolean;
    pohari: number;
    image_url: string | null;
    semester: string;
    sistem_pengadaan: 'po_jit' | 'preloved' | 'ready_stock' | 'contingent' | string;
    sistem_pengadaan_label: string;
    kondisi: string;
    prioritas_kebutuhan: string;
    status_stok: string;
    estimasi_lead_time_hari: number;
    merek?: string;
    spesifikasi?: string;
    fungsi_singkat?: string;
    tags: string[];
}

export interface CartItem {
    id: number;
    kode_sku: string;
    nama: string;
    slug: string;
    harga: number;
    image_url: string | null;
    semester: string;
    preorder: boolean;
    qty: number;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
}

export function formatRupiah(amount: number): string {
    return 'Rp ' + new Intl.NumberFormat('id-ID').format(amount);
}

export function formatPriorityLabel(priority?: string): string {
    const val = (priority || '').trim().toLowerCase();
    if (val === 'perlu' || val === 'sangat perlu' || val === 'wajib') {
        return 'Wajib Praktikum';
    }
    if (val === 'tidak' || val === 'opsional') {
        return 'Opsional';
    }
    return priority || 'Wajib Praktikum';
}

export function normalizeWhatsappNumber(raw?: string): string {
    const digits = (raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0')) return '62' + digits.slice(1);
    if (!digits.startsWith('62')) return '62' + digits;
    return digits;
}
