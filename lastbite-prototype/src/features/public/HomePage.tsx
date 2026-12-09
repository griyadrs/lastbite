import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  Leaf,
  MapPin,
  PackageCheck,
  Search,
  ShoppingBag,
  Star,
  Store,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { computePlatformImpact } from '../../services/impactService';
import { isProductOrderable } from '../../services/productService';
import { formatWeightKg } from '../../utils/formatters';
import { ProductCard } from '../../components/shared/ProductCard';
import { DemoDataBanner } from '../../components/shared/DemoDataBanner';

export const HomePage: React.FC = () => {
  const { db } = useApp();
  const impact = computePlatformImpact(db);

  const featuredProducts = db.products
    .filter((p) => {
      const m = db.merchants.find((mer) => mer.id === p.merchantId);
      return m?.verificationStatus === 'APPROVED' && isProductOrderable(p);
    })
    .sort((a, b) => Number(b.isPromoted) - Number(a.isPromoted))
    .slice(0, 6);

  const approvedMerchants = db.merchants
    .filter((m) => m.verificationStatus === 'APPROVED')
    .slice(0, 5);

  const getMerchantRating = (merchantId: string) => {
    const revs = db.reviews.filter((r) => r.merchantId === merchantId);
    if (revs.length === 0) return '4.8';
    return (revs.reduce((s, r) => s + r.rating, 0) / revs.length).toFixed(1);
  };

  return (
    <div className="bg-[#F8FAF7]">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-gray-200/70 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C5E4CE] bg-[#EAF5ED] px-3.5 py-1.5 text-xs font-bold text-[#176B45]">
                <Leaf className="h-3.5 w-3.5" />
                <span>Pilot Uji Coba Kota Denpasar, Bali • Food Rescue Marketplace</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#172B2A] sm:text-5xl lg:text-[3.25rem] leading-[1.12]">
                Good Food Deserves{' '}
                <span className="text-[#176B45]">Another Chance.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#6B7280] leading-relaxed max-w-xl">
                Discover affordable surplus food from local businesses while helping reduce food
                waste. Selamatkan makanan layak konsumsi dari bakery, kafe, restoran, dan UMKM
                kuliner Denpasar dengan harga hemat hingga 55%.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#228B57] px-6 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#176B45]"
                >
                  Explore Food
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/partner"
                  className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3.5 text-sm font-extrabold text-[#172B2A] transition hover:bg-gray-50"
                >
                  Become a Partner
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#6B7280]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#228B57]" />
                  Ambil langsung di toko (Self-Pickup)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#228B57]" />
                  Informasi alergen & batas konsumsi jelas
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden border border-gray-200/80 bg-[#EAF5ED] shadow-card">
                <img
                  src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85"
                  alt="Makanan surplus bakery segar di LASTBITE"
                  className="h-[340px] sm:h-[420px] w-full object-cover"
                />
                <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 backdrop-blur p-4 shadow-lg border border-gray-100">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <span className="inline-block rounded-md bg-[#F4A340]/20 px-2 py-0.5 text-[11px] font-extrabold text-[#B45309]">
                        CONTOH PENYELAMATAN HARIAN
                      </span>
                      <p className="mt-1 text-sm font-bold text-[#172B2A]">
                        Bakery Surprise Box — Local Bakery Renon
                      </p>
                      <p className="text-xs text-[#6B7280]">Hemat 55% • Pickup sore hari</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-gray-400 line-through">Rp55.000</p>
                      <p className="text-lg font-extrabold text-[#176B45]">Rp25.000</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Statistics (DEMO) */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <DemoDataBanner compact />
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-soft">
            <p className="text-xs font-bold uppercase tracking-wide text-[#6B7280]">
              Meals Rescued (Demo)
            </p>
            <p className="mt-2 text-3xl font-extrabold text-[#176B45]">
              {impact.totalPacksRescued}
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">Paket selesai diambil & didonasikan</p>
          </div>
          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-soft">
            <p className="text-xs font-bold uppercase tracking-wide text-[#6B7280]">
              Food Saved (Demo)
            </p>
            <p className="mt-2 text-3xl font-extrabold text-[#176B45]">
              {formatWeightKg(impact.totalWeightGrams)}
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">Berdasarkan berat aktual transaksi selesai</p>
          </div>
          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-soft">
            <p className="text-xs font-bold uppercase tracking-wide text-[#6B7280]">
              Partner Merchants
            </p>
            <p className="mt-2 text-3xl font-extrabold text-[#172B2A]">
              {impact.activeMerchantsCount}
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">Mitra terverifikasi di Denpasar</p>
          </div>
          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-soft">
            <p className="text-xs font-bold uppercase tracking-wide text-[#6B7280]">
              Total Transactions
            </p>
            <p className="mt-2 text-3xl font-extrabold text-[#172B2A]">
              {db.orders.length}
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">
              {impact.completedOrdersCount} selesai • terhubung live
            </p>
          </div>
        </div>
      </section>

      {/* Featured Surplus Food */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#228B57]">
              Tersedia Hari Ini di Denpasar
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#172B2A]">
              Featured Surplus Food
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#176B45] hover:underline"
          >
            Lihat semua makanan surplus
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              merchant={db.merchants.find((m) => m.id === product.merchantId)}
              categoryName={db.categories.find((c) => c.id === product.categoryId)?.name}
            />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-gray-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#228B57]">
              Alur Sederhana
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#172B2A]">
              How LASTBITE Works
            </h2>
            <p className="mt-2 text-sm text-[#6B7280]">
              Tiga langkah cepat menyelamatkan makanan berlebih yang masih segar dan layak dikonsumsi.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Discover',
                desc: 'Temukan makanan surplus dari bakery, kafe, restoran, dan UMKM terdekat di Kota Denpasar lengkap dengan stok dan batas waktu.',
                icon: <Search className="h-6 w-6" />,
              },
              {
                step: '02',
                title: 'Order',
                desc: 'Pesan paket pilihan dengan harga khusus (hemat 40–55%), selesaikan pembayaran simulasi, dan terima kode/QR pengambilan unik.',
                icon: <ShoppingBag className="h-6 w-6" />,
              },
              {
                step: '03',
                title: 'Pickup',
                desc: 'Datang ke lokasi merchant sesuai jadwal pickup, tunjukkan kode/QR untuk verifikasi kasir, lalu nikmati makanan Anda.',
                icon: <PackageCheck className="h-6 w-6" />,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-gray-200/80 bg-[#F8FAF7] p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF5ED] text-[#176B45]">
                    {item.icon}
                  </div>
                  <span className="text-2xl font-black text-[#228B57]/25">{item.step}</span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-[#172B2A]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#6B7280] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Merchants */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#228B57]">
              Jaringan Mitra Pilot Denpasar
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#172B2A]">
              Featured Merchants
            </h2>
          </div>
          <Link
            to="/nearby"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#176B45] hover:underline"
          >
            Lihat peta kawasan Denpasar
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {approvedMerchants.map((merchant) => {
            const activeCount = db.products.filter(
              (p) => p.merchantId === merchant.id && isProductOrderable(p)
            ).length;
            return (
              <Link
                key={merchant.id}
                to={`/merchant/${merchant.id}`}
                className="group rounded-2xl border border-gray-200/80 bg-white p-4 shadow-soft transition hover:border-[#228B57] hover:shadow-card"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={merchant.logoUrl}
                    alt={merchant.storeName}
                    className="h-12 w-12 rounded-xl object-cover border border-gray-100"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#172B2A] group-hover:text-[#176B45]">
                      {merchant.storeName}
                    </p>
                    <p className="text-xs text-[#6B7280]">{merchant.businessType}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-[#6B7280]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#228B57]" />
                    {merchant.area}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#172B2A]">
                    <Star className="h-3.5 w-3.5 fill-[#F4A340] text-[#F4A340]" />
                    {getMerchantRating(merchant.id)}
                  </span>
                </div>
                <p className="mt-2.5 rounded-lg bg-[#EAF5ED] px-2.5 py-1 text-center text-[11px] font-bold text-[#176B45]">
                  {activeCount} paket tersedia
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Triple Bottom Line Impact Section */}
      <section className="border-t border-gray-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#228B57]">
                Triple Bottom Line & SDGs
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172B2A]">
                Dampak Ekonomi, Sosial, dan Lingkungan yang Terukur
              </h2>
              <p className="text-sm text-[#6B7280] leading-relaxed">
                Mengacu pada kajian Bappenas (2021), timbulan food loss & waste Indonesia diperkirakan
                mencapai 23–48 juta ton per tahun. LASTBITE hadir di level ritel dan UMKM kuliner
                sebagai solusi konkret yang menguntungkan semua pihak.
              </p>
              <Link
                to="/impact"
                className="inline-flex items-center gap-2 rounded-xl bg-[#EAF5ED] px-5 py-2.5 text-sm font-bold text-[#176B45] hover:bg-[#d7ecd9]"
              >
                Pelajari Metodologi Dampak
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-gray-200/80 bg-[#F8FAF7] p-5">
                <TrendingUp className="h-6 w-6 text-[#176B45]" />
                <h3 className="mt-3 font-extrabold text-[#172B2A]">Profit (Ekonomi)</h3>
                <p className="mt-1.5 text-xs text-[#6B7280] leading-relaxed">
                  Merchant memulihkan pendapatan dari stok surplus. Model two-sided marketplace dengan asumsi komisi {Math.round(db.config.commissionRate * 100)}% per transaksi berhasil.
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200/80 bg-[#F8FAF7] p-5">
                <HeartHandshake className="h-6 w-6 text-[#F4A340]" />
                <h3 className="mt-3 font-extrabold text-[#172B2A]">People (Sosial)</h3>
                <p className="mt-1.5 text-xs text-[#6B7280] leading-relaxed">
                  Mahasiswa, pekerja, dan rumah tangga mengakses makanan berkualitas lebih hemat, serta jalur donasi aman untuk lembaga sosial.
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200/80 bg-[#F8FAF7] p-5">
                <Leaf className="h-6 w-6 text-[#228B57]" />
                <h3 className="mt-3 font-extrabold text-[#172B2A]">Planet (Lingkungan)</h3>
                <p className="mt-1.5 text-xs text-[#6B7280] leading-relaxed">
                  Mendukung SDG 12 (Responsible Consumption & Production) dengan mencatat berat aktual makanan yang berhasil diselamatkan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl bg-[#176B45] px-6 py-12 text-center text-white sm:px-12 shadow-card">
          <Store className="mx-auto h-10 w-10 text-[#F4A340]" />
          <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold">
            Siap Mengubah Surplus Menjadi Nilai Tambah?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-white/85 leading-relaxed">
            Bergabunglah sebagai mitra merchant pilot di Denpasar tanpa biaya pendaftaran awal, atau mulai jelajahi penawaran makanan surplus hari ini.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/partner"
              className="rounded-xl bg-[#F4A340] px-6 py-3 text-sm font-extrabold text-[#172B2A] hover:bg-[#e5932f]"
            >
              Daftar Sebagai Mitra Merchant
            </Link>
            <Link
              to="/explore"
              className="rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-extrabold text-white hover:bg-white/20"
            >
              Jelajahi Makanan Surplus
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
