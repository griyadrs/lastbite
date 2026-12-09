import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, ShieldCheck, Star } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { ProductCard } from '../../components/shared/ProductCard';
import { EmptyState } from '../../components/shared/EmptyState';
import { formatDateTime } from '../../utils/formatters';

export const MerchantDetailPage: React.FC = () => {
  const { merchantId } = useParams();
  const { db } = useApp();

  const merchant = db.merchants.find((m) => m.id === merchantId);
  if (!merchant) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="text-2xl font-extrabold text-[#172B2A]">Merchant tidak ditemukan</h2>
        <Link to="/explore" className="mt-4 inline-block text-sm font-bold text-[#176B45]">
          ← Kembali ke Explore
        </Link>
      </div>
    );
  }

  const merchantProducts = db.products.filter(
    (p) => p.merchantId === merchant.id && p.status !== 'DISABLED_BY_ADMIN'
  );
  const reviews = db.reviews.filter((r) => r.merchantId === merchant.id);
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : 'Belum ada ulasan';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B7280] hover:text-[#176B45]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Marketplace
      </Link>

      {/* Store Header */}
      <div className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-soft">
        <div className="h-48 sm:h-60 w-full overflow-hidden bg-gray-100">
          <img
            src={merchant.coverUrl}
            alt={merchant.storeName}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <img
              src={merchant.logoUrl}
              alt={merchant.storeName}
              className="h-20 w-20 rounded-2xl border-4 border-white -mt-14 sm:-mt-16 object-cover shadow-md bg-white"
            />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-[#172B2A]">{merchant.storeName}</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF5ED] px-2.5 py-0.5 text-xs font-bold text-[#176B45]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {merchant.businessType}
                </span>
              </div>
              <p className="mt-2 text-sm text-[#6B7280] max-w-2xl">{merchant.description}</p>
            </div>
            <div className="rounded-2xl bg-[#F8FAF7] border border-gray-200 px-5 py-3 text-center shrink-0">
              <div className="flex items-center justify-center gap-1 text-lg font-extrabold text-[#172B2A]">
                <Star className="h-5 w-5 fill-[#F4A340] text-[#F4A340]" />
                {avgRating}
              </div>
              <p className="text-[11px] text-[#6B7280]">{reviews.length} ulasan demo</p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 border-t border-gray-100 pt-5 text-xs text-[#6B7280]">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#228B57]" />
              <span>
                <strong className="text-[#172B2A]">Alamat:</strong> {merchant.address}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#228B57]" />
              <span>
                <strong className="text-[#172B2A]">Jam Operasional:</strong> {merchant.operatingHours}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Merchant Surplus Products */}
      <section>
        <h2 className="text-xl font-extrabold text-[#172B2A]">
          Daftar Makanan Surplus ({merchantProducts.length})
        </h2>
        <div className="mt-4">
          {merchantProducts.length === 0 ? (
            <EmptyState
              title="Belum ada produk surplus aktif"
              description="Merchant ini belum menayangkan paket makanan surplus saat ini."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {merchantProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  merchant={merchant}
                  categoryName={db.categories.find((c) => c.id === p.categoryId)?.name}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Demo Reviews */}
      <section>
        <h2 className="text-xl font-extrabold text-[#172B2A]">Ulasan Pelanggan (Demo)</h2>
        {reviews.length === 0 ? (
          <p className="mt-2 text-sm text-[#6B7280]">Belum ada ulasan dari transaksi selesai.</p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {reviews.map((rev) => {
              const reviewer = db.users.find((u) => u.id === rev.customerId);
              return (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-soft"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-[#172B2A]">
                      {reviewer?.name || 'Pelanggan LASTBITE'}
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                      <Star className="h-3.5 w-3.5 fill-[#F4A340] text-[#F4A340]" />
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#6B7280]">{rev.comment}</p>
                  <p className="mt-2 text-[11px] text-gray-400">{formatDateTime(rev.createdAt)}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
