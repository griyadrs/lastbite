import React, { useMemo, useState } from 'react';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { calcDiscountPercent } from '../../utils/formatters';
import { isProductOrderable } from '../../services/productService';
import { DENPASAR_AREAS } from '../../config/platformConfig';
import { ProductCard } from '../../components/shared/ProductCard';
import { EmptyState } from '../../components/shared/EmptyState';

type SortOption = 'newest' | 'lowest_price' | 'highest_discount';

export const ExplorePage: React.FC = () => {
  const { db } = useApp();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('ALL');
  const [merchantId, setMerchantId] = useState('ALL');
  const [area, setArea] = useState('ALL');
  const [maxPrice, setMaxPrice] = useState<string>('ALL');
  const [pickupFilter, setPickupFilter] = useState<'ALL' | 'URGENT_2H' | 'AVAILABLE_ONLY'>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const approvedMerchants = useMemo(
    () => db.merchants.filter((m) => m.verificationStatus === 'APPROVED'),
    [db.merchants]
  );

  const filteredProducts = useMemo(() => {
    const approvedIds = new Set(approvedMerchants.map((m) => m.id));
    const q = search.trim().toLowerCase();
    const now = Date.now();

    const list = db.products.filter((p) => {
      if (!approvedIds.has(p.merchantId)) return false;
      if (p.status === 'DISABLED_BY_ADMIN') return false;

      const merchant = approvedMerchants.find((m) => m.id === p.merchantId);
      if (q) {
        const matchName = p.name.toLowerCase().includes(q);
        const matchDesc = p.description.toLowerCase().includes(q);
        const matchMerchant = merchant?.storeName.toLowerCase().includes(q);
        const matchArea = merchant?.area.toLowerCase().includes(q);
        if (!matchName && !matchDesc && !matchMerchant && !matchArea) return false;
      }

      if (categoryId !== 'ALL' && p.categoryId !== categoryId) return false;
      if (merchantId !== 'ALL' && p.merchantId !== merchantId) return false;
      if (area !== 'ALL' && merchant?.area !== area) return false;
      if (maxPrice !== 'ALL' && p.surplusPrice > Number(maxPrice)) return false;

      if (pickupFilter === 'AVAILABLE_ONLY' && !isProductOrderable(p, now)) return false;
      if (pickupFilter === 'URGENT_2H') {
        const diffMs = new Date(p.pickupEndAt).getTime() - now;
        if (!isProductOrderable(p, now) || diffMs > 2 * 3_600_000) return false;
      }

      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'lowest_price') return a.surplusPrice - b.surplusPrice;
      if (sortBy === 'highest_discount') {
        return (
          calcDiscountPercent(b.originalPrice, b.surplusPrice) -
          calcDiscountPercent(a.originalPrice, a.surplusPrice)
        );
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [db.products, approvedMerchants, search, categoryId, merchantId, area, maxPrice, pickupFilter, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setCategoryId('ALL');
    setMerchantId('ALL');
    setArea('ALL');
    setMaxPrice('ALL');
    setPickupFilter('ALL');
    setSortBy('newest');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172B2A]">
            Explore Surplus Food
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Temukan paket makanan surplus berkualitas di Kota Denpasar sebelum batas waktu pengambilan berakhir.
          </p>
        </div>
        <p className="text-xs font-bold text-[#176B45] bg-[#EAF5ED] px-3 py-1.5 rounded-full self-start sm:self-auto">
          Menampilkan {filteredProducts.length} produk
        </p>
      </div>

      {/* Filter Panel */}
      <div className="mt-6 rounded-2xl border border-gray-200/80 bg-white p-4 sm:p-5 shadow-soft space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari croissant, meal box, bakery, Renon..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#228B57] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#172B2A]"
            >
              <option value="ALL">Semua Kategori</option>
              {db.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#172B2A]"
            >
              <option value="ALL">Semua Lokasi</option>
              {DENPASAR_AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#176B45]"
            >
              <option value="newest">Terbaru</option>
              <option value="lowest_price">Harga Terendah</option>
              <option value="highest_discount">Diskon Tertinggi</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-gray-100 pt-3.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6B7280]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter Tambahan:
          </span>

          <select
            value={merchantId}
            onChange={(e) => setMerchantId(e.target.value)}
            className="rounded-lg border border-gray-200 bg-[#F8FAF7] px-3 py-1.5 text-xs font-semibold text-[#172B2A]"
          >
            <option value="ALL">Semua Merchant</option>
            {approvedMerchants.map((m) => (
              <option key={m.id} value={m.id}>
                {m.storeName}
              </option>
            ))}
          </select>

          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="rounded-lg border border-gray-200 bg-[#F8FAF7] px-3 py-1.5 text-xs font-semibold text-[#172B2A]"
          >
            <option value="ALL">Semua Harga</option>
            <option value="20000">Maks Rp20.000</option>
            <option value="25000">Maks Rp25.000</option>
            <option value="30000">Maks Rp30.000</option>
          </select>

          <select
            value={pickupFilter}
            onChange={(e) =>
              setPickupFilter(e.target.value as 'ALL' | 'URGENT_2H' | 'AVAILABLE_ONLY')
            }
            className="rounded-lg border border-gray-200 bg-[#F8FAF7] px-3 py-1.5 text-xs font-semibold text-[#172B2A]"
          >
            <option value="ALL">Semua Status & Pickup</option>
            <option value="AVAILABLE_ONLY">Hanya Bisa Dipesan Sekarang</option>
            <option value="URGENT_2H">Last Call (&lt; 2 Jam)</option>
          </select>

          <button
            onClick={resetFilters}
            className="ml-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#6B7280] hover:bg-gray-100 hover:text-[#172B2A]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filter
          </button>
        </div>
      </div>

      {/* Product Grid */}
      <div className="mt-7">
        {filteredProducts.length === 0 ? (
          <EmptyState
            title="Tidak ada makanan surplus yang cocok"
            description="Coba ubah kata kunci pencarian, perluas rentang harga, atau pilih lokasi Denpasar lainnya."
            action={
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-2 rounded-xl bg-[#228B57] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#176B45]"
              >
                <Filter className="h-4 w-4" />
                Tampilkan Semua Produk
              </button>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                merchant={db.merchants.find((m) => m.id === product.merchantId)}
                categoryName={db.categories.find((c) => c.id === product.categoryId)?.name}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
