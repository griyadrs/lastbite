import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, ExternalLink, MapPin, Navigation, Store } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { DENPASAR_REFERENCE_POINTS } from '../../config/platformConfig';
import { formatIDR, haversineDistanceKm } from '../../utils/formatters';
import { isProductOrderable } from '../../services/productService';
import { DemoDataBanner } from '../../components/shared/DemoDataBanner';

export const NearbyDiscoveryPage: React.FC = () => {
  const { db } = useApp();
  const [refPointId, setRefPointId] = useState(DENPASAR_REFERENCE_POINTS[0].id);
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>('mrc_1');

  const refPoint =
    DENPASAR_REFERENCE_POINTS.find((r) => r.id === refPointId) || DENPASAR_REFERENCE_POINTS[0];

  const merchantsWithDistance = useMemo(() => {
    return db.merchants
      .filter((m) => m.verificationStatus === 'APPROVED')
      .map((m) => {
        const distanceKm = haversineDistanceKm(refPoint.lat, refPoint.lng, m.lat, m.lng);
        const availableProducts = db.products.filter(
          (p) => p.merchantId === m.id && isProductOrderable(p)
        );
        return { merchant: m, distanceKm, availableProducts };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [db.merchants, db.products, refPoint]);

  const activeEntry =
    merchantsWithDistance.find((x) => x.merchant.id === selectedMerchantId) ||
    merchantsWithDistance[0];

  // Normalize lat/lng to a clean visual Denpasar map box
  const projectToMap = (lat: number, lng: number) => {
    const minLat = -8.715;
    const maxLat = -8.63;
    const minLng = 115.19;
    const maxLng = 115.275;
    const x = Math.min(92, Math.max(8, ((lng - minLng) / (maxLng - minLng)) * 100));
    const y = Math.min(90, Math.max(10, ((maxLat - lat) / (maxLat - minLat)) * 100));
    return { x, y };
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#228B57]">
            Inovasi • Nearby Food Discovery
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#172B2A]">
            Peta Lokasi Mitra Surplus Denpasar
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Estimasi jarak dihitung dari titik referensi kawasan Denpasar (simulasi tanpa pelacakan GPS real-time).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-[#176B45]" />
          <select
            value={refPointId}
            onChange={(e) => setRefPointId(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-[#172B2A]"
          >
            {DENPASAR_REFERENCE_POINTS.map((pt) => (
              <option key={pt.id} value={pt.id}>
                Titik Acuan: {pt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <DemoDataBanner
        compact
        label="Peta interaktif ini menggunakan koordinat demo wilayah Kota Denpasar tanpa API peta berbayar dan tidak melacak lokasi perangkat pengguna secara real-time."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Stylized Interactive Denpasar Map */}
        <div className="lg:col-span-7 rounded-3xl border border-gray-200 bg-white p-5 shadow-soft">
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="font-bold text-[#172B2A]">Peta Skematik Kawasan Denpasar (Demo)</span>
            <span className="text-[#6B7280]">Klik pin merchant untuk melihat stok</span>
          </div>

          <div className="relative h-[380px] w-full overflow-hidden rounded-2xl border border-[#C5E4CE] bg-gradient-to-br from-[#EAF5ED] via-[#F4FAF5] to-[#E6F2EC]">
            {/* Grid lines */}
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
                backgroundSize: '44px 44px',
              }}
            />

            {/* Area labels */}
            <span className="absolute left-[14%] top-[44%] text-[10px] font-bold uppercase tracking-widest text-[#176B45]/45">
              Teuku Umar
            </span>
            <span className="absolute left-[46%] top-[40%] text-[10px] font-bold uppercase tracking-widest text-[#176B45]/45">
              Renon
            </span>
            <span className="absolute left-[42%] top-[62%] text-[10px] font-bold uppercase tracking-widest text-[#176B45]/45">
              Panjer
            </span>
            <span className="absolute left-[74%] top-[64%] text-[10px] font-bold uppercase tracking-widest text-[#176B45]/45">
              Sanur
            </span>
            <span className="absolute left-[34%] top-[82%] text-[10px] font-bold uppercase tracking-widest text-[#176B45]/45">
              Sesetan
            </span>

            {/* Reference point marker */}
            {(() => {
              const pt = projectToMap(refPoint.lat, refPoint.lng);
              return (
                <div
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
                >
                  <div className="flex items-center gap-1 rounded-full bg-[#172B2A] px-2.5 py-1 text-[10px] font-bold text-white shadow">
                    <Navigation className="h-3 w-3 text-[#F4A340]" />
                    Titik Acuan
                  </div>
                </div>
              );
            })()}

            {/* Merchant Pins */}
            {merchantsWithDistance.map(({ merchant, distanceKm, availableProducts }) => {
              const pos = projectToMap(merchant.lat, merchant.lng);
              const isSelected = activeEntry?.merchant.id === merchant.id;
              return (
                <button
                  key={merchant.id}
                  onClick={() => setSelectedMerchantId(merchant.id)}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 transition z-20 ${
                    isSelected ? 'scale-110 z-30' : 'hover:scale-105'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-md border ${
                      isSelected
                        ? 'bg-[#176B45] text-white border-white'
                        : 'bg-white text-[#172B2A] border-[#228B57]/40'
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F4A340]" />
                    <span className="max-w-[120px] truncate">{merchant.storeName}</span>
                    <span className="rounded-full bg-black/10 px-1.5 text-[10px]">
                      {availableProducts.length}
                    </span>
                  </div>
                  <span className="mt-0.5 block text-[10px] font-bold text-[#172B2A] bg-white/85 rounded px-1">
                    {distanceKm} km
                  </span>
                </button>
              );
            })}
          </div>

          {activeEntry && (
            <div className="mt-4 rounded-2xl border border-[#C5E4CE] bg-[#EAF5ED]/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-extrabold text-[#172B2A]">{activeEntry.merchant.storeName}</p>
                  <p className="text-xs text-[#6B7280]">
                    {activeEntry.merchant.address} • Estimasi {activeEntry.distanceKm} km dari titik acuan
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/merchant/${activeEntry.merchant.id}`}
                    className="rounded-xl bg-[#228B57] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#176B45]"
                  >
                    Buka Toko
                  </Link>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${activeEntry.merchant.lat},${activeEntry.merchant.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-bold text-[#172B2A] hover:bg-gray-50"
                  >
                    Arahkan Peta
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
              {activeEntry.availableProducts.length > 0 && (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {activeEntry.availableProducts.map((p) => (
                    <Link
                      key={p.id}
                      to={`/product/${p.id}`}
                      className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-gray-200 hover:border-[#228B57] text-xs"
                    >
                      <span className="truncate font-bold text-[#172B2A]">{p.name}</span>
                      <span className="ml-2 shrink-0 font-extrabold text-[#176B45]">
                        {formatIDR(p.surplusPrice)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Merchant List sorted by distance */}
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#6B7280]">
            Daftar Mitra Terdekat ({merchantsWithDistance.length})
          </h2>
          {merchantsWithDistance.map(({ merchant, distanceKm, availableProducts }) => (
            <div
              key={merchant.id}
              onClick={() => setSelectedMerchantId(merchant.id)}
              className={`cursor-pointer rounded-2xl border bg-white p-4 transition ${
                activeEntry?.merchant.id === merchant.id
                  ? 'border-[#228B57] ring-2 ring-[#228B57]/15 shadow-soft'
                  : 'border-gray-200/80 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={merchant.logoUrl}
                    alt={merchant.storeName}
                    className="h-12 w-12 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#172B2A]">{merchant.storeName}</p>
                    <p className="text-xs text-[#6B7280]">
                      {merchant.businessType} • {merchant.area}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#EAF5ED] px-2.5 py-1 text-xs font-extrabold text-[#176B45]">
                  {distanceKm} km
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-[#6B7280]">
                <span className="inline-flex items-center gap-1">
                  <Store className="h-3.5 w-3.5 text-[#228B57]" />
                  {availableProducts.length} produk surplus tersedia
                </span>
                <Link
                  to={`/merchant/${merchant.id}`}
                  className="font-bold text-[#176B45] hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  Lihat Produk →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
