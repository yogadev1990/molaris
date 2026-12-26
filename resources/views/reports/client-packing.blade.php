<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Slip Packing &amp; Distribusi Client — {{ $store['nama'] ?? 'Molaris' }}</title>
    <style>
        @page { size: A4; margin: 12mm; }
        * { box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
            color: #0f172a;
            background: #f1f5f9;
            margin: 0;
            padding: 20px;
            font-size: 12px;
            line-height: 1.45;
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
        .slip {
            max-width: 210mm;
            margin: 0 auto 20px;
            background: #ffffff;
            padding: 24px 28px;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            page-break-after: always;
        }
        .slip:last-of-type {
            page-break-after: auto;
        }
        .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 10px;
            margin-bottom: 14px;
        }
        .brand h1 { margin: 0; font-size: 18px; }
        .brand p { margin: 2px 0 0; font-size: 11px; color: #475569; }
        .meta { text-align: right; font-size: 11px; }
        .meta .tag {
            display: inline-block;
            background: #0f172a;
            color: #fff;
            padding: 3px 8px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 0.04em;
        }
        .buyer-box {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            padding: 10px 12px;
            margin-bottom: 14px;
            font-size: 11.5px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
        }
        th, td {
            border: 1px solid #cbd5e1;
            padding: 7px 8px;
            text-align: left;
            vertical-align: middle;
        }
        th {
            background: #f1f5f9;
            font-size: 10.5px;
            text-transform: uppercase;
            color: #334155;
        }
        .center { text-align: center; }
        .num { text-align: right; white-space: nowrap; }
        .chk {
            display: inline-block;
            width: 14px;
            height: 14px;
            border: 1.5px solid #334155;
            border-radius: 2px;
        }
        .footer {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            border-top: 1px dashed #cbd5e1;
            padding-top: 12px;
            font-size: 11px;
        }
        .qc-box {
            text-align: center;
            min-width: 160px;
        }
        .qc-line {
            border-bottom: 1px solid #64748b;
            height: 36px;
            margin-bottom: 4px;
        }
        @media print {
            body { background: #fff; padding: 0; }
            .toolbar { display: none; }
            .slip { border: none; border-radius: 0; margin: 0; padding: 0; max-width: none; }
        }
    </style>
</head>
<body>
    <div class="toolbar">
        <div>
            <a href="/admin/recap" class="btn btn-outline">&larr; Kembali ke Rekap Admin</a>
            <span style="margin-left: 10px; font-size: 12px; color: #475569;">
                Total Slip: <strong>{{ $distributionRows->count() }} Client</strong> (1 Halaman = 1 Client)
            </span>
        </div>
        <button type="button" onclick="window.print()" class="btn">Cetak / Simpan sebagai PDF</button>
    </div>

    @forelse($distributionRows as $slipIdx => $row)
        @php
            $statusMap = [0 => 'Belum Bayar', 1 => 'Diproses (Lunas)', 2 => 'Dikirim', 3 => 'Selesai', 4 => 'Batal'];
            $slipQty = collect($row['items'])->sum('jumlah');
        @endphp
        <div class="slip">
            <div class="header">
                <div class="brand">
                    <h1>{{ strtoupper($store['nama'] ?? 'MOLARIS') }} — SLIP PACKING</h1>
                    <p>{{ $store['slogan'] ?? 'Dental Supply & Praktikum Kedokteran Gigi' }}</p>
                    @if(!empty($batch))
                        <p>Batch: <strong>{{ $batch }}</strong></p>
                    @endif
                </div>
                <div class="meta">
                    <div class="tag">PACKING LIST #{{ $slipIdx + 1 }}</div>
                    <div style="margin-top: 4px;">Invoice: <strong>{{ $row['invoice'] }}</strong></div>
                    <div>Order ID: {{ $row['orderid'] }}</div>
                    <div style="color: #64748b;">{{ $row['tgl'] }}</div>
                </div>
            </div>

            <div class="buyer-box">
                <div>
                    <div>Penerima: <strong>{{ $row['nama'] }}</strong></div>
                    <div>No. WhatsApp: <strong>{{ $row['no_wa'] }}</strong></div>
                    <div>Status Order: <strong>{{ $statusMap[$row['status']] ?? $row['status'] }}</strong></div>
                </div>
                <div>
                    <div>Pengiriman: <strong>{{ $row['kurir'] }}</strong></div>
                    <div>Lokasi / Alamat: <strong>{{ $row['lokasi'] ?: '-' }}</strong></div>
                    @if(!empty($row['catatan']))
                        <div>Catatan Pembeli: <strong>{{ $row['catatan'] }}</strong></div>
                    @endif
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th class="center" style="width: 32px;">No</th>
                        <th class="center" style="width: 44px;">Cek</th>
                        <th style="width: 90px;">Kode SKU</th>
                        <th>Nama Barang</th>
                        <th style="width: 110px;">Sistem</th>
                        <th class="center" style="width: 55px;">Qty</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($row['items'] as $idx => $it)
                        <tr>
                            <td class="center">{{ $idx + 1 }}</td>
                            <td class="center"><span class="chk"></span></td>
                            <td><strong>{{ $it['kode'] }}</strong></td>
                            <td>{{ $it['nama'] }}</td>
                            <td style="font-size: 11px;">{{ $it['sistem_pengadaan_label'] }}</td>
                            <td class="center"><strong>{{ $it['jumlah'] }}</strong></td>
                        </tr>
                    @endforeach
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="5" class="num"><strong>TOTAL ITEM DALAM PAKET</strong></td>
                        <td class="center"><strong>{{ $slipQty }} pcs</strong></td>
                    </tr>
                </tfoot>
            </table>

            <div class="footer">
                <div>
                    <div>Total Pembayaran: <strong>Rp {{ number_format($row['total'], 0, ',', '.') }}</strong></div>
                    <div style="color: #64748b; margin-top: 2px;">Dicetak pada {{ $generatedAt }}</div>
                </div>
                <div class="qc-box">
                    <div class="qc-line"></div>
                    <div><strong>Paraf Packer / QC</strong></div>
                </div>
            </div>
        </div>
    @empty
        <div class="slip" style="text-align: center; padding: 40px; color: #64748b;">
            Tidak ada pesanan client pada filter periode ini.
        </div>
    @endforelse
</body>
</html>
