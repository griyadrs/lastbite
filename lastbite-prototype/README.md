# LASTBITE — Rescue Food. Save More.

Website prototype interaktif **two-sided food rescue marketplace** untuk presentasi kompetisi **Business Model Canvas (BMC)** dengan skenario uji coba wilayah **Kota Denpasar, Bali**.

---

## 1. Instalasi & Menjalankan Project (Lokal / WebStorm)

### Prasyarat
- **Node.js** versi 18+ (`node -v`)
- **npm** versi 9+ (`npm -v`)

### Langkah Menjalankan
```bash
# 1. Ekstrak folder lastbite-prototype dan masuk ke direktori
cd lastbite-prototype

# 2. Instal dependensi
npm install

# 3. Jalankan development server
npm run dev
```
Aplikasi akan terbuka di `http://localhost:5173`.

### Validasi Build Produksi & TypeScript
```bash
npm run typecheck
npm run build
```

---

## 2. Akun Demo & Quick Role Switcher

Tersedia **BMC PROTOTYPE DEMO Bar** di bagian paling atas website agar juri atau presenter dapat berpindah peran dalam 1 klik (`Public | Customer | Merchant | Admin`) serta tombol **Reset Demo** untuk mengembalikan seluruh data ke kondisi awal.

| Role | Nama Akun Demo | Email Demo | Akses Utama |
| :--- | :--- | :--- | :--- |
| **Customer** | I Made Adi (Denpasar Barat) | `customer@lastbite.demo` | Explore, Checkout, DEMO Payment, QR/Kode Pickup, My Orders, My Impact, Ulasan |
| **Merchant** | Local Bakery Denpasar (Renon) | `merchant@lastbite.demo` | Dashboard KPI, Product CRUD & Stok, Orders, Verifikasi Pickup, Revenue (12%), Surplus Analytics |
| **Admin** | Admin LASTBITE Denpasar | `admin@lastbite.demo` | Overview GMV & Komisi, Verifikasi Merchant, Moderasi Produk, Keluhan, Impact Analytics, Konfigurasi BMC |

---

## 3. Panduan Demonstrasi 3 Skenario Kompetisi BMC

### Skenario 1 — Customer Experience
1. Buka **Homepage** → klik **Explore Food**.
2. Cari makanan surplus (misalnya *"Croissant"* atau filter area **Renon**).
3. Klik salah satu produk → periksa **informasi keamanan pangan** (waktu produksi, batas konsumsi, alergen, penyimpanan, dan live countdown).
4. Klik **Order Now (Simulasi Checkout)** → pilih jumlah paket & metode **DEMO PAYMENT (E-Wallet)** → klik **Bayar Sekarang**.
5. Stok produk berkurang otomatis dan muncul **Kode & QR Pengambilan** unik (salin kode tersebut).

### Skenario 2 — Merchant Experience
1. Klik **Merchant** pada bar demo di atas (masuk sebagai *Local Bakery Denpasar*).
2. Lihat KPI pada **Overview**, lalu coba tambah produk di **Add Surplus Food** (dengan validasi harga/stok/keamanan pangan).
3. Masuk ke menu **Pickup Verification** → tempel kode pickup dari Skenario 1 (atau klik kode antrean aktif seperti `LB-7392-CR`).
4. Klik **Verifikasi & Selesaikan Pesanan** → status berubah menjadi `COMPLETED` dan kode terkunci (tidak bisa dipakai dua kali).
5. Buka menu **Revenue** untuk menunjukkan **Gross Sales**, potongan **Komisi LASTBITE 12%**, dan **Net Merchant Revenue**.
6. Buka **Surplus Analytics** untuk menampilkan grafik pola surplus harian & rekomendasi *Rule-Based Insights*.

### Skenario 3 — Admin Experience
1. Klik **Admin** pada bar demo di atas.
2. Tunjukkan KPI platform pada **Overview** (GMV, Komisi, Berat Makanan Terselamatkan yang sudah otomatis ter-update dari Skenario 2).
3. Buka menu **Merchants** → klik **Approve** pada *Warung Roti Nusantara* (status `PENDING`).
4. Buka **Orders & Transactions** dan **Impact Analytics** untuk menunjukkan transparansi pencatatan dampak.
5. (Opsional) Buka **Platform Settings** untuk mengubah tarif komisi atau tarif langganan Premium secara dinamis.

---

## 4. Struktur Arsitektur Aplikasi

```text
src/
├── config/          # Asumsi model bisnis BMC yang dapat dikonfigurasi (komisi 12%, Rp99k/bln, koordinat Denpasar)
├── types/           # Skema TypeScript untuk seluruh 15 entitas inti
├── data/            # Seed data realistis wilayah Denpasar dengan timestamp relatif untuk live countdown
├── repositories/    # Abstraksi penyimpanan localStorage (siap diganti API backend Laravel/MySQL)
├── services/        # Business logic murni terpisah dari UI (product, order, pickup, revenue, impact, analytics, donation, admin, notification)
├── contexts/        # State management terpusat, sesi demo, dan toast queue
├── hooks/           # Real-time countdown hook berbasis waktu perangkat
├── components/      # UI Kit reusable, layout responsif, QR SVG lokal, RBAC ProtectedRoute, CheckoutModal
└── features/        # Halaman Public, Auth, Customer, Merchant, Admin, dan Modul Inovasi
```

---

## 5. Daftar Fitur Berfungsi Penuh vs Simulasi Prototype

### Berfungsi Interaktif End-to-End (Tersimpan di `localStorage`)
- Public Website lengkap (Homepage, Explore multi-filter & sort, Product Detail, Merchant Detail, How It Works, Impact, Become a Partner).
- Role-Based Access Control (RBAC) — rute `/customer`, `/merchant`, dan `/admin` dilindungi `ProtectedRoute` (blokir 403 lintas role).
- Checkout, validasi stok anti-overselling, pengurangan stok atomik saat bayar, pembatalan dengan pengembalian stok otomatis (*restock*).
- Kode pickup unik + SVG QR generator + verifikasi single-use (mencegah satu kode menyelesaikan pesanan dua kali).
- Perhitungan konsisten **Subtotal**, **Komisi Platform (default 12%)**, dan **Net Merchant Revenue** di seluruh dashboard.
- Product CRUD lengkap dengan validasi harga surplus, stok non-negatif, field keamanan pangan wajib, dan auto-expire berbasis waktu perangkat.
- Verifikasi Merchant (Approve/Reject/Suspend), moderasi produk, manajemen user, dan penanganan laporan keluhan.
- Pencatatan *Impact Records* ketat dari pesanan `COMPLETED` dan donasi `DISTRIBUTED` tanpa klaim emisi CO₂ yang belum tervalidasi.
- Sistem Notifikasi internal (toast + notification center dengan status unread).

### Berbasis Simulasi / Demo (Diberi Label Eksplisit di UI)
- **DEMO PAYMENT:** Simulasi E-Wallet, Bank Transfer, dan Cash at Pickup (tidak memproses uang asli atau payment gateway eksternal).
- **Nearby Food Discovery:** Peta skematik kawasan Denpasar dan kalkulasi jarak Haversine dari titik acuan demo (tanpa API peta berbayar atau pelacakan GPS real-time).
- **Food Donation Channel:** Daftar lembaga mitra sosial dan status penyaluran demo (bukan distribusi aktual).
- **Surplus Analytics:** Analisis deskriptif & rekomendasi berbasis aturan (*Rule-Based Insights*) dari data historis demo, bukan model Machine Learning produksi.
- **Persistensi Data:** Disimpan di `localStorage` browser lokal melalui `storageRepository.ts`.
