# Molaris — Dental Supply & Praktikum Kedokteran Gigi

Aplikasi web e-commerce dan manajemen inventaris untuk **Molaris Dental Supply**, dibangun menggunakan **Laravel 12**, **Inertia.js v2**, **React 18**, **TypeScript**, dan **Tailwind CSS**.

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Tech Stack](#tech-stack)
- [Struktur Direktori](#struktur-direktori)
- [Prasyarat](#prasyarat)
- [Instalasi Lokal](#instalasi-lokal)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Integrasi Xendit & Webhook](#integrasi-xendit--webhook)
- [Deployment dengan Docker](#deployment-dengan-docker)
- [Checklist Sebelum Push ke GitHub](#checklist-sebelum-push-ke-github)

---

## Fitur Utama

### Storefront & Pelanggan
- **Katalog & Pencarian Produk (`/`, `/shop`, `/preorder`):** Filter berdasarkan kata kunci, semester praktikum, sistem pengadaan (`Ready Stock`, `PO (Just-in-Time)`, `Preloved`, `Contingent`), dan prioritas kebutuhan.
- **Detail Produk (`/produk/{slug}`):** Informasi lengkap SKU, stok, estimasi *lead time*, dan produk terkait.
- **Keranjang & Checkout (`/cart/*`, `/checkout`):** Manajemen keranjang belanja, perhitungan ongkos kirim (`GOJEK_FLAT_ONGKIR`), dan pembuatan tagihan otomatis melalui **Xendit Invoice API v2**.
- **Pelacakan Pesanan (`/track`, `/order/{invoice}`, `/orders`):** Pantau status pembayaran dan pengiriman secara real-time, serta riwayat pesanan bagi pengguna terdaftar.

### Admin Panel (`/admin`)
- **Dashboard:** Ringkasan operasional toko.
- **Manajemen Pesanan (`/admin/orders`):** Pembaruan status pesanan dan pemantauan pembayaran.
- **Manajemen Produk (`/admin/products`):** Tambah dan ubah data produk beserta metadata inventaris (`blw_produk_inventory`).
- **Pengaturan Toko (`/admin/settings`):** Konfigurasi informasi toko dan integrasi WhatsApp (Watzap).

### Otomatisasi & Webhook
- **Xendit Webhook (`/webhooks/xendit`):** Validasi `x-callback-token`, pembaruan status pembayaran (`PAID`, `SETTLED`, `EXPIRED`) secara transaksional, serta pengurangan stok dan pembaruan status stok otomatis.
- **Notifikasi WhatsApp:** Pengiriman notifikasi pesanan melalui antrean job (`SendOrderWhatsappJob` & `WhatsappService`).

---

## Tech Stack

| Layer | Teknologi |
| --- | --- |
| **Backend** | PHP 8.2+, Laravel 12, Laravel Breeze 2, Laravel Sanctum 4, Tightenco Ziggy |
| **Frontend** | React 18, TypeScript 5, Inertia.js v2, Tailwind CSS 3, Headless UI, Lucide React |
| **Build Tool** | Vite 7 |
| **Database** | MySQL / MariaDB (skema `blw_*` & tabel aplikasi `molaris_*`) |
| **Payment Gateway** | Xendit REST API v2 (`/v2/invoices`) |
| **Containerization** | Docker (Multi-stage Node 22 Alpine + PHP 8.2 Apache) & Docker Compose |

---

## Struktur Direktori

```text
├── app/
│   ├── Http/Controllers/
│   │   ├── AdminController.php          # Manajemen dashboard, produk, order, & pengaturan
│   │   ├── CheckoutController.php       # Proses checkout, invoice Xendit, & tracking
│   │   ├── StorefrontController.php     # Katalog, detail produk, & keranjang
│   │   └── XenditWebhookController.php  # Handler callback pembayaran Xendit
│   ├── Jobs/
│   │   └── SendOrderWhatsappJob.php     # Job asinkron notifikasi WhatsApp
│   ├── Models/                          # Category, Product, ProductInventory, Order, Payment, Setting, dll.
│   └── Services/
│       ├── CartService.php
│       ├── WhatsappService.php
│       └── XenditService.php            # Integrasi Xendit Invoice API v2
├── config/services.php                  # Konfigurasi Xendit & layanan pihak ketiga
├── database/migrations/                 # Migrasi bawaan Laravel
├── resources/js/Pages/                  # Halaman Inertia React (Home, Shop, Checkout, Admin/*, Auth/*)
├── routes/web.php                       # Definisi route web, admin, & webhook
├── Dockerfile                           # Multi-stage build (Vite assets + PHP 8.2 Apache)
└── docker-compose.yml                   # Konfigurasi container production
```

---

## Prasyarat

- **PHP** `^8.2` (dengan ekstensi `pdo_mysql`, `gd`, `zip`, `intl`, `bcmath`, `mbstring`, `opcache`)
- **Composer** `2.x`
- **Node.js** `20+` / `22+` dan **npm**
- **MySQL** `8.0+` atau **MariaDB** `10.6+`
- *(Opsional)* **Docker** & **Docker Compose** untuk deployment container

---

## Instalasi Lokal

1. **Clone repository:**
   ```bash
   git clone https://github.com/<username>/molaris-laravel.git
   cd molaris-laravel
   ```

2. **Install dependency PHP & JavaScript:**
   ```bash
   composer install
   npm install
   ```

3. **Salin file environment & generate application key:**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. **Siapkan database MySQL:**
   - Buat database baru di MySQL lokal (misalnya `molaris`).
   - Import skema/dump SQL database Molaris yang berisi tabel `blw_kategori`, `blw_produk`, `blw_produk_inventory`, `blw_setting`, beserta tabel transaksi terkait.
   - Sesuaikan kredensial `DB_*` di file `.env`, lalu jalankan migrasi jika diperlukan:
     ```bash
     php artisan migrate
     ```

5. **Jalankan server development:**
   ```bash
   # Menjalankan server Laravel, queue listener, logs, dan Vite secara bersamaan
   composer run dev
   ```
   Atau jalankan secara terpisah:
   ```bash
   php artisan serve
   npm run dev
   ```

---

## Konfigurasi Environment

Sesuaikan variabel berikut di file `.env` (jangan pernah meng-commit `.env` ke repository):

### Aplikasi & Database
| Variabel | Keterangan | Contoh |
| --- | --- | --- |
| `APP_NAME` | Nama aplikasi | `Molaris` |
| `APP_ENV` | Environment aplikasi | `local` / `production` |
| `APP_DEBUG` | Mode debug (`false` di production) | `false` |
| `APP_URL` | URL utama (penting untuk redirect Xendit) | `https://molaris.my.id` |
| `LEGACY_CDN_URL` | Base URL aset/gambar legacy | `https://molaris.my.id` |
| `DB_CONNECTION` | Driver database | `mysql` |
| `DB_HOST` | Host database | `127.0.0.1` / `mysql` |
| `DB_PORT` | Port database | `3306` |
| `DB_DATABASE` | Nama database | `toramdb` |
| `DB_USERNAME` | Username database | `root` |
| `DB_PASSWORD` | Password database | — |

### Pembayaran (Xendit), Ongkir & WhatsApp
| Variabel | Keterangan | Default |
| --- | --- | --- |
| `XENDIT_SECRET_KEY` | Secret API Key dari dashboard Xendit | `""` |
| `XENDIT_CALLBACK_TOKEN` | Callback Verification Token Xendit | `""` |
| `XENDIT_BASE_URL` | Base URL API Xendit | `https://api.xendit.co` |
| `GOJEK_FLAT_ONGKIR` | Tarif ongkos kirim flat (IDR) | `15000` |
| `WHATSAPP_ENABLED` | Aktifkan notifikasi WhatsApp (`true`/`false`) | `false` |
| `WATZAP_DOMAIN` | Domain API Watzap *(opsional, fallback ke tabel `blw_setting`)* | — |
| `WATZAP_API_KEY` | API Key Watzap *(opsional, fallback ke tabel `blw_setting`)* | — |
| `WATZAP_SENDER` | Nomor pengirim Watzap *(opsional, fallback ke tabel `blw_setting`)* | — |
| `ADMIN_WHATSAPP` | Nomor WhatsApp admin *(opsional, fallback ke tabel `blw_setting`)* | — |

---

## Integrasi Xendit & Webhook

1. Endpoint webhook aplikasi tersedia di **`POST /webhooks/xendit`** dan sudah dikecualikan dari verifikasi CSRF di `bootstrap/app.php`.
2. Pastikan `APP_URL` di `.env` production menggunakan domain HTTPS aktif (misalnya `https://molaris.my.id`) karena `success_redirect_url` dan `failure_redirect_url` pada Xendit Invoice dihasilkan dari route Laravel.
3. Jika menggunakan **1 akun Xendit untuk beberapa aplikasi** melalui webhook router terpisah (misalnya Cloudflare Workers berdasarkan prefix `external_id`), arahkan URL target Molaris pada router ke `https://<domain-molaris>/webhooks/xendit` dengan tetap meneruskan header `x-callback-token`.

---

## Deployment dengan Docker

Project ini sudah dilengkapi multi-stage `Dockerfile` (compile aset Vite di Node 22 Alpine, lalu dijalankan di PHP 8.2 Apache) dan `docker-compose.yml`.

1. Pastikan network eksternal Docker (`proxy-network`) sudah dibuat jika menggunakan reverse proxy:
   ```bash
   docker network create proxy-network
   ```

2. Siapkan file `.env` production di server (pastikan `APP_ENV=production`, `APP_DEBUG=false`, dan `APP_KEY` sudah terisi).

3. Build dan jalankan container:
   ```bash
   docker compose up -d --build
   ```

4. Optimasi cache konfigurasi dan route Laravel di dalam container (opsional):
   ```bash
   docker exec -it molaris-laravel php artisan config:cache
   docker exec -it molaris-laravel php artisan route:cache
   docker exec -it molaris-laravel php artisan view:cache
   ```

---

## Checklist Sebelum Push ke GitHub

- [ ] Pastikan file `.env` tidak ikut ter-stage (`git status` tidak menampilkan `.env`).
- [ ] Pastikan tidak ada API key/secret produksi (`XENDIT_SECRET_KEY`, `XENDIT_CALLBACK_TOKEN`, password DB) yang tertulis di file konfigurasi atau kode sumber.
- [ ] Perbarui `.env.example` jika ada variabel baru yang ditambahkan, menggunakan nilai placeholder (bukan kredensial asli).
- [ ] Pastikan build aset frontend berjalan tanpa error:
  ```bash
  npm run build
  ```
- [ ] Jalankan test suite jika diperlukan:
  ```bash
  composer run test
  ```
