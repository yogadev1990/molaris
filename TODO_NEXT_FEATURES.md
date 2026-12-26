# To-Do Pengembangan Fitur Lanjutan — Molaris

Dokumen rencana implementasi untuk 3 fitur operasional lanjutan:
1. **Template Toko & Watermark (WM) Gambar Produk via HTML5 Canvas**
2. **PDF Slip Packing / Distribusi Per Client (untuk Repacking Pesanan)**
3. **Riwayat & Manajemen List Batch PO (`molaris_po_batches`)**
4. **Edit Sumber Gambar Produk: Fetch URL ke WebP & Google Image Search (`GOOGLE_SEARCH_KEY` / `GOOGLE_CX`)**

---

## 1. Template Toko & Watermark Gambar Produk (HTML5 Canvas)

Tujuan: Setiap foto produk memiliki identitas visual toko (frame/badge/logo watermark) yang konsisten sebelum disimpan sebagai WebP di `storage/app/public/products/`.

### A. Pengaturan Template Watermark di Admin (`/admin/settings`)
- [ ] Tambahkan konfigurasi watermark di `Setting::storeInfo()` (`app/Models/Setting.php`) & `AdminController::updateSettings()` (disimpan di `blw_setting`):
  - `wm_enabled` (`true` / `false`)
  - `wm_text` (contoh: `molaris.my.id • Dental Supply`)
  - `wm_position` (`bottom-right`, `bottom-left`, `center`, `top-right`)
  - `wm_opacity` (`0.1` – `1.0`, default `0.35`)
  - `wm_frame_enabled` (opsional: bingkai/header bar tipis warna brand `#060913` / `#38bdf8`)
- [ ] Tambahkan section **Template Watermark Foto Produk** di `resources/js/Pages/Admin/Settings.tsx` lengkap dengan preview mini.

### B. Canvas Watermark Composer di Frontend (`Admin/Products.tsx`)
- [ ] Buat helper React/TypeScript `resources/js/lib/imageWatermark.ts` menggunakan **HTML5 `<canvas>`**:
  - Load gambar yang dipilih admin (`File` -> `Image` / `createImageBitmap`).
  - Resize proporsional di Canvas (maks. `1000x1000` px) dengan background bersih.
  - Gambar template toko (opsional: frame sudut + strip footer tipis atau logo `store.logo_url` + teks `wm_text` dengan `ctx.globalAlpha = wm_opacity`).
  - Export hasil Canvas menjadi `Blob` (`canvas.toBlob(..., 'image/webp', 0.85)`) lalu bungkus sebagai `File` sebelum dikirim ke `POST /admin/products` atau `PATCH /admin/products/{id}`.
- [ ] Integrasikan toggle **"Terapkan Template & Watermark Toko"** + live preview Canvas di modal Tambah/Edit Produk (`resources/js/Pages/Admin/Products.tsx`).

### C. Batch Watermark untuk Foto Existing (Opsional)
- [ ] Buat halaman atau tool admin ringan (`/admin/products/watermark-batch`) yang mengambil daftar produk yang fotonya belum diberi watermark (`wm_applied = 0` atau prefix baru `wm-*.webp`), me-render via Canvas di browser secara antrean, lalu meng-upload hasil `.webp` baru ke server (dan menyimpan backup gambar asli di `storage/app/public/products/originals/`).

---

## 2. PDF Slip Packing / Distribusi Per Client (untuk Repacking)

Tujuan: Menggantikan/melengkapi CSV distribusi dengan dokumen **PDF siap cetak per pembeli** (1 halaman = 1 pesanan/invoice) lengkap dengan kotak checklist barang agar tim tidak salah *repacking*.

### A. Backend & Route (`AdminRecapController.php` & `routes/web.php`)
- [ ] Tambahkan route `GET /admin/recap/pdf-packing` (`name('admin.recap.pdf-packing')`) di `routes/web.php`.
- [ ] Tambahkan method `pdfPacking(Request $request): View` di `app/Http/Controllers/AdminRecapController.php` yang menggunakan `buildRecapData($request)` agar filter tanggal, sistem pengadaan, status, dan label batch konsisten dengan Rekap Supplier.

### B. Template Print/PDF A4/A5 Per Client (`resources/views/reports/client-packing.blade.php`)
- [ ] Buat view Blade khusus cetak putih bersih (`@page { size: A4; margin: 12mm; }`) dengan CSS `page-break-after: always` di setiap akhir slip client (kecuali client terakhir).
- [ ] Struktur tiap slip packing client:
  - **Header Slip:** Logo/Nama Molaris, Label Batch, **Nomor Invoice (`INV-...`)**, **Order ID (`MLR-...`)**, Tanggal Order.
  - **Data Penerima & Pengiriman:** Nama Pembeli, No. WhatsApp, Metode Kurir (`Ambil di Kos` / `Janjian Kampus` / `Gojek`), Lokasi/Alamat, Catatan Pembeli.
  - **Tabel Checklist Repacking:** `No | [ ] Cek | Kode SKU | Nama Barang | Merek | Sistem (PO/Ready) | Qty`.
  - **Footer Slip:** Total Qty Item, Total Tagihan & Status Lunas/Belum, Kotak Catatan Packer & Paraf QC.
- [ ] Tambahkan toolbar atas (`@media print { display: none }`) berisi tombol **Cetak / Simpan sebagai PDF** (`window.print()`) dan info jumlah slip yang akan dicetak.

### C. Integrasi UI di `/admin/recap` (`resources/js/Pages/Admin/Recap.tsx`)
- [ ] Tambahkan tombol **"Cetak / PDF Packing Per Client"** di samping tombol **Cetak / PDF Distributor** (mengarah ke `/admin/recap/pdf-packing?${exportQuery}` di tab baru).
- [ ] *(Opsional)* Tambahkan tombol cetak slip satuan per baris di tab **Daftar Distribusi** (`?order_id=...`) jika hanya ingin mencetak ulang 1 pembeli saja.

---

## 3. List & Riwayat Batch PO yang Pernah Dibuat (`molaris_po_batches`)

Tujuan: Menyimpan arsip setiap batch PO yang pernah dikunci dan diserahkan ke distributor, lengkap dengan status progres dari pemesanan ke supplier hingga distribusi selesai.

### A. Skema Database & Migrasi
- [ ] Buat migrasi `create_molaris_po_batches_table`:
  - `molaris_po_batches`:
    - `id`, `batch_code` (unik, mis. `BATCH-202612-01`), `label` (nama batch)
    - `dari_tgl` (date), `sampai_tgl` (date), `sistem_pengadaan` (string nullable)
    - `cutoff_at` (string/datetime nullable), `eta_supplier` (string nullable), `distribusi_mulai` (string nullable)
    - `total_orders` (int), `total_qty` (int), `total_modal` (decimal 15,2), `total_omzet` (decimal 15,2)
    - `status` (`draft`, `ordered_to_supplier`, `arrived`, `distributing`, `completed`)
    - `catatan` (text nullable), `created_by` (foreignId nullable), `timestamps`
  - `molaris_po_batch_orders` (pivot):
    - `id`, `batch_id` (index), `order_id` (index, mengacu ke `blw_transaksi.id`), `created_at`
    - Mencegah satu order masuk dua kali ke batch aktif yang sama (`unique(['batch_id', 'order_id'])`).
- [ ] Buat model `App\Models\PoBatch` & relasi `orders()` (`belongsToMany(Order::class, 'molaris_po_batch_orders', 'batch_id', 'order_id')`).

### B. Controller & Route Manajemen Batch
- [ ] Tambahkan endpoint di `AdminRecapController.php` (atau `AdminBatchController.php`):
  - `POST /admin/recap/batches` (`storeBatch`): menyimpan filter order saat ini (atau `order_ids` terpilih) menjadi record baru di `molaris_po_batches` + `molaris_po_batch_orders`.
  - `GET /admin/batches` (`batches`): menampilkan daftar semua batch PO yang pernah dibuat beserta status & ringkasan angkanya.
  - `GET /admin/batches/{id}` (`showBatch`): melihat rincian SKU & order di dalam batch tersebut, plus link langsung ke **PDF Distributor** & **PDF Packing Per Client** khusus batch tersebut.
  - `PATCH /admin/batches/{id}/status` (`updateBatchStatus`): mengubah status batch (`ordered_to_supplier` $\rightarrow$ `arrived` $\rightarrow$ `distributing` $\rightarrow$ `completed`) dengan opsi **sinkronkan status order** di dalam batch tersebut secara otomatis.

### C. Tampilan UI (`Admin/Recap.tsx` & `Admin/Batches.tsx`)
- [ ] Di `/admin/recap`: tambahkan tombol **"Simpan sebagai Batch PO"** (membuka modal konfirmasi label batch, jadwal cut-off, ETA supplier, dan target distribusi).
- [ ] Tambahkan tab/halaman **Riwayat Batch PO** (`/admin/batches` atau tab ke-3 di `/admin/recap`) yang menampilkan:
  - Daftar seluruh batch yang pernah dibuat (`Batch Code`, `Label`, `Periode`, `Jumlah Order & Qty`, `Estimasi Modal`, `Status Batch`, `Tanggal Dibuat`).
  - Aksi cepat per batch: **Update Status Batch**, **Buka PDF PO Distributor**, **Buka PDF Packing Per Client**.

---

## 4. Edit Sumber Gambar: Fetch URL ke WebP & Google Image Search

Tujuan: Memudahkan admin mencari dan mengganti foto produk langsung dari modal Edit Produk (`/admin/products`) menggunakan **Google Custom Search JSON API** atau **paste URL gambar**, lalu menyimpannya sebagai `.webp` lokal (bukan hotlink eksternal).

### A. Konfigurasi Environment & `config/services.php`
- [ ] Pastikan variabel berikut terpasang di `.env` (server/lokal, **jangan** commit key asli ke Git):
  - `GOOGLE_SEARCH_KEY` (Google Custom Search API Key)
  - `GOOGLE_CX` (Programmable Search Engine ID)
- [ ] Tambahkan konfigurasi di `config/services.php`:
  ```php
  'google_search' => [
      'key' => env('GOOGLE_SEARCH_KEY', ''),
      'cx' => env('GOOGLE_CX', ''),
  ],
  ```

### B. Backend Endpoint (`AdminController.php` & `routes/web.php`)
- [ ] `GET /admin/products/search-images?q=...` (`searchProductImages`):
  - Memanggil `https://www.googleapis.com/customsearch/v1` dengan parameter `key`, `cx`, `q`, `searchType=image`, `num=8`, `safe=active`.
  - Mengembalikan daftar `{ title, link, thumbnailLink, contextLink }` ke modal Admin Produk.
- [ ] `POST /admin/products/{id}/fetch-image` (atau di `updateProduct` / `storeProduct`):
  - Menerima `image_url` eksternal (hasil klik dari Google Image Search atau paste URL manual).
  - Mengunduh gambar di server Laravel (validasi `image/*`), mengonversi ke `.webp` via `ImageService::saveBinaryAsWebp()`, lalu menyimpan path `/storage/products/...webp` ke `blw_produk_inventory.tautan_gambar`.
  - *(Opsional)* Jika digabung dengan **Modul 1 (Canvas Watermark)**, frontend dapat memuat gambar terpilih ke `<canvas>` terlebih dahulu (lewat proxy endpoint backend agar bebas CORS) sebelum disimpan sebagai `.webp` ber-watermark.

### C. UI di Modal Admin Produk (`resources/js/Pages/Admin/Products.tsx`)
- [ ] Tambahkan tombol **"Cari Gambar (Google)"** di sebelah input *Nama Alat* / *Tautan Gambar* (default query otomatis terisi `nama + merek + "dental"`).
- [ ] Tampilkan grid 6–8 thumbnail hasil pencarian di dalam modal; klik salah satu untuk mengisi preview / langsung simpan ke WebP lokal.
- [ ] Tambahkan opsi **"Ambil dari URL & Simpan WebP"** jika admin hanya ingin paste URL gambar dari website distributor/pabrik.

---

## Urutan Eksekusi yang Disarankan
1. **Tahap 1 (Tercepat & berdampak langsung):** PDF Packing Per Client (`/admin/recap/pdf-packing`) — langsung memudahkan proses *repacking*.
2. **Tahap 2:** List & Riwayat Batch PO (`molaris_po_batches`) — agar semua batch PO terdokumentasi rapi.
3. **Tahap 3:** Edit Sumber Gambar (Fetch URL $\rightarrow$ WebP + Google Custom Search API).
4. **Tahap 4:** Template Watermark Canvas (`imageWatermark.ts` + Settings WM) — untuk branding foto produk baru dan *re-brand* foto katalog secara bertahap.
