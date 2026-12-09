import React, { useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import {
  Compass,
  Flag,
  Leaf,
  Package,
  QrCode,
  Scale,
  Settings,
  ShoppingBag,
  Star,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { DashboardLayout, SidebarNavItem } from '../../components/layout/DashboardLayout';
import { KPICard } from '../../components/shared/KPICard';
import { ProductCard } from '../../components/shared/ProductCard';
import { DemoDataBanner } from '../../components/shared/DemoDataBanner';
import { EmptyState } from '../../components/shared/EmptyState';
import { QRCodeSvg } from '../../components/shared/QRCodeSvg';
import { Badge, getOrderStatusBadge } from '../../components/ui/Badge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { computeCustomerImpact } from '../../services/impactService';
import { isProductOrderable } from '../../services/productService';
import {
  cancelOrder,
  processDemoPayment,
  submitOrderReview,
} from '../../services/orderService';
import { createReport } from '../../services/adminService';
import { Order, OrderStatus, ReportCategory } from '../../types/entities';
import { formatDateTime, formatIDR, formatWeightKg } from '../../utils/formatters';

const CUSTOMER_NAV: SidebarNavItem[] = [
  { to: '/customer', label: 'Overview', icon: <ShoppingBag className="h-4 w-4" />, end: true },
  { to: '/explore', label: 'Explore Food', icon: <Compass className="h-4 w-4" /> },
  { to: '/customer/orders', label: 'My Orders', icon: <Package className="h-4 w-4" /> },
  { to: '/customer/impact', label: 'My Impact', icon: <Leaf className="h-4 w-4" /> },
  { to: '/customer/profile', label: 'Profile & Settings', icon: <User className="h-4 w-4" /> },
];

const CustomerOverview: React.FC = () => {
  const { db, currentUser } = useApp();
  if (!currentUser) return null;

  const myOrders = db.orders.filter((o) => o.customerId === currentUser.id);
  const impact = computeCustomerImpact(db, currentUser.id);
  const featured = db.products
    .filter((p) => isProductOrderable(p))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#176B45] p-6 text-white shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#F4A340]">
            Selamat Datang Kembali
          </p>
          <h2 className="mt-1 text-2xl font-extrabold">Halo, {currentUser.name}!</h2>
          <p className="mt-1 text-sm text-white/85">
            Siap menyelamatkan makanan surplus di sekitar {currentUser.area} hari ini?
          </p>
        </div>
        <Link
          to="/explore"
          className="shrink-0 rounded-xl bg-[#F4A340] px-5 py-3 text-sm font-extrabold text-[#172B2A] hover:bg-[#e5932f] text-center"
        >
          Cari Makanan Surplus
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KPICard
          label="Total Pesanan"
          value={myOrders.length}
          subtext={`${myOrders.filter((o) => o.status === 'READY_FOR_PICKUP' || o.status === 'CONFIRMED').length} sedang aktif`}
          icon={<ShoppingBag className="h-5 w-5" />}
        />
        <KPICard
          label="Meals Rescued"
          value={`${impact.packsRescued} paket`}
          subtext={`Total berat ${formatWeightKg(impact.weightGrams)}`}
          icon={<Leaf className="h-5 w-5" />}
        />
        <KPICard
          label="Total Penghematan"
          value={formatIDR(impact.totalSavingsIdr)}
          subtext="Dari pesanan berstatus Completed"
          icon={<Wallet className="h-5 w-5" />}
          accent="orange"
        />
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold text-[#172B2A]">Pesanan Terbaru</h3>
          <Link to="/customer/orders" className="text-xs font-bold text-[#176B45] hover:underline">
            Lihat Semua →
          </Link>
        </div>
        {myOrders.length === 0 ? (
          <p className="text-sm text-[#6B7280]">Belum ada pesanan.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {myOrders.slice(0, 4).map((o) => {
              const merchant = db.merchants.find((m) => m.id === o.merchantId);
              const item = db.orderItems.find((i) => i.orderId === o.id);
              const badge = getOrderStatusBadge(o.status);
              return (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-bold text-[#172B2A]">
                      {item?.productNameSnapshot} × {item?.quantity}
                    </p>
                    <p className="text-xs text-[#6B7280]">
                      {merchant?.storeName} • {o.orderNumber}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-[#176B45]">
                      {formatIDR(o.subtotal)}
                    </span>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recommendations */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold text-[#172B2A]">Rekomendasi Surplus Hari Ini</h3>
          <Link to="/explore" className="text-xs font-bold text-[#176B45] hover:underline">
            Explore Lainnya →
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              merchant={db.merchants.find((m) => m.id === p.merchantId)}
              categoryName={db.categories.find((c) => c.id === p.categoryId)?.name}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const CustomerOrdersPage: React.FC = () => {
  const { db, currentUser, commitDb, addToast } = useApp();
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [qrOrder, setQrOrder] = useState<Order | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState('Berubah rencana pengambilan');

  const [reviewOrder, setReviewOrder] = useState<Order | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const [reportOrder, setReportOrder] = useState<Order | null>(null);
  const [reportCategory, setReportCategory] = useState<ReportCategory>('PICKUP_ISSUE');
  const [reportDesc, setReportDesc] = useState('');

  if (!currentUser) return null;

  const orders = db.orders.filter((o) => {
    if (o.customerId !== currentUser.id) return false;
    if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
    return true;
  });

  const handlePayNow = (orderId: string) => {
    const res = processDemoPayment(db, orderId, 'EWALLET_DEMO');
    if (res.error || !res.order) {
      addToast({ type: 'error', title: 'Pembayaran Gagal', description: res.error });
      return;
    }
    commitDb(res.db);
    setQrOrder(res.order);
    addToast({
      type: 'success',
      title: 'DEMO PAYMENT Berhasil!',
      description: `Kode pickup Anda: ${res.order.pickupCode}`,
    });
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    const res = cancelOrder(db, cancelTarget.id, cancelReason, 'CUSTOMER');
    if (res.error) {
      addToast({ type: 'error', title: 'Gagal Membatalkan', description: res.error });
    } else {
      commitDb(res.db);
      addToast({
        type: 'info',
        title: 'Pesanan Dibatalkan',
        description: 'Stok produk telah dikembalikan secara otomatis jika sudah terbayar.',
      });
    }
    setCancelTarget(null);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewOrder) return;
    const res = submitOrderReview(db, {
      orderId: reviewOrder.id,
      customerId: currentUser.id,
      rating,
      comment,
    });
    if (res.error) {
      addToast({ type: 'error', title: 'Gagal Mengirim Ulasan', description: res.error });
      return;
    }
    commitDb(res.db);
    setReviewOrder(null);
    setComment('');
    addToast({ type: 'success', title: 'Terima kasih atas ulasan Anda!' });
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportOrder) return;
    const res = createReport(db, {
      reporterUserId: currentUser.id,
      targetMerchantId: reportOrder.merchantId,
      targetOrderId: reportOrder.id,
      category: reportCategory,
      description: reportDesc,
    });
    if (res.error) {
      addToast({ type: 'error', title: 'Gagal', description: res.error });
      return;
    }
    commitDb(res.db);
    setReportOrder(null);
    setReportDesc('');
    addToast({
      type: 'info',
      title: 'Laporan Terkirim ke Admin',
      description: 'Tim admin LASTBITE akan meninjau keluhan Anda.',
    });
  };

  const statusTabs: Array<{ value: 'ALL' | OrderStatus; label: string }> = [
    { value: 'ALL', label: 'Semua' },
    { value: 'PENDING_PAYMENT', label: 'Pending Payment' },
    { value: 'CONFIRMED', label: 'Confirmed' },
    { value: 'READY_FOR_PICKUP', label: 'Ready for Pickup' },
    { value: 'COMPLETED', label: 'Completed' },
    { value: 'CANCELLED', label: 'Cancelled' },
    { value: 'EXPIRED', label: 'Expired' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              statusFilter === tab.value
                ? 'bg-[#176B45] text-white'
                : 'border border-gray-200 bg-white text-[#6B7280] hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="Belum ada pesanan pada status ini"
          description="Jelajahi makanan surplus Denpasar untuk mulai menyelamatkan makanan."
          action={
            <Link
              to="/explore"
              className="rounded-xl bg-[#228B57] px-5 py-2.5 text-sm font-bold text-white"
            >
              Explore Food
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const merchant = db.merchants.find((m) => m.id === order.merchantId);
            const items = db.orderItems.filter((i) => i.orderId === order.id);
            const payment = db.payments.find((p) => p.orderId === order.id);
            const reviewed = db.reviews.some((r) => r.orderId === order.id);
            const badge = getOrderStatusBadge(order.status);

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-soft space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                  <div>
                    <p className="text-xs font-mono text-[#6B7280]">{order.orderNumber}</p>
                    <p className="font-extrabold text-[#172B2A]">{merchant?.storeName}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                    <span className="text-xs text-[#6B7280]">
                      {formatDateTime(order.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 text-sm">
                    {items.map((it) => (
                      <p key={it.id} className="font-bold text-[#172B2A]">
                        {it.productNameSnapshot}{' '}
                        <span className="text-[#6B7280] font-normal">× {it.quantity}</span>
                      </p>
                    ))}
                    <p className="text-xs text-[#6B7280]">
                      Slot Pickup: <strong className="text-[#172B2A]">{order.selectedPickupSlot}</strong> • Metode:{' '}
                      <strong>{payment?.method.replace(/_/g, ' ')}</strong> ({payment?.status})
                    </p>
                    {order.cancelReason && (
                      <p className="text-xs text-red-600">Alasan batal: {order.cancelReason}</p>
                    )}
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-[#6B7280]">Total Pembayaran</p>
                    <p className="text-xl font-extrabold text-[#176B45]">
                      {formatIDR(order.subtotal)}
                    </p>
                    <p className="text-[11px] text-[#228B57]">
                      Hemat {formatIDR(order.originalTotal - order.subtotal)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                  {order.status === 'PENDING_PAYMENT' && (
                    <button
                      onClick={() => handlePayNow(order.id)}
                      className="rounded-xl bg-[#228B57] px-4 py-2 text-xs font-bold text-white hover:bg-[#176B45]"
                    >
                      Bayar Sekarang (DEMO PAYMENT)
                    </button>
                  )}

                  {(order.status === 'CONFIRMED' || order.status === 'READY_FOR_PICKUP') &&
                    order.pickupCode && (
                      <button
                        onClick={() => setQrOrder(order)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#176B45] px-4 py-2 text-xs font-bold text-white hover:bg-[#115234]"
                      >
                        <QrCode className="h-4 w-4" />
                        Lihat Kode & QR Pickup ({order.pickupCode})
                      </button>
                    )}

                  {['PENDING_PAYMENT', 'CONFIRMED', 'READY_FOR_PICKUP'].includes(order.status) && (
                    <button
                      onClick={() => setCancelTarget(order)}
                      className="rounded-xl border border-red-200 px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                    >
                      Batalkan Pesanan
                    </button>
                  )}

                  {order.status === 'COMPLETED' && !reviewed && (
                    <button
                      onClick={() => setReviewOrder(order)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4A340] px-4 py-2 text-xs font-extrabold text-[#172B2A] hover:bg-[#e5932f]"
                    >
                      <Star className="h-3.5 w-3.5" />
                      Beri Ulasan
                    </button>
                  )}

                  {order.status === 'COMPLETED' && reviewed && (
                    <span className="text-xs font-semibold text-[#228B57]">
                      ✓ Ulasan sudah dikirim
                    </span>
                  )}

                  <button
                    onClick={() => setReportOrder(order)}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#6B7280] hover:text-red-600"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    Laporkan Masalah
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* QR Pickup Modal */}
      {qrOrder && qrOrder.pickupCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B2A]/60 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-[#176B45]">
                Tiket Pickup LASTBITE
              </span>
              <button onClick={() => setQrOrder(null)} className="p-1 text-gray-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex justify-center">
              <QRCodeSvg value={qrOrder.pickupCode} size={180} />
            </div>
            <div className="rounded-xl bg-[#EAF5ED] py-3 px-4 border border-[#C5E4CE]">
              <p className="text-[11px] font-semibold text-[#176B45]">KODE PENGAMBILAN</p>
              <p className="text-2xl font-black tracking-widest text-[#172B2A]">
                {qrOrder.pickupCode}
              </p>
            </div>
            <p className="text-xs text-[#6B7280]">
              Tunjukkan kode ini kepada kasir merchant untuk diverifikasi. Salin kode ini untuk
              menguji halaman <strong>Pickup Verification</strong> di dashboard Merchant.
            </p>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(qrOrder.pickupCode || '');
                addToast({ type: 'info', title: 'Kode disalin ke clipboard!' });
              }}
              className="w-full rounded-xl bg-[#228B57] py-2.5 text-sm font-bold text-white"
            >
              Salin Kode Pickup
            </button>
          </div>
        </div>
      )}

      {/* Cancel Dialog */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Batalkan Pesanan?"
        description="Jika pesanan sudah dibayar (demo), stok produk akan otomatis dikembalikan ke toko dan kode pickup akan dibatalkan."
        confirmLabel="Ya, Batalkan Pesanan"
        tone="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      >
        <label className="block text-xs font-bold text-[#172B2A] mb-1">Alasan Pembatalan</label>
        <input
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
          className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
        />
      </ConfirmDialog>

      {/* Review Modal */}
      {reviewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B2A]/60 p-4">
          <form
            onSubmit={handleSubmitReview}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <h3 className="text-lg font-extrabold text-[#172B2A]">Beri Ulasan Pesanan</h3>
            <div>
              <label className="block text-xs font-bold text-[#172B2A] mb-2">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`rounded-xl px-3 py-2 text-sm font-bold border ${
                      rating >= star
                        ? 'border-[#F4A340] bg-orange-50 text-orange-800'
                        : 'border-gray-200 text-gray-400'
                    }`}
                  >
                    ★ {star}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B2A] mb-1">Komentar</label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Bagaimana kualitas makanan dan proses pengambilannya?"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewOrder(null)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#228B57] px-5 py-2 text-xs font-bold text-white"
              >
                Kirim Ulasan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Report Modal */}
      {reportOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B2A]/60 p-4">
          <form
            onSubmit={handleSubmitReport}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <h3 className="text-lg font-extrabold text-[#172B2A]">Laporkan Kendala Pesanan</h3>
            <div>
              <label className="block text-xs font-bold text-[#172B2A] mb-1">Kategori Laporan</label>
              <select
                value={reportCategory}
                onChange={(e) => setReportCategory(e.target.value as ReportCategory)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
              >
                <option value="FOOD_QUALITY">Kualitas / Keamanan Makanan</option>
                <option value="PICKUP_ISSUE">Kendala Pengambilan di Toko</option>
                <option value="MISLEADING_LISTING">Informasi Listing Tidak Sesuai</option>
                <option value="OTHER">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B2A] mb-1">Detail Keluhan *</label>
              <textarea
                required
                rows={3}
                value={reportDesc}
                onChange={(e) => setReportDesc(e.target.value)}
                placeholder="Jelaskan kendala yang dialami agar tim admin dapat menindaklanjuti..."
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportOrder(null)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-red-600 px-5 py-2 text-xs font-bold text-white"
              >
                Kirim Laporan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

const CustomerImpactPage: React.FC = () => {
  const { db, currentUser } = useApp();
  if (!currentUser) return null;

  const impact = computeCustomerImpact(db, currentUser.id);

  return (
    <div className="space-y-6">
      <DemoDataBanner compact />

      <div className="grid gap-4 sm:grid-cols-3">
        <KPICard
          label="Paket Berhasil Diambil"
          value={`${impact.packsRescued} paket`}
          subtext={`Dari ${impact.completedOrdersCount} transaksi selesai`}
          icon={<Leaf className="h-5 w-5" />}
        />
        <KPICard
          label="Berat Makanan Tercatat"
          value={formatWeightKg(impact.weightGrams)}
          subtext="Dihitung dari berat aktual tiap produk"
          icon={<Scale className="h-5 w-5" />}
        />
        <KPICard
          label="Total Penghematan"
          value={formatIDR(impact.totalSavingsIdr)}
          subtext="Selisih harga normal vs harga surplus"
          icon={<Wallet className="h-5 w-5" />}
          accent="orange"
        />
      </div>

      <div className="rounded-2xl border border-[#C5E4CE] bg-[#EAF5ED]/60 p-4 text-xs text-[#176B45]">
        <strong>Transparansi Perhitungan:</strong> Statistik dampak pribadi hanya menghitung pesanan
        berstatus <strong>Completed</strong> (sudah diverifikasi pickup oleh merchant). Kami tidak
        menampilkan klaim pengurangan emisi karbon (CO₂) tanpa metodologi penghitungan yang valid.
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-soft">
        <h3 className="text-base font-extrabold text-[#172B2A] mb-4">
          Riwayat Kontribusi Penyelamatan Makanan
        </h3>
        {impact.records.length === 0 ? (
          <EmptyState
            title="Belum ada riwayat kontribusi selesai"
            description="Selesaikan pesanan dan verifikasi pickup di merchant agar kontribusi Anda tercatat di sini."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-[#6B7280]">
                  <th className="py-2.5 pr-4">Tanggal</th>
                  <th className="py-2.5 pr-4">Merchant</th>
                  <th className="py-2.5 pr-4">Paket</th>
                  <th className="py-2.5 pr-4">Berat</th>
                  <th className="py-2.5 text-right">Penghematan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {impact.records.map((rec) => {
                  const merchant = db.merchants.find((m) => m.id === rec.merchantId);
                  return (
                    <tr key={rec.id}>
                      <td className="py-3 pr-4 text-[#6B7280]">{formatDateTime(rec.recordedAt)}</td>
                      <td className="py-3 pr-4 font-bold text-[#172B2A]">{merchant?.storeName}</td>
                      <td className="py-3 pr-4">{rec.packsRescued} paket</td>
                      <td className="py-3 pr-4 font-semibold text-[#176B45]">
                        {formatWeightKg(rec.weightGrams)}
                      </td>
                      <td className="py-3 text-right font-bold text-[#228B57]">
                        {formatIDR(rec.customerSavingsIdr)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const CustomerProfilePage: React.FC = () => {
  const { db, currentUser, commitDb, addToast } = useApp();
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [area, setArea] = useState(currentUser?.area || '');

  if (!currentUser) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    commitDb({
      ...db,
      users: db.users.map((u) =>
        u.id === currentUser.id ? { ...u, name: name.trim() || u.name, phone, area } : u
      ),
    });
    addToast({ type: 'success', title: 'Profil Customer Diperbarui' });
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-xl rounded-2xl border border-gray-200 bg-white p-6 shadow-soft space-y-4"
    >
      <div className="flex items-center gap-2 text-[#172B2A] font-extrabold">
        <Settings className="h-5 w-5 text-[#176B45]" />
        Pengaturan Profil Customer
      </div>
      <div>
        <label className="block text-xs font-bold text-[#172B2A] mb-1">Nama Lengkap</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-[#172B2A] mb-1">Email (Akun Demo)</label>
        <input
          disabled
          value={currentUser.email}
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-500"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-[#172B2A] mb-1">No. Telepon</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#172B2A] mb-1">Kawasan Denpasar</label>
          <input
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>
      <button
        type="submit"
        className="rounded-xl bg-[#228B57] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#176B45]"
      >
        Simpan Perubahan
      </button>
    </form>
  );
};

export const CustomerDashboard: React.FC = () => {
  const { currentUser } = useApp();

  return (
    <DashboardLayout
      title="Customer Dashboard"
      subtitle={`Akun aktif: ${currentUser?.name || 'Customer'} • Kota Denpasar`}
      roleLabel="Customer"
      navItems={CUSTOMER_NAV}
    >
      <Routes>
        <Route index element={<CustomerOverview />} />
        <Route path="orders" element={<CustomerOrdersPage />} />
        <Route path="impact" element={<CustomerImpactPage />} />
        <Route path="profile" element={<CustomerProfilePage />} />
      </Routes>
    </DashboardLayout>
  );
};
