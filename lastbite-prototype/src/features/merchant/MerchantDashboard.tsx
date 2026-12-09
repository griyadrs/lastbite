import React, { useState } from 'react';
import { Link, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Edit3,
  HeartHandshake,
  LayoutDashboard,
  Leaf,
  Package,
  PlusCircle,
  QrCode,
  Store,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { DashboardLayout, SidebarNavItem } from '../../components/layout/DashboardLayout';
import { KPICard } from '../../components/shared/KPICard';
import { DemoDataBanner } from '../../components/shared/DemoDataBanner';
import { FoodSafetyNotice } from '../../components/shared/FoodSafetyNotice';
import { EmptyState } from '../../components/shared/EmptyState';
import {
  Badge,
  getOrderStatusBadge,
  getProductStatusBadge,
} from '../../components/ui/Badge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { SurplusInsightsPanel } from '../innovation/SurplusInsightsPanel';
import { computeRevenueSummary } from '../../services/revenueService';
import { computeMerchantImpact } from '../../services/impactService';
import {
  adjustProductStock,
  createProduct,
  deleteProduct,
  isProductOrderable,
  updateProduct,
} from '../../services/productService';
import { cancelOrder, updateOrderStatusByMerchant } from '../../services/orderService';
import { verifyPickupCode } from '../../services/pickupService';
import { updateMerchantProfileAndPlan } from '../../services/adminService';
import { Product } from '../../types/entities';
import { formatDateTime, formatIDR, formatTimeWITA, formatWeightKg } from '../../utils/formatters';

const MERCHANT_NAV: SidebarNavItem[] = [
  { to: '/merchant', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
  { to: '/merchant/products', label: 'Products', icon: <Package className="h-4 w-4" /> },
  { to: '/merchant/add-product', label: 'Add Surplus Food', icon: <PlusCircle className="h-4 w-4" /> },
  { to: '/merchant/orders', label: 'Orders', icon: <ClipboardList className="h-4 w-4" /> },
  { to: '/merchant/verify', label: 'Pickup Verification', icon: <QrCode className="h-4 w-4" /> },
  { to: '/merchant/analytics', label: 'Surplus Analytics', icon: <BarChart3 className="h-4 w-4" /> },
  { to: '/merchant/revenue', label: 'Revenue', icon: <Wallet className="h-4 w-4" /> },
  { to: '/donations', label: 'Donation Channel', icon: <HeartHandshake className="h-4 w-4" /> },
  { to: '/merchant/profile', label: 'Store Profile & Plan', icon: <Store className="h-4 w-4" /> },
];

const MerchantOverview: React.FC = () => {
  const { db, currentMerchant } = useApp();
  if (!currentMerchant) return null;

  const merchantOrders = db.orders.filter((o) => o.merchantId === currentMerchant.id);
  const merchantProducts = db.products.filter((p) => p.merchantId === currentMerchant.id);
  const activeListings = merchantProducts.filter((p) => isProductOrderable(p)).length;
  const pendingPickups = merchantOrders.filter((o) =>
    ['CONFIRMED', 'READY_FOR_PICKUP'].includes(o.status)
  ).length;
  const completedOrders = merchantOrders.filter((o) => o.status === 'COMPLETED').length;
  const revenue = computeRevenueSummary(db, currentMerchant.id);
  const impact = computeMerchantImpact(db, currentMerchant.id);

  const chartData = db.surplusDailyLogs
    .filter((l) => l.merchantId === currentMerchant.id)
    .map((l) => ({
      day: l.day,
      surplusListed: l.surplusListed,
      surplusSold: l.surplusSold,
      estSalesK: Math.round((l.surplusSold * 28000) / 1000),
    }));

  const topProducts = [...merchantProducts]
    .map((p) => ({
      ...p,
      soldCount: Math.max(0, p.initialStock - p.stock),
    }))
    .sort((a, b) => b.soldCount - a.soldCount)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <DemoDataBanner compact />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KPICard
          label="Total Orders"
          value={merchantOrders.length}
          subtext={`${completedOrders} pesanan selesai`}
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <KPICard
          label="Active Listings"
          value={activeListings}
          subtext={`Dari ${merchantProducts.length} total produk`}
          icon={<Package className="h-5 w-5" />}
        />
        <KPICard
          label="Net Merchant Revenue"
          value={formatIDR(revenue.netMerchantRevenue)}
          subtext={`Gross ${formatIDR(revenue.grossSales)} (komisi ${Math.round(db.config.commissionRate * 100)}%)`}
          icon={<Wallet className="h-5 w-5" />}
        />
        <KPICard
          label="Food Rescued"
          value={formatWeightKg(impact.weightGrams)}
          subtext={`${impact.packsRescued} paket terselamatkan`}
          icon={<Leaf className="h-5 w-5" />}
        />
        <KPICard
          label="Pending Pickups"
          value={pendingPickups}
          subtext="Siap diverifikasi via kode/QR"
          icon={<QrCode className="h-5 w-5" />}
          accent="orange"
        />
        <KPICard
          label="Completed Orders"
          value={completedOrders}
          subtext="Tercatat ke laporan & dampak"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="navy"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-gray-200 bg-white p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-[#172B2A]">
                Performa Penjualan & Penyerapan Surplus (Demo Mingguan)
              </h3>
              <p className="text-xs text-[#6B7280]">Surplus ditayangkan vs surplus terjual</p>
            </div>
            <Link to="/merchant/analytics" className="text-xs font-bold text-[#176B45] hover:underline">
              Detail Analitik →
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.length ? chartData : db.surplusDailyLogs}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="surplusListed" name="Surplus Ditayangkan" fill="#F4A340" radius={[4, 4, 0, 0]} />
                <Bar dataKey="surplusSold" name="Surplus Terjual" fill="#228B57" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#172B2A]">Top Selling Surplus Products</h3>
            <Link to="/merchant/products" className="text-xs font-bold text-[#176B45] hover:underline">
              Kelola →
            </Link>
          </div>
          <div className="space-y-3">
            {topProducts.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-xl bg-[#F8FAF7] p-2.5">
                <img src={p.imageUrl} alt={p.name} className="h-11 w-11 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-[#172B2A]">{p.name}</p>
                  <p className="text-[11px] text-[#6B7280]">
                    Terjual {p.soldCount} • Sisa stok {p.stock}
                  </p>
                </div>
                <span className="text-xs font-extrabold text-[#176B45]">
                  {formatIDR(p.surplusPrice)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-extrabold text-[#172B2A]">Pesanan Terbaru</h3>
          <Link to="/merchant/orders" className="text-xs font-bold text-[#176B45] hover:underline">
            Kelola Pesanan →
          </Link>
        </div>
        <div className="divide-y divide-gray-100">
          {merchantOrders.slice(0, 5).map((o) => {
            const cust = db.users.find((u) => u.id === o.customerId);
            const item = db.orderItems.find((i) => i.orderId === o.id);
            const badge = getOrderStatusBadge(o.status);
            return (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <p className="font-bold text-[#172B2A]">
                    {o.orderNumber} — {item?.productNameSnapshot} × {item?.quantity}
                  </p>
                  <p className="text-[#6B7280]">
                    Customer: {cust?.name} • Slot: {o.selectedPickupSlot}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-[#176B45]">{formatIDR(o.subtotal)}</span>
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const MerchantProductsPage: React.FC = () => {
  const { db, currentMerchant, commitDb, addToast } = useApp();
  const navigate = useNavigate();
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  if (!currentMerchant) return null;
  const products = db.products.filter((p) => p.merchantId === currentMerchant.id);

  const handleStockChange = (productId: string, nextStock: number) => {
    const res = adjustProductStock(db, productId, nextStock);
    if (res.error) {
      addToast({ type: 'error', title: 'Stok Tidak Valid', description: res.error });
      return;
    }
    commitDb(res.db);
    addToast({ type: 'success', title: `Stok diperbarui menjadi ${nextStock}` });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const res = deleteProduct(db, deleteTarget.id);
    if (res.error) {
      addToast({ type: 'error', title: 'Gagal Menghapus', description: res.error });
    } else {
      commitDb(res.db);
      addToast({ type: 'info', title: `Produk "${deleteTarget.name}" dihapus` });
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#172B2A]">
            Manajemen Produk Surplus ({products.length})
          </h2>
          <p className="text-xs text-[#6B7280]">
            Atur stok secara real-time, edit harga/jadwal pickup, atau tambah listing baru.
          </p>
        </div>
        <Link
          to="/merchant/add-product"
          className="inline-flex items-center gap-2 rounded-xl bg-[#228B57] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#176B45]"
        >
          <PlusCircle className="h-4 w-4" />
          Tambah Produk Surplus
        </Link>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="Belum ada produk surplus"
          description="Mulai unggah makanan surplus harian Anda agar dapat dipesan oleh konsumen Denpasar."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-soft">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAF7] border-b border-gray-200 text-[#6B7280]">
              <tr>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Harga Normal / Surplus</th>
                <th className="px-4 py-3">Stok</th>
                <th className="px-4 py-3">Pickup</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => {
                const statusBadge = getProductStatusBadge(p.status);
                return (
                  <tr key={p.id} className="hover:bg-gray-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="h-11 w-11 rounded-lg object-cover shrink-0"
                        />
                        <div>
                          <p className="font-bold text-[#172B2A]">{p.name}</p>
                          <p className="text-[11px] text-[#6B7280]">{p.weightGrams} g</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-400 line-through">{formatIDR(p.originalPrice)}</p>
                      <p className="font-extrabold text-[#176B45]">{formatIDR(p.surplusPrice)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleStockChange(p.id, Math.max(0, p.stock - 1))}
                          className="h-7 w-7 rounded-lg border border-gray-200 font-bold hover:bg-gray-100"
                        >
                          -
                        </button>
                        <span className="w-7 text-center font-extrabold text-[#172B2A]">
                          {p.stock}
                        </span>
                        <button
                          onClick={() => handleStockChange(p.id, p.stock + 1)}
                          className="h-7 w-7 rounded-lg border border-gray-200 font-bold hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#6B7280]">
                      {formatTimeWITA(p.pickupStartAt)} – {formatTimeWITA(p.pickupEndAt)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => navigate(`/merchant/edit-product/${p.id}`)}
                          className="rounded-lg border border-gray-200 p-1.5 text-[#172B2A] hover:bg-gray-100"
                          title="Edit produk"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(p)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                          title="Hapus produk"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Produk Surplus?"
        description={`Produk "${deleteTarget?.name}" akan dihapus permanen dari daftar merchant.`}
        confirmLabel="Hapus Produk"
        tone="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

const toLocalDatetimeInput = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const MerchantProductFormPage: React.FC<{ editProductId?: string }> = ({ editProductId }) => {
  const { db, currentMerchant, commitDb, addToast } = useApp();
  const navigate = useNavigate();

  const existing = editProductId ? db.products.find((p) => p.id === editProductId) : undefined;
  const now = Date.now();

  const [form, setForm] = useState({
    name: existing?.name || '',
    categoryId: existing?.categoryId || db.categories[0]?.id || 'cat_1',
    description: existing?.description || '',
    imageUrl:
      existing?.imageUrl ||
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
    originalPrice: existing?.originalPrice ?? 50000,
    surplusPrice: existing?.surplusPrice ?? 25000,
    stock: existing?.stock ?? 5,
    weightGrams: existing?.weightGrams ?? 400,
    productionInfo: existing?.productionInfo || 'Dipanggang/dimasak hari ini pukul 10:00 WITA',
    consumptionLimitAt: toLocalDatetimeInput(
      existing?.consumptionLimitAt || new Date(now + 14 * 3_600_000).toISOString()
    ),
    allergensText: existing?.allergens.join(', ') || 'Gluten, Susu, Telur',
    storageInstructions:
      existing?.storageInstructions || 'Simpan di wadah tertutup sejuk dan konsumsi segera.',
    pickupStartAt: toLocalDatetimeInput(
      existing?.pickupStartAt || new Date(now + 10 * 60_000).toISOString()
    ),
    pickupEndAt: toLocalDatetimeInput(
      existing?.pickupEndAt || new Date(now + 4 * 3_600_000).toISOString()
    ),
    isPromoted: existing?.isPromoted || false,
  });

  const [error, setError] = useState<string | null>(null);
  if (!currentMerchant) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const payload = {
      merchantId: currentMerchant.id,
      categoryId: form.categoryId,
      name: form.name,
      description: form.description,
      imageUrl: form.imageUrl,
      originalPrice: Number(form.originalPrice),
      surplusPrice: Number(form.surplusPrice),
      stock: Number(form.stock),
      weightGrams: Number(form.weightGrams),
      productionInfo: form.productionInfo,
      consumptionLimitAt: new Date(form.consumptionLimitAt).toISOString(),
      allergens: form.allergensText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      storageInstructions: form.storageInstructions,
      pickupStartAt: new Date(form.pickupStartAt).toISOString(),
      pickupEndAt: new Date(form.pickupEndAt).toISOString(),
      isPromoted: form.isPromoted,
    };

    const res = existing
      ? updateProduct(db, existing.id, payload)
      : createProduct(db, payload);

    if (res.error) {
      setError(res.error);
      return;
    }

    commitDb(res.db);
    addToast({
      type: 'success',
      title: existing ? 'Produk Surplus Diperbarui' : 'Produk Surplus Dipublikasikan!',
      description: 'Produk langsung tersedia di Explore Food untuk konsumen.',
    });
    navigate('/merchant/products');
  };

  return (
    <div className="max-w-3xl space-y-5">
      <FoodSafetyNotice compact />

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-soft space-y-5"
      >
        <h2 className="text-lg font-extrabold text-[#172B2A]">
          {existing ? `Edit Produk: ${existing.name}` : 'Tambah Listing Makanan Surplus Baru'}
        </h2>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1">Nama Produk *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: Evening Danish Pastry Box"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1">Kategori *</label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm"
            >
              {db.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#172B2A] mb-1">Deskripsi Produk *</label>
          <textarea
            required
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Jelaskan isi paket dan kondisi makanan secara jujur..."
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#172B2A] mb-1">URL Foto Produk</label>
          <input
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1">Harga Normal (Rp) *</label>
            <input
              type="number"
              min={1000}
              required
              value={form.originalPrice}
              onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1">Harga Surplus (Rp) *</label>
            <input
              type="number"
              min={1000}
              required
              value={form.surplusPrice}
              onChange={(e) => setForm({ ...form, surplusPrice: Number(e.target.value) })}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1">Stok Tersedia *</label>
            <input
              type="number"
              min={0}
              required
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1">Berat (gram) *</label>
            <input
              type="number"
              min={50}
              required
              value={form.weightGrams}
              onChange={(e) => setForm({ ...form, weightGrams: Number(e.target.value) })}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1">
              Informasi Waktu Produksi *
            </label>
            <input
              required
              value={form.productionInfo}
              onChange={(e) => setForm({ ...form, productionInfo: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1">
              Batas Kelayakan Konsumsi *
            </label>
            <input
              type="datetime-local"
              required
              value={form.consumptionLimitAt}
              onChange={(e) => setForm({ ...form, consumptionLimitAt: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1">
              Alergen (pisahkan koma) *
            </label>
            <input
              required
              value={form.allergensText}
              onChange={(e) => setForm({ ...form, allergensText: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1">
              Instruksi Penyimpanan *
            </label>
            <input
              required
              value={form.storageInstructions}
              onChange={(e) => setForm({ ...form, storageInstructions: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1">Pickup Mulai *</label>
            <input
              type="datetime-local"
              required
              value={form.pickupStartAt}
              onChange={(e) => setForm({ ...form, pickupStartAt: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1">Pickup Selesai *</label>
            <input
              type="datetime-local"
              required
              value={form.pickupEndAt}
              onChange={(e) => setForm({ ...form, pickupEndAt: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-[#172B2A]">
          <input
            type="checkbox"
            checked={form.isPromoted}
            onChange={(e) => setForm({ ...form, isPromoted: e.target.checked })}
          />
          Aktifkan Promoted Listing (Simulasi fitur visibilitas tambahan BMC)
        </label>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/merchant/products')}
            className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-bold text-[#172B2A]"
          >
            Batal
          </button>
          <button
            type="submit"
            className="rounded-xl bg-[#228B57] px-6 py-2.5 text-sm font-extrabold text-white hover:bg-[#176B45]"
          >
            {existing ? 'Simpan Perubahan' : 'Publikasikan Produk'}
          </button>
        </div>
      </form>
    </div>
  );
};

const EditProductWrapper: React.FC = () => {
  const { id } = useParams();
  return <MerchantProductFormPage editProductId={id} />;
};

const MerchantOrdersPage: React.FC = () => {
  const { db, currentMerchant, commitDb, addToast } = useApp();
  const navigate = useNavigate();
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
  const [reason, setReason] = useState('Stok fisik rusak sebelum pengambilan');

  if (!currentMerchant) return null;
  const orders = db.orders.filter((o) => o.merchantId === currentMerchant.id);

  const handleMarkReady = (orderId: string) => {
    const res = updateOrderStatusByMerchant(db, orderId, 'READY_FOR_PICKUP');
    if (res.error) {
      addToast({ type: 'error', title: 'Gagal', description: res.error });
      return;
    }
    commitDb(res.db);
    addToast({
      type: 'success',
      title: 'Status Diubah ke Ready for Pickup',
      description: 'Notifikasi telah dikirim ke customer.',
    });
  };

  const handleCancel = () => {
    if (!cancelOrderId) return;
    const res = cancelOrder(db, cancelOrderId, reason, 'MERCHANT');
    if (res.error) {
      addToast({ type: 'error', title: 'Gagal Membatalkan', description: res.error });
    } else {
      commitDb(res.db);
      addToast({ type: 'info', title: 'Pesanan dibatalkan & stok dikembalikan.' });
    }
    setCancelOrderId(null);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-extrabold text-[#172B2A]">
        Manajemen Pesanan Masuk ({orders.length})
      </h2>

      {orders.length === 0 ? (
        <EmptyState title="Belum ada pesanan" description="Pesanan pelanggan akan muncul di sini." />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const customer = db.users.find((u) => u.id === order.customerId);
            const items = db.orderItems.filter((i) => i.orderId === order.id);
            const badge = getOrderStatusBadge(order.status);

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-[#172B2A]">{order.orderNumber}</span>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                    <span className="text-[#6B7280]">{formatDateTime(order.createdAt)}</span>
                  </div>
                  <p className="text-sm font-extrabold text-[#172B2A]">
                    {items.map((i) => `${i.productNameSnapshot} ×${i.quantity}`).join(', ')}
                  </p>
                  <p className="text-[#6B7280]">
                    Pelanggan: <strong className="text-[#172B2A]">{customer?.name}</strong> ({customer?.phone}) • Slot: {order.selectedPickupSlot}
                  </p>
                  {order.notes && <p className="text-[#176B45]">Catatan: {order.notes}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <div className="text-right mr-2">
                    <p className="text-sm font-extrabold text-[#176B45]">
                      {formatIDR(order.subtotal)}
                    </p>
                    <p className="text-[11px] text-[#6B7280]">
                      Net: {formatIDR(order.netMerchantRevenue)}
                    </p>
                  </div>

                  {order.status === 'CONFIRMED' && (
                    <button
                      onClick={() => handleMarkReady(order.id)}
                      className="rounded-xl bg-[#F4A340] px-3.5 py-2 text-xs font-extrabold text-[#172B2A] hover:bg-[#e5932f]"
                    >
                      Siap Diambil
                    </button>
                  )}

                  {['CONFIRMED', 'READY_FOR_PICKUP'].includes(order.status) && (
                    <>
                      <button
                        onClick={() => navigate(`/merchant/verify?code=${order.pickupCode || ''}`)}
                        className="rounded-xl bg-[#228B57] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#176B45]"
                      >
                        Verifikasi Pickup
                      </button>
                      <button
                        onClick={() => setCancelOrderId(order.id)}
                        className="rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                      >
                        Batalkan
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelOrderId)}
        title="Batalkan Pesanan Pelanggan?"
        description="Pembatalan akan mengembalikan stok dan menandai pembayaran demo sebagai Refunded."
        confirmLabel="Konfirmasi Batal"
        tone="danger"
        onConfirm={handleCancel}
        onCancel={() => setCancelOrderId(null)}
      >
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
        />
      </ConfirmDialog>
    </div>
  );
};

const MerchantPickupVerifyPage: React.FC = () => {
  const { db, currentUser, currentMerchant, commitDb, addToast } = useApp();
  const [searchParams] = useSearchParams();
  const [codeInput, setCodeInput] = useState(searchParams.get('code') || '');
  const [resultBox, setResultBox] = useState<{
    success: boolean;
    message: string;
    orderNumber?: string;
  } | null>(null);

  if (!currentMerchant || !currentUser) return null;

  const activePickups = db.pickupVerifications.filter(
    (pv) => pv.merchantId === currentMerchant.id && pv.status === 'ACTIVE'
  );

  const previewOrder = db.orders.find(
    (o) =>
      o.merchantId === currentMerchant.id &&
      o.pickupCode?.toUpperCase() === codeInput.trim().toUpperCase()
  );
  const previewItems = previewOrder
    ? db.orderItems.filter((i) => i.orderId === previewOrder.id)
    : [];

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const res = verifyPickupCode(db, currentMerchant.id, currentUser.id, codeInput);
    setResultBox({
      success: res.success,
      message: res.message,
      orderNumber: res.order?.orderNumber,
    });
    if (res.success) {
      commitDb(res.db);
      setCodeInput('');
      addToast({
        type: 'success',
        title: 'Pickup Terverifikasi!',
        description: `Pesanan ${res.order?.orderNumber} selesai & komisi dicatat.`,
      });
    } else {
      addToast({ type: 'error', title: 'Verifikasi Gagal', description: res.message });
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-5">
        <form
          onSubmit={handleVerify}
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-soft space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF5ED] text-[#176B45]">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#172B2A]">Verifikasi Kode / QR Pickup</h2>
              <p className="text-xs text-[#6B7280]">
                Masukkan kode pengambilan dari aplikasi pelanggan (alternatif scanner kamera).
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1.5">
              Kode Pickup Pelanggan
            </label>
            <input
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              placeholder="Contoh: LB-7392-CR"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-lg font-mono font-extrabold tracking-widest text-[#172B2A] focus:border-[#228B57] focus:outline-none"
            />
          </div>

          {previewOrder && (
            <div className="rounded-xl border border-[#C5E4CE] bg-[#EAF5ED]/60 p-4 text-xs space-y-1">
              <p className="font-extrabold text-[#176B45]">Preview Pesanan Ditemukan:</p>
              <p className="font-bold text-[#172B2A]">
                {previewOrder.orderNumber} —{' '}
                {previewItems.map((i) => `${i.productNameSnapshot} ×${i.quantity}`).join(', ')}
              </p>
              <p className="text-[#6B7280]">
                Status saat ini: <strong>{previewOrder.status}</strong> • Total:{' '}
                <strong>{formatIDR(previewOrder.subtotal)}</strong>
              </p>
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#228B57] py-3 text-sm font-extrabold text-white hover:bg-[#176B45]"
          >
            Verifikasi & Selesaikan Pesanan
          </button>

          {resultBox && (
            <div
              className={`rounded-xl border p-4 text-xs font-semibold ${
                resultBox.success
                  ? 'border-[#C5E4CE] bg-[#EAF5ED] text-[#176B45]'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {resultBox.message}
            </div>
          )}
        </form>
      </div>

      <div className="lg:col-span-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-soft space-y-3">
        <h3 className="text-sm font-extrabold text-[#172B2A]">
          Antrean Kode Pickup Aktif ({activePickups.length})
        </h3>
        <p className="text-xs text-[#6B7280]">
          Klik salah satu kode di bawah untuk mengisi cepat saat demonstrasi juri (simulasi scan QR):
        </p>
        {activePickups.length === 0 ? (
          <p className="text-xs text-[#6B7280] py-4">Tidak ada pickup tertunda untuk toko ini.</p>
        ) : (
          <div className="space-y-2">
            {activePickups.map((pv) => {
              const order = db.orders.find((o) => o.id === pv.orderId);
              const item = db.orderItems.find((i) => i.orderId === pv.orderId);
              return (
                <button
                  key={pv.id}
                  onClick={() => setCodeInput(pv.pickupCode)}
                  className="w-full flex items-center justify-between rounded-xl border border-gray-200 bg-[#F8FAF7] px-3.5 py-3 text-left hover:border-[#228B57]"
                >
                  <div>
                    <p className="font-mono text-sm font-extrabold text-[#176B45]">
                      {pv.pickupCode}
                    </p>
                    <p className="text-[11px] text-[#6B7280]">
                      {item?.productNameSnapshot} ×{item?.quantity} • {order?.orderNumber}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-[#228B57]">Pilih →</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const MerchantRevenuePage: React.FC = () => {
  const { db, currentMerchant } = useApp();
  if (!currentMerchant) return null;

  const summary = computeRevenueSummary(db, currentMerchant.id);
  const completedOrders = db.orders.filter(
    (o) => o.merchantId === currentMerchant.id && o.status === 'COMPLETED'
  );
  const sub = db.subscriptions.find((s) => s.merchantId === currentMerchant.id);

  return (
    <div className="space-y-6">
      <DemoDataBanner compact />

      <div className="grid gap-4 sm:grid-cols-3">
        <KPICard
          label="Gross Sales (Completed)"
          value={formatIDR(summary.grossSales)}
          subtext={`${summary.completedOrderCount} transaksi selesai`}
          icon={<Wallet className="h-5 w-5" />}
          accent="navy"
        />
        <KPICard
          label={`Platform Commission (${Math.round(db.config.commissionRate * 100)}%)`}
          value={`- ${formatIDR(summary.platformCommission)}`}
          subtext="Hanya dari transaksi berhasil"
          icon={<BarChart3 className="h-5 w-5" />}
          accent="orange"
        />
        <KPICard
          label="Net Merchant Revenue"
          value={formatIDR(summary.netMerchantRevenue)}
          subtext="Gross Sales - Platform Commission"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
      </div>

      <div className="rounded-2xl border border-[#C5E4CE] bg-[#EAF5ED]/60 p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[#176B45]">
          Status Langganan Toko: <strong>{sub?.plan || 'FREE'}</strong> (
          {sub?.plan === 'PREMIUM'
            ? `${formatIDR(sub.monthlyFee)}/bulan — Asumsi BMC`
            : 'Gratis fitur dasar'}
          )
        </span>
        <Link to="/merchant/profile" className="font-bold text-[#176B45] underline">
          Kelola Paket Langganan →
        </Link>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-soft">
        <h3 className="text-base font-extrabold text-[#172B2A] mb-4">
          Riwayat Transaksi Selesai (Dasar Perhitungan Pendapatan)
        </h3>
        {completedOrders.length === 0 ? (
          <EmptyState
            title="Belum ada transaksi selesai"
            description="Verifikasi pickup pesanan pelanggan agar pendapatan bersih tercatat di sini."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-gray-200 text-[#6B7280]">
                <tr>
                  <th className="py-2.5 pr-4">No. Pesanan</th>
                  <th className="py-2.5 pr-4">Selesai Pada</th>
                  <th className="py-2.5 pr-4 text-right">Gross Sales</th>
                  <th className="py-2.5 pr-4 text-right">Komisi Platform</th>
                  <th className="py-2.5 text-right">Net Merchant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {completedOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-mono font-bold text-[#172B2A]">
                      {o.orderNumber}
                    </td>
                    <td className="py-3 pr-4 text-[#6B7280]">
                      {formatDateTime(o.completedAt || o.updatedAt)}
                    </td>
                    <td className="py-3 pr-4 text-right font-semibold">{formatIDR(o.subtotal)}</td>
                    <td className="py-3 pr-4 text-right text-orange-700">
                      - {formatIDR(o.commissionAmount)} ({Math.round(o.commissionRate * 100)}%)
                    </td>
                    <td className="py-3 text-right font-extrabold text-[#176B45]">
                      {formatIDR(o.netMerchantRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const MerchantProfilePage: React.FC = () => {
  const { db, currentMerchant, commitDb, addToast } = useApp();
  const [storeName, setStoreName] = useState(currentMerchant?.storeName || '');
  const [address, setAddress] = useState(currentMerchant?.address || '');
  const [operatingHours, setOperatingHours] = useState(currentMerchant?.operatingHours || '');
  const [description, setDescription] = useState(currentMerchant?.description || '');

  if (!currentMerchant) return null;
  const sub = db.subscriptions.find((s) => s.merchantId === currentMerchant.id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    commitDb(
      updateMerchantProfileAndPlan(db, currentMerchant.id, {
        storeName,
        address,
        operatingHours,
        description,
      })
    );
    addToast({ type: 'success', title: 'Profil Toko Diperbarui' });
  };

  const handleTogglePlan = () => {
    commitDb(updateMerchantProfileAndPlan(db, currentMerchant.id, {}, true));
    addToast({
      type: 'info',
      title: 'Status Paket Langganan Demo Diubah',
      description: 'Perubahan ini mensimulasikan upgrade/downgrade Merchant Premium (Rp99.000/bln).',
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="lg:col-span-7 rounded-2xl border border-gray-200 bg-white p-6 shadow-soft space-y-4"
      >
        <h2 className="text-lg font-extrabold text-[#172B2A]">Profil Toko Merchant</h2>
        <div>
          <label className="block text-xs font-bold text-[#172B2A] mb-1">Nama Toko</label>
          <input
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#172B2A] mb-1">Alamat</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#172B2A] mb-1">Jam Operasional</label>
          <input
            value={operatingHours}
            onChange={(e) => setOperatingHours(e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#172B2A] mb-1">Deskripsi Toko</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-[#228B57] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#176B45]"
        >
          Simpan Profil Toko
        </button>
      </form>

      <div className="lg:col-span-5 rounded-2xl border border-[#C5E4CE] bg-white p-6 shadow-soft space-y-4">
        <span className="inline-block rounded-full bg-[#EAF5ED] px-3 py-1 text-xs font-extrabold text-[#176B45]">
          BMC Revenue Stream #2 (Demo)
        </span>
        <h3 className="text-lg font-extrabold text-[#172B2A]">
          Paket Saat Ini: {sub?.plan || 'FREE'}
        </h3>
        <p className="text-xs text-[#6B7280] leading-relaxed">
          Langganan Merchant Premium ({formatIDR(db.config.premiumMonthlyFee)}/bulan — asumsi
          business plan) memberikan akses laporan pola surplus lanjutan dan prioritas promosi.
        </p>
        <button
          onClick={handleTogglePlan}
          className="w-full rounded-xl bg-[#172B2A] py-2.5 text-xs font-extrabold text-white hover:bg-black"
        >
          {sub?.plan === 'PREMIUM'
            ? 'Beralih ke Paket FREE (Simulasi)'
            : `Aktifkan Merchant PREMIUM (${formatIDR(db.config.premiumMonthlyFee)}/bln Demo)`}
        </button>
      </div>
    </div>
  );
};

export const MerchantDashboard: React.FC = () => {
  const { currentMerchant } = useApp();

  return (
    <DashboardLayout
      title={currentMerchant?.storeName || 'Merchant Dashboard'}
      subtitle={`${currentMerchant?.businessType || 'Merchant'} • ${currentMerchant?.area || 'Denpasar'} • Status: ${currentMerchant?.verificationStatus || '-'}`}
      roleLabel="Merchant SaaS"
      navItems={MERCHANT_NAV}
    >
      <Routes>
        <Route index element={<MerchantOverview />} />
        <Route path="products" element={<MerchantProductsPage />} />
        <Route path="add-product" element={<MerchantProductFormPage />} />
        <Route path="edit-product/:id" element={<EditProductWrapper />} />
        <Route path="orders" element={<MerchantOrdersPage />} />
        <Route path="verify" element={<MerchantPickupVerifyPage />} />
        <Route
          path="analytics"
          element={<SurplusInsightsPanel merchantId={currentMerchant?.id} />}
        />
        <Route path="revenue" element={<MerchantRevenuePage />} />
        <Route path="profile" element={<MerchantProfilePage />} />
      </Routes>
    </DashboardLayout>
  );
};
