import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, CheckCircle2, Info, Lightbulb, Sparkles } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { computeSurplusAnalytics } from '../../services/surplusAnalyticsService';
import { DemoDataBanner } from '../../components/shared/DemoDataBanner';

export const SurplusInsightsPanel: React.FC<{ merchantId?: string }> = ({ merchantId }) => {
  const { db } = useApp();
  const analytics = computeSurplusAnalytics(db, merchantId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-xs font-extrabold text-orange-800">
            <Sparkles className="h-3.5 w-3.5 text-[#F4A340]" />
            Rule-Based Insights / Prototype Analytics
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-[#172B2A]">
            Surplus Pattern & Inventory Insights
          </h2>
          <p className="text-xs text-[#6B7280]">
            Analisis deskriptif berbasis aturan dari data historis produksi, penjualan normal, dan sisa surplus.
          </p>
        </div>
      </div>

      <DemoDataBanner
        compact
        label="CATATAN TRANSPARANSI PROTOTYPE: Modul ini menggunakan analisis deskriptif dan rekomendasi berbasis aturan (Rule-Based Insights) pada dataset historis demo, bukan model machine learning prediktif yang sudah dilatih di produksi."
      />

      {/* Summary Highlights */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-soft">
          <p className="text-xs font-semibold text-[#6B7280]">Hari dengan Surplus Tertinggi</p>
          <p className="mt-1 text-2xl font-extrabold text-[#172B2A]">
            {analytics.highestSurplusDay?.day || '-'}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            {analytics.highestSurplusDay?.surplusListed || 0} paket surplus tercatat
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-soft">
          <p className="text-xs font-semibold text-[#6B7280]">Penjualan Surplus Terbaik</p>
          <p className="mt-1 text-lg font-extrabold text-[#176B45] truncate">
            {analytics.bestSellingSurplus?.name || '-'}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            Sell-through {analytics.bestSellingSurplus?.sellThroughPct || 0}% ({analytics.bestSellingSurplus?.sold || 0} terjual)
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-soft">
          <p className="text-xs font-semibold text-[#6B7280]">Pickup Completion Rate</p>
          <p className="mt-1 text-2xl font-extrabold text-[#228B57]">
            {analytics.pickupCompletionRate}%
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">Target internal pilot: ≥ 90%</p>
        </div>
      </div>

      {/* Historical Bar Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-gray-200 bg-white p-5 shadow-soft">
          <h3 className="text-sm font-extrabold text-[#172B2A]">
            Pola Historis Produksi vs Surplus per Hari (Unit Demo)
          </h3>
          <p className="text-xs text-[#6B7280] mb-4">
            Perbandingan stok terjual normal, stok masuk LASTBITE, dan surplus terserap
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.dailyLogs}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="soldNormal" name="Terjual Normal" fill="#172B2A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="surplusListed" name="Surplus Ditayangkan" fill="#F4A340" radius={[4, 4, 0, 0]} />
                <Bar dataKey="surplusSold" name="Surplus Terjual" fill="#228B57" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Orders by Category Chart */}
        <div className="lg:col-span-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-soft">
          <h3 className="text-sm font-extrabold text-[#172B2A]">Pesanan Surplus per Kategori</h3>
          <p className="text-xs text-[#6B7280] mb-4">Jumlah paket dipesan berdasarkan kategori produk</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.categoryBreakdown} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                <YAxis dataKey="category" type="category" width={115} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="packs" name="Paket Dipesan" fill="#176B45" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Rule-Based Recommendations */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-soft space-y-4">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-[#F4A340]" />
          <h3 className="text-sm font-extrabold text-[#172B2A]">
            Rekomendasi Pengelolaan Stok Berbasis Aturan (Rule-Based)
          </h3>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {analytics.insights.map((ins) => (
            <div
              key={ins.id}
              className="rounded-xl border border-gray-200/80 bg-[#F8FAF7] p-4 space-y-2"
            >
              <div className="flex items-start gap-2">
                {ins.severity === 'warning' && (
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#F4A340] mt-0.5" />
                )}
                {ins.severity === 'positive' && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#228B57] mt-0.5" />
                )}
                {ins.severity === 'info' && (
                  <Info className="h-4 w-4 shrink-0 text-blue-600 mt-0.5" />
                )}
                <p className="text-xs font-extrabold text-[#172B2A]">{ins.title}</p>
              </div>
              <p className="text-xs text-[#6B7280]">{ins.detail}</p>
              <p className="rounded-lg bg-white border border-gray-100 p-2.5 text-xs font-medium text-[#176B45]">
                <strong>Saran:</strong> {ins.recommendation}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
