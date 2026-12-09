import React from 'react';
import { HeartHandshake, Leaf, Scale, Store, TrendingUp } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { computePlatformImpact } from '../../services/impactService';
import { formatIDR, formatWeightKg } from '../../utils/formatters';
import { DemoDataBanner } from '../../components/shared/DemoDataBanner';
import { KPICard } from '../../components/shared/KPICard';

export const ImpactPage: React.FC = () => {
  const { db } = useApp();
  const impact = computePlatformImpact(db);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
      <div className="max-w-3xl">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#228B57]">
          Sustainability & Triple Bottom Line
        </span>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#172B2A]">
          Dampak Nyata yang Dihitung Secara Jujur & Terverifikasi
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#6B7280] leading-relaxed">
          LASTBITE mencatat berat dan jumlah paket makanan hanya dari transaksi yang benar-benar
          selesai diambil (Completed) serta donasi yang tercatat tersalurkan. Kami tidak mengklaim
          angka pengurangan emisi karbon (CO₂) tanpa metodologi penghitungan yang valid.
        </p>
      </div>

      <DemoDataBanner />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          label="Total Paket Terselamatkan"
          value={`${impact.totalPacksRescued} paket`}
          subtext={`${impact.orderPacksRescued} transaksi + ${impact.donationPacksRescued} donasi`}
          icon={<Leaf className="h-5 w-5" />}
        />
        <KPICard
          label="Berat Makanan Tersalurkan"
          value={formatWeightKg(impact.totalWeightGrams)}
          subtext="Berbasis berat aktual tiap produk"
          icon={<Scale className="h-5 w-5" />}
        />
        <KPICard
          label="Nilai Ekonomi Tersalurkan"
          value={formatIDR(impact.economicValueIdr)}
          subtext="Nilai transaksi & estimasi donasi demo"
          icon={<TrendingUp className="h-5 w-5" />}
          accent="orange"
        />
        <KPICard
          label="Penghematan Konsumen"
          value={formatIDR(impact.customerSavingsIdr)}
          subtext="Selisih harga normal vs harga surplus"
          icon={<HeartHandshake className="h-5 w-5" />}
          accent="navy"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {[
          {
            sdg: 'SDG 12',
            title: 'Responsible Consumption & Production',
            desc: 'Target utama 12.3: mengurangi timbulan sampah makanan di tingkat ritel dan konsumen melalui pemanfaatan stok surplus yang masih aman.',
          },
          {
            sdg: 'SDG 2',
            title: 'Zero Hunger (Dukungan Akses)',
            desc: 'Menyediakan alternatif makanan lebih terjangkau bagi mahasiswa/pekerja dan kanal donasi mitra sosial (bukan pengganti program ketahanan pangan).',
          },
          {
            sdg: 'SDG 13',
            title: 'Climate Action (Potensial)',
            desc: 'Mengurangi potensi sampah organik dari pangan yang terbuang; penghitungan dampak emisi memerlukan metodologi lanjutan yang tervalidasi.',
          },
        ].map((item) => (
          <div
            key={item.sdg}
            className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-soft"
          >
            <span className="inline-block rounded-lg bg-[#EAF5ED] px-3 py-1 text-xs font-extrabold text-[#176B45]">
              {item.sdg}
            </span>
            <h3 className="mt-3 text-base font-extrabold text-[#172B2A]">{item.title}</h3>
            <p className="mt-2 text-xs text-[#6B7280] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#172B2A]">
          <Store className="h-5 w-5 text-[#176B45]" />
          Konteks Riset & Rujukan Proposal BMC
        </div>
        <ul className="mt-3 list-disc pl-5 space-y-1.5 text-xs text-[#6B7280] leading-relaxed">
          <li>
            <strong>Kajian Bappenas (2021):</strong> Estimasi timbulan food loss & waste Indonesia
            (2000–2019) sebesar 23–48 juta ton/tahun (115–184 kg/kapita/tahun) dengan kerugian
            ekonomi Rp213–551 triliun/tahun. Merupakan konteks makro, bukan ukuran pasar langsung.
          </li>
          <li>
            <strong>Fokus Uji Coba Denpasar:</strong> Rujukan awal BPS Provinsi Bali mencatat 1.447
            restoran dan sekitar 762.500 penduduk di Kota Denpasar sebagai konteks ekosistem pilot.
          </li>
        </ul>
      </div>
    </div>
  );
};
