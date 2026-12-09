import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, QrCode, Search, ShieldCheck, Store, Wallet } from 'lucide-react';
import { FoodSafetyNotice } from '../../components/shared/FoodSafetyNotice';

export const HowItWorksPage: React.FC = () => (
  <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-12">
    <div className="text-center max-w-2xl mx-auto">
      <span className="text-xs font-extrabold uppercase tracking-wider text-[#228B57]">
        Cara Kerja Platform
      </span>
      <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#172B2A]">
        Dari Surplus Usaha Menjadi Solusi Hemat & Berkelanjutan
      </h1>
      <p className="mt-3 text-sm sm:text-base text-[#6B7280]">
        LASTBITE dirancang untuk menyederhanakan penjualan makanan berlebih yang masih aman dan
        layak dikonsumsi melalui pengambilan langsung di lokasi merchant.
      </p>
    </div>

    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-3xl border border-gray-200/80 bg-white p-7 shadow-soft space-y-5">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF5ED] px-3 py-1 text-xs font-bold text-[#176B45]">
          <Search className="h-3.5 w-3.5" /> Untuk Konsumen
        </span>
        <ol className="space-y-4 text-sm text-[#172B2A]">
          {[
            'Jelajahi penawaran makanan surplus harian di sekitar Denpasar.',
            'Periksa deskripsi, harga diskon, informasi alergen, dan jadwal pickup.',
            'Pesan jumlah paket yang diinginkan dan lakukan pembayaran simulasi.',
            'Terima Kode & QR Pengambilan unik langsung di halaman My Orders.',
            'Datang ke toko sesuai jam pickup, verifikasi kode di kasir, dan berikan ulasan.',
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#228B57] text-xs font-bold text-white">
                {i + 1}
              </span>
              <span className="text-[#6B7280] leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
        <Link
          to="/explore"
          className="inline-block rounded-xl bg-[#228B57] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#176B45]"
        >
          Mulai Explore Food
        </Link>
      </div>

      <div className="rounded-3xl border border-gray-200/80 bg-white p-7 shadow-soft space-y-5">
        <span className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-800">
          <Store className="h-3.5 w-3.5" /> Untuk Mitra Merchant
        </span>
        <ol className="space-y-4 text-sm text-[#172B2A]">
          {[
            'Daftar gratis sebagai mitra dan tunggu verifikasi standar operasional oleh admin.',
            'Unggah produk surplus beserta stok, harga khusus, informasi produksi, dan alergen.',
            'Terima notifikasi pesanan masuk — stok otomatis berkurang saat dibayar.',
            'Verifikasi kode atau QR pelanggan di halaman Pickup Verification.',
            'Pantau pendapatan bersih (setelah komisi 12% asumsi BMC) dan analitik pola surplus.',
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#172B2A] text-xs font-bold text-white">
                {i + 1}
              </span>
              <span className="text-[#6B7280] leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
        <Link
          to="/partner"
          className="inline-block rounded-xl bg-[#172B2A] px-5 py-2.5 text-sm font-bold text-white hover:bg-black"
        >
          Daftar Mitra Merchant
        </Link>
      </div>
    </div>

    <div className="grid gap-4 sm:grid-cols-3">
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <Wallet className="h-6 w-6 text-[#176B45]" />
        <h3 className="mt-3 font-bold text-[#172B2A]">Model Komisi Transparan</h3>
        <p className="mt-1 text-xs text-[#6B7280]">
          Komisi platform (asumsi 12%) hanya dikenakan pada transaksi yang benar-benar berhasil.
        </p>
      </div>
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <QrCode className="h-6 w-6 text-[#176B45]" />
        <h3 className="mt-3 font-bold text-[#172B2A]">Verifikasi Single-Use</h3>
        <p className="mt-1 text-xs text-[#6B7280]">
          Setiap kode pickup hanya berlaku sekali untuk mencegah pengambilan ganda.
        </p>
      </div>
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <ShieldCheck className="h-6 w-6 text-[#176B45]" />
        <h3 className="mt-3 font-bold text-[#172B2A]">Auto-Expire Keamanan</h3>
        <p className="mt-1 text-xs text-[#6B7280]">
          Produk yang melewati batas waktu penjualan otomatis terkunci dan tidak dapat dipesan.
        </p>
      </div>
    </div>

    <FoodSafetyNotice />
  </div>
);
