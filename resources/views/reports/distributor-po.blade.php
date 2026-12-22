<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Purchase Order Distributor — {{ $docNumber }}</title>
    <style>
        @page { size: A4; margin: 14mm; }
        * { box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
            color: #0f172a;
            background: #f1f5f9;
            margin: 0;
            padding: 24px;
            font-size: 12px;
            line-height: 1.45;
        }
        .sheet {
            max-width: 210mm;
            margin: 0 auto;
            background: #ffffff;
            padding: 28px 32px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
        }
        .toolbar {
            max-width: 210mm;
            margin: 0 auto 14px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
        }
        .btn {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: #0284c7;
            color: #fff;
            border: none;
            padding: 9px 16px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
        }
        .btn-outline {
            background: #fff;
            color: #334155;
            border: 1px solid #cbd5e1;
        }
        .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 14px;
            margin-bottom: 16px;
        }
        .brand h1 {
            margin: 0;
            font-size: 20px;
            letter-spacing: -0.02em;
        }
        .brand p {
            margin: 2px 0 0;
            color: #475569;
            font-size: 11px;
        }
        .doc-meta {
            text-align: right;
        }
        .doc-meta .badge {
            display: inline-block;
            background: #0f172a;
            color: #fff;
            padding: 4px 10px;
            border-radius: 4px;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.04em;
        }
        .doc-meta p {
            margin: 4px 0 0;
            font-size: 11px;
            color: #475569;
        }
        .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
            margin-bottom: 16px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            padding: 12px 14px;
            font-size: 11px;
        }
        .info-grid strong { color: #0f172a; }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 18px;
        }
        th, td {
            border: 1px solid #cbd5e1;
            padding: 7px 8px;
            text-align: left;
            vertical-align: top;
        }
        th {
            background: #f1f5f9;
            font-size: 10.5px;
            text-transform: uppercase;
            letter-spacing: 0.03em;
            color: #334155;
        }
        .num { text-align: right; white-space: nowrap; }
        .center { text-align: center; }
        tfoot td {
            background: #f8fafc;
            font-weight: 700;
        }
        .signatures {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 32px;
            margin-top: 28px;
            text-align: center;
            font-size: 11px;
        }
        .sig-box {
            padding-top: 56px;
            border-bottom: 1px solid #64748b;
            width: 75%;
            margin: 0 auto 6px;
        }
        @media print {
            body { background: #fff; padding: 0; }
            .toolbar { display: none; }
            .sheet { border: none; border-radius: 0; padding: 0; max-width: none; }
        }
    </style>
</head>
<body>
    <div class="toolbar">
        <a href="/admin/recap" class="btn btn-outline">&larr; Kembali ke Rekap Admin</a>
        <button type="button" onclick="window.print()" class="btn">Cetak / Simpan sebagai PDF</button>
    </div>

    <div class="sheet">
        <div class="header">
            <div class="brand">
                <h1>{{ strtoupper($store['nama'] ?? 'MOLARIS') }}</h1>
                <p>{{ $store['slogan'] ?? 'Dental Supply & Praktikum Kedokteran Gigi' }}</p>
                @if(!empty($store['alamat']))
                    <p>{{ $store['alamat'] }}</p>
                @endif
                <p>
                    @if(!empty($store['wasap'])) WA: {{ $store['wasap'] }} @endif
                    @if(!empty($store['email'])) &bull; Email: {{ $store['email'] }} @endif
                </p>
            </div>
            <div class="doc-meta">
                <div class="badge">PURCHASE ORDER / REKAP DISTRIBUTOR</div>
                <p>No. Dokumen: <strong>{{ $docNumber }}</strong></p>
                <p>Dicetak: {{ $generatedAt }}</p>
            </div>
        </div>

        <div class="info-grid">
            <div>
                <div>Periode Pesanan: <strong>{{ $filters['dari'] }} s/d {{ $filters['sampai'] }}</strong></div>
                <div>Sistem Pengadaan: <strong>{{ $filters['pengadaan'] !== '' ? strtoupper($filters['pengadaan']) : 'Semua Sistem' }}</strong></div>
                <div>Total Pesanan Pelanggan: <strong>{{ $totalOrders }} Order ({{ $supplierRows->count() }} SKU)</strong></div>
            </div>
            <div>
                <div>Batch / Keterangan: <strong>{{ $batch ?: '-' }}</strong></div>
                <div>Total Unit Diminta: <strong>{{ $totalQty }} pcs</strong></div>
                <div>Estimasi Nilai Belanja Supplier: <strong>Rp {{ number_format($totalModal, 0, ',', '.') }}</strong></div>
            </div>
        </div>

        <table>
            <thead>
                <tr>
                    <th class="center" style="width: 32px;">No</th>
                    <th style="width: 90px;">Kode SKU</th>
                    <th>Nama Barang</th>
                    <th>Merek &amp; Spesifikasi</th>
                    <th class="center" style="width: 60px;">Qty</th>
                    <th class="num" style="width: 105px;">Harga Modal</th>
                    <th class="num" style="width: 115px;">Subtotal</th>
                </tr>
            </thead>
            <tbody>
                @forelse($supplierRows as $idx => $row)
                    <tr>
                        <td class="center">{{ $idx + 1 }}</td>
                        <td><strong>{{ $row['kode'] }}</strong></td>
                        <td>
                            {{ $row['nama'] }}
                            <div style="font-size: 10px; color: #64748b;">{{ $row['sistem_pengadaan_label'] }}</div>
                        </td>
                        <td style="font-size: 11px; color: #334155;">
                            @if(!empty($row['merek'])) <strong>{{ $row['merek'] }}</strong><br> @endif
                            {{ $row['spesifikasi'] ?: '-' }}
                        </td>
                        <td class="center"><strong>{{ $row['total_qty'] }}</strong></td>
                        <td class="num">Rp {{ number_format($row['harga_beli'], 0, ',', '.') }}</td>
                        <td class="num">Rp {{ number_format($row['subtotal_beli'], 0, ',', '.') }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="7" class="center" style="padding: 24px; color: #64748b;">
                            Tidak ada item pada filter periode ini.
                        </td>
                    </tr>
                @endforelse
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="4" class="num">TOTAL KESELURUHAN</td>
                    <td class="center">{{ $totalQty }} pcs</td>
                    <td></td>
                    <td class="num">Rp {{ number_format($totalModal, 0, ',', '.') }}</td>
                </tr>
            </tfoot>
        </table>

        <div class="signatures">
            <div>
                <div>Disiapkan Oleh,</div>
                <div class="sig-box"></div>
                <div><strong>Admin {{ $store['nama'] ?? 'Molaris' }}</strong></div>
            </div>
            <div>
                <div>Diterima Oleh,</div>
                <div class="sig-box"></div>
                <div><strong>Pihak Supplier / Distributor</strong></div>
            </div>
        </div>
    </div>
</body>
</html>
