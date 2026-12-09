import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Package, Sparkles, Store } from 'lucide-react';
import { MerchantProfile, Product } from '../../types/entities';
import { calcDiscountPercent, formatIDR, formatTimeWITA } from '../../utils/formatters';
import { isProductOrderable } from '../../services/productService';
import { CountdownBadge } from './CountdownBadge';
import { Badge, getProductStatusBadge } from '../ui/Badge';

interface ProductCardProps {
  product: Product;
  merchant?: MerchantProfile;
  categoryName?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, merchant, categoryName }) => {
  const discount = calcDiscountPercent(product.originalPrice, product.surplusPrice);
  const orderable = isProductOrderable(product);
  const statusInfo = getProductStatusBadge(product.status);

  return (
    <div
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-soft transition hover:shadow-card ${
        orderable ? 'border-gray-200/80' : 'border-gray-200 opacity-80'
      }`}
    >
      <Link to={`/product/${product.id}`} className="relative block aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition duration-300 ${
            orderable ? 'group-hover:scale-105' : 'grayscale-[40%]'
          }`}
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-[#F4A340] px-2.5 py-1 text-xs font-extrabold text-[#172B2A] shadow-sm">
              -{discount}%
            </span>
          )}
          {product.isPromoted && orderable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#176B45] shadow-sm">
              <Sparkles className="h-3 w-3 text-[#F4A340]" />
              Promoted
            </span>
          )}
        </div>
        <div className="absolute bottom-3 left-3">
          <CountdownBadge targetIso={product.pickupEndAt} />
        </div>
        {!orderable && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#172B2A]/45">
            <span className="rounded-xl bg-white px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#172B2A] shadow">
              {statusInfo.label}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280]">
          <span className="font-semibold text-[#228B57]">{categoryName || 'Surplus Food'}</span>
          {orderable && product.stock <= 3 ? (
            <Badge variant="orange">Sisa {product.stock} paket!</Badge>
          ) : (
            <span className="inline-flex items-center gap-1">
              <Package className="h-3.5 w-3.5" />
              Stok: {product.stock}
            </span>
          )}
        </div>

        <Link
          to={`/product/${product.id}`}
          className="mt-1.5 line-clamp-1 text-base font-bold text-[#172B2A] hover:text-[#176B45]"
        >
          {product.name}
        </Link>

        {merchant && (
          <Link
            to={`/merchant/${merchant.id}`}
            className="mt-1 flex items-center gap-1.5 text-xs text-[#6B7280] hover:text-[#176B45]"
          >
            <Store className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate font-medium">{merchant.storeName}</span>
            <span>•</span>
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{merchant.area}</span>
          </Link>
        )}

        <div className="mt-2.5 text-xs text-[#6B7280]">
          Pickup: <span className="font-semibold text-[#172B2A]">{formatTimeWITA(product.pickupStartAt)} – {formatTimeWITA(product.pickupEndAt)}</span>
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-gray-100 pt-3.5">
          <div>
            <p className="text-xs text-[#6B7280] line-through">{formatIDR(product.originalPrice)}</p>
            <p className="text-lg font-extrabold text-[#176B45]">{formatIDR(product.surplusPrice)}</p>
          </div>
          <Link
            to={`/product/${product.id}`}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              orderable
                ? 'bg-[#228B57] text-white hover:bg-[#176B45]'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {orderable ? 'Lihat & Pesan' : 'Detail'}
          </Link>
        </div>
      </div>
    </div>
  );
};
