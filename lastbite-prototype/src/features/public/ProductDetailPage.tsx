import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Clock,
  MapPin,
  Package,
  Scale,
  ShoppingBag,
  Store,
  ThermometerSnowflake,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import {
  calcDiscountPercent,
  formatDateTime,
  formatIDR,
  formatTimeWITA,
} from '../../utils/formatters';
import { isProductOrderable } from '../../services/productService';
import { CountdownBadge } from '../../components/shared/CountdownBadge';
import { FoodSafetyNotice } from '../../components/shared/FoodSafetyNotice';
import { CheckoutModal } from '../../components/shared/CheckoutModal';
import { Badge, getProductStatusBadge } from '../../components/ui/Badge';

export const ProductDetailPage: React.FC = () => {
  const { productId } = useParams();
  const { db } = useApp();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const product = db.products.find((p) => p.id === productId);
  const merchant = product ? db.merchants.find((m) => m.id === product.merchantId) : undefined;
  const category = product ? db.categories.find((c) => c.id === product.categoryId) : undefined;

  if (!product || !merchant) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="text-2xl font-extrabold text-[#172B2A]">Produk tidak ditemukan</h2>
        <Link
          to="/explore"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#228B57] px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Explore Food
        </Link>
      </div>
    );
  }

  const discount = calcDiscountPercent(product.originalPrice, product.surplusPrice);
  const orderable = isProductOrderable(product);
  const statusInfo = getProductStatusBadge(product.status);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B7280] hover:text-[#176B45]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Explore Food
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-12">
        {/* Left image & merchant card */}
        <div className="lg:col-span-6 space-y-5">
          <div className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-soft">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="absolute left-4 top-4 flex items-center gap-2">
              {discount > 0 && (
                <span className="rounded-full bg-[#F4A340] px-3 py-1 text-sm font-extrabold text-[#172B2A]">
                  Hemat {discount}%
                </span>
              )}
              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
            </div>
            <div className="absolute bottom-4 left-4">
              <CountdownBadge targetIso={product.pickupEndAt} />
            </div>
          </div>

          <Link
            to={`/merchant/${merchant.id}`}
            className="flex items-center gap-4 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-soft hover:border-[#228B57] transition"
          >
            <img
              src={merchant.logoUrl}
              alt={merchant.storeName}
              className="h-14 w-14 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Store className="h-4 w-4 text-[#176B45]" />
                <p className="truncate font-extrabold text-[#172B2A]">{merchant.storeName}</p>
              </div>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-[#6B7280]">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{merchant.address}</span>
              </p>
              <p className="mt-1 text-xs font-semibold text-[#228B57]">
                Lihat profil toko & produk lainnya →
              </p>
            </div>
          </Link>
        </div>

        {/* Right product details */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-soft space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#228B57]">
                {category?.name || 'Surplus Food'}
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#172B2A]">
                {product.name}
              </h1>
              <p className="mt-3 text-sm text-[#6B7280] leading-relaxed">{product.description}</p>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-[#F8FAF7] p-4 border border-gray-100">
              <div>
                <p className="text-xs text-[#6B7280]">Harga Surplus</p>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-3xl font-extrabold text-[#176B45]">
                    {formatIDR(product.surplusPrice)}
                  </span>
                  <span className="text-sm text-gray-400 line-through">
                    {formatIDR(product.originalPrice)}
                  </span>
                </div>
              </div>
              <div className="flex gap-4 text-xs">
                <div className="text-center">
                  <p className="text-[#6B7280]">Stok Tersisa</p>
                  <p className="mt-0.5 text-base font-extrabold text-[#172B2A] flex items-center justify-center gap-1">
                    <Package className="h-4 w-4 text-[#228B57]" />
                    {product.stock}
                  </p>
                </div>
                <div className="text-center border-l border-gray-200 pl-4">
                  <p className="text-[#6B7280]">Berat Tercatat</p>
                  <p className="mt-0.5 text-base font-extrabold text-[#172B2A] flex items-center justify-center gap-1">
                    <Scale className="h-4 w-4 text-[#228B57]" />
                    {product.weightGrams} g
                  </p>
                </div>
              </div>
            </div>

            {/* Pickup & Safety Grid */}
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-gray-200/80 p-3.5">
                <p className="flex items-center gap-1.5 font-bold text-[#172B2A]">
                  <Clock className="h-4 w-4 text-[#176B45]" />
                  Jadwal Pengambilan
                </p>
                <p className="mt-1 text-[#6B7280]">
                  {formatTimeWITA(product.pickupStartAt)} – {formatTimeWITA(product.pickupEndAt)}
                </p>
              </div>
              <div className="rounded-xl border border-gray-200/80 p-3.5">
                <p className="flex items-center gap-1.5 font-bold text-[#172B2A]">
                  <CalendarClock className="h-4 w-4 text-[#176B45]" />
                  Produksi & Batas Konsumsi
                </p>
                <p className="mt-1 text-[#6B7280]">{product.productionInfo}</p>
                <p className="mt-0.5 font-semibold text-[#172B2A]">
                  Baik dikonsumsi sebelum: {formatDateTime(product.consumptionLimitAt)}
                </p>
              </div>
              <div className="rounded-xl border border-gray-200/80 p-3.5">
                <p className="flex items-center gap-1.5 font-bold text-[#172B2A]">
                  <AlertTriangle className="h-4 w-4 text-[#F4A340]" />
                  Informasi Alergen
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {product.allergens.map((al) => (
                    <span
                      key={al}
                      className="rounded-md bg-orange-50 border border-orange-200 px-2 py-0.5 text-[11px] font-semibold text-orange-800"
                    >
                      {al}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-gray-200/80 p-3.5">
                <p className="flex items-center gap-1.5 font-bold text-[#172B2A]">
                  <ThermometerSnowflake className="h-4 w-4 text-[#228B57]" />
                  Instruksi Penyimpanan
                </p>
                <p className="mt-1 text-[#6B7280] leading-relaxed">{product.storageInstructions}</p>
              </div>
            </div>

            <button
              disabled={!orderable}
              onClick={() => setCheckoutOpen(true)}
              className={`flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 text-base font-extrabold transition ${
                orderable
                  ? 'bg-[#228B57] text-white shadow-sm hover:bg-[#176B45]'
                  : 'cursor-not-allowed bg-gray-200 text-gray-500'
              }`}
            >
              <ShoppingBag className="h-5 w-5" />
              {orderable
                ? 'Order Now (Simulasi Checkout)'
                : product.stock <= 0
                ? 'Stok Habis — Tidak Dapat Dipesan'
                : 'Melewati Batas Waktu — Tidak Dapat Dipesan'}
            </button>
          </div>

          <FoodSafetyNotice />
        </div>
      </div>

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        product={product}
        merchant={merchant}
      />
    </div>
  );
};
