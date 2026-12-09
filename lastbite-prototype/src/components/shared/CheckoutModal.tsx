import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  ShieldAlert,
  Smartphone,
  X,
} from 'lucide-react';
import { MerchantProfile, Order, PaymentMethod, Product } from '../../types/entities';
import { useApp } from '../../contexts/AppContext';
import { createOrderAndCheckout } from '../../services/orderService';
import { formatIDR, formatTimeWITA } from '../../utils/formatters';
import { QRCodeSvg } from './QRCodeSvg';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  product: Product;
  merchant: MerchantProfile;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  onClose,
  product,
  merchant,
}) => {
  const { db, currentUser, commitDb, addToast, switchDemoRole } = useApp();
  const navigate = useNavigate();

  const [quantity, setQuantity] = useState(1);
  const [pickupSlot, setPickupSlot] = useState(
    `${formatTimeWITA(product.pickupStartAt)} – ${formatTimeWITA(product.pickupEndAt)}`
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('EWALLET_DEMO');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  if (!open) return null;

  const subtotal = product.surplusPrice * quantity;
  const savings = (product.originalPrice - product.surplusPrice) * quantity;
  const commissionPreview = Math.round(subtotal * db.config.commissionRate);

  const handleCheckout = (payNow: boolean) => {
    setError(null);
    if (!currentUser || currentUser.role !== 'CUSTOMER') {
      setError('Silakan masuk sebagai akun Customer terlebih dahulu untuk melakukan pemesanan.');
      return;
    }

    const res = createOrderAndCheckout(
      db,
      {
        customerId: currentUser.id,
        productId: product.id,
        quantity,
        selectedPickupSlot: pickupSlot,
        paymentMethod,
        notes,
      },
      payNow
    );

    if (res.error || !res.order) {
      setError(res.error || 'Terjadi kesalahan saat memproses pesanan.');
      return;
    }

    commitDb(res.db);
    if (payNow) {
      setCompletedOrder(res.order);
      addToast({
        type: 'success',
        title: 'Pembayaran Demo Berhasil!',
        description: `Kode Pickup: ${res.order.pickupCode}`,
      });
    } else {
      addToast({
        type: 'info',
        title: 'Pesanan Disimpan (Pending Payment)',
        description: 'Anda dapat melanjutkan simulasi pembayaran di halaman My Orders.',
      });
      onClose();
      navigate('/customer/orders');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B2A]/60 p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-gray-100 overflow-hidden my-8">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 bg-[#F8FAF7]">
          <div>
            <span className="inline-block rounded-md bg-[#F4A340] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#172B2A]">
              DEMO PAYMENT CHECKOUT
            </span>
            <h3 className="mt-1 text-lg font-extrabold text-[#172B2A]">
              {completedOrder ? 'Pesanan Terkonfirmasi!' : 'Konfirmasi Pemesanan'}
            </h3>
          </div>
          <button
            onClick={() => {
              setCompletedOrder(null);
              onClose();
            }}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-200/60 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {completedOrder ? (
          <div className="p-6 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF5ED] text-[#176B45]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <p className="text-sm text-[#6B7280]">No. Pesanan: {completedOrder.orderNumber}</p>
              <p className="text-lg font-extrabold text-[#172B2A]">{product.name} × {quantity}</p>
              <p className="text-xs text-[#6B7280] mt-1">
                Ambil di <span className="font-semibold text-[#172B2A]">{merchant.storeName}</span> ({completedOrder.selectedPickupSlot})
              </p>
            </div>

            {completedOrder.pickupCode && (
              <div className="rounded-2xl border border-[#C5E4CE] bg-[#EAF5ED]/60 p-5 flex flex-col items-center gap-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#176B45]">
                  Kode & QR Pengambilan (Tunjukkan ke Merchant)
                </p>
                <QRCodeSvg value={completedOrder.pickupCode} size={156} />
                <div className="rounded-xl bg-white px-5 py-2 border border-[#C5E4CE] text-2xl font-black tracking-widest text-[#172B2A]">
                  {completedOrder.pickupCode}
                </div>
                <p className="text-[11px] text-[#6B7280]">
                  Kode hanya berlaku satu kali verifikasi di kasir merchant.
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                onClick={() => {
                  setCompletedOrder(null);
                  onClose();
                  navigate('/customer/orders');
                }}
                className="flex-1 rounded-xl bg-[#228B57] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#176B45]"
              >
                Lihat di My Orders
              </button>
              <button
                onClick={() => {
                  setCompletedOrder(null);
                  onClose();
                }}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-[#172B2A] hover:bg-gray-50"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            {(!currentUser || currentUser.role !== 'CUSTOMER') && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-center justify-between gap-3">
                <span>Anda harus login sebagai <strong>Customer</strong> untuk memesan.</span>
                <button
                  onClick={() => switchDemoRole('CUSTOMER')}
                  className="shrink-0 rounded-lg bg-[#228B57] px-3 py-1.5 font-bold text-white hover:bg-[#176B45]"
                >
                  Masuk Demo Customer
                </button>
              </div>
            )}

            <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-[#F8FAF7] p-3">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-16 w-16 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-[#172B2A]">{product.name}</p>
                <p className="text-xs text-[#6B7280]">{merchant.storeName} • {merchant.area}</p>
                <p className="mt-1 text-sm font-extrabold text-[#176B45]">
                  {formatIDR(product.surplusPrice)}{' '}
                  <span className="text-xs font-normal text-gray-400 line-through">
                    {formatIDR(product.originalPrice)}
                  </span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#172B2A] mb-1.5">
                  Jumlah Paket (Maks {product.stock})
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="h-10 w-10 rounded-xl border border-gray-200 font-bold text-lg hover:bg-gray-50"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={product.stock}
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.min(product.stock, Math.max(1, Number(e.target.value) || 1)))
                    }
                    className="h-10 w-16 rounded-xl border border-gray-200 text-center font-bold text-[#172B2A]"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="h-10 w-10 rounded-xl border border-gray-200 font-bold text-lg hover:bg-gray-50"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#172B2A] mb-1.5">
                  Jadwal Pengambilan
                </label>
                <select
                  value={pickupSlot}
                  onChange={(e) => setPickupSlot(e.target.value)}
                  className="h-10 w-full rounded-xl border border-gray-200 px-3 text-xs font-semibold text-[#172B2A] bg-white"
                >
                  <option value={`${formatTimeWITA(product.pickupStartAt)} – ${formatTimeWITA(product.pickupEndAt)}`}>
                    Sesuai Jendela ({formatTimeWITA(product.pickupStartAt)} – {formatTimeWITA(product.pickupEndAt)})
                  </option>
                  <option value="Segera (Dalam 30 menit ke depan)">Segera (Dalam 30 menit)</option>
                  <option value="Menjelang batas akhir pickup">Menjelang batas akhir pickup</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172B2A] mb-2">
                Metode Pembayaran Simulasi (DEMO PAYMENT)
              </label>
              <div className="grid gap-2">
                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                    paymentMethod === 'EWALLET_DEMO'
                      ? 'border-[#228B57] bg-[#EAF5ED]/60'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'EWALLET_DEMO'}
                    onChange={() => setPaymentMethod('EWALLET_DEMO')}
                  />
                  <Smartphone className="h-4 w-4 text-[#176B45]" />
                  <div className="text-xs">
                    <p className="font-bold text-[#172B2A]">Simulated E-Wallet (DEMO)</p>
                    <p className="text-[#6B7280]">Konfirmasi instan simulasi QRIS / E-Wallet</p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                    paymentMethod === 'BANK_TRANSFER_DEMO'
                      ? 'border-[#228B57] bg-[#EAF5ED]/60'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'BANK_TRANSFER_DEMO'}
                    onChange={() => setPaymentMethod('BANK_TRANSFER_DEMO')}
                  />
                  <CreditCard className="h-4 w-4 text-[#176B45]" />
                  <div className="text-xs">
                    <p className="font-bold text-[#172B2A]">Simulated Bank Transfer (DEMO)</p>
                    <p className="text-[#6B7280]">Virtual Account simulasi tanpa transaksi uang asli</p>
                  </div>
                </label>

                {db.config.allowCashAtPickup && (
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                      paymentMethod === 'CASH_AT_PICKUP_DEMO'
                        ? 'border-[#228B57] bg-[#EAF5ED]/60'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'CASH_AT_PICKUP_DEMO'}
                      onChange={() => setPaymentMethod('CASH_AT_PICKUP_DEMO')}
                    />
                    <Banknote className="h-4 w-4 text-[#176B45]" />
                    <div className="text-xs">
                      <p className="font-bold text-[#172B2A]">Cash at Pickup (Konfigurasi Demo)</p>
                      <p className="text-[#6B7280]">Bayar di kasir saat verifikasi kode pickup</p>
                    </div>
                  </label>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172B2A] mb-1">Catatan (Opsional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Bawa tas belanja sendiri"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm focus:border-[#228B57] focus:outline-none"
              />
            </div>

            <div className="rounded-xl bg-[#F8FAF7] border border-gray-200/80 p-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6B7280]">
                <span>Subtotal ({quantity} paket)</span>
                <span className="font-semibold text-[#172B2A]">{formatIDR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#228B57]">
                <span>Estimasi Penghematan Anda</span>
                <span className="font-bold">{formatIDR(savings)}</span>
              </div>
              <div className="flex justify-between text-[#6B7280] text-[11px] pt-1 border-t border-gray-200/70">
                <span>Transparansi BMC: Komisi Platform ({Math.round(db.config.commissionRate * 100)}%)</span>
                <span>{formatIDR(commissionPreview)} (dipotong dari sisi merchant)</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-extrabold text-[#172B2A]">
                <span>Total Bayar (DEMO)</span>
                <span className="text-[#176B45]">{formatIDR(subtotal)}</span>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => handleCheckout(true)}
                className="flex-1 rounded-xl bg-[#228B57] px-4 py-3 text-sm font-extrabold text-white hover:bg-[#176B45]"
              >
                Bayar Sekarang (DEMO PAYMENT)
              </button>
              <button
                type="button"
                onClick={() => handleCheckout(false)}
                className="rounded-xl border border-gray-200 px-4 py-3 text-xs font-bold text-[#172B2A] hover:bg-gray-50"
              >
                Simpan Pending
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
