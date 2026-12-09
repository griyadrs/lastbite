import React, { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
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
  Ban,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Flag,
  LayoutDashboard,
  Leaf,
  Package,
  Scale,
  Settings,
  Store,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { DashboardLayout, SidebarNavItem } from '../../components/layout/DashboardLayout';
import { KPICard } from '../../components/shared/KPICard';
import { DemoDataBanner } from '../../components/shared/DemoDataBanner';
import {
  Badge,
  getMerchantStatusBadge,
  getOrderStatusBadge,
  getProductStatusBadge,
  getReportStatusBadge,
} from '../../components/ui/Badge';
import { SurplusInsightsPanel } from '../innovation/SurplusInsightsPanel';
import { computeRevenueSummary } from '../../services/revenueService';
import { computePlatformImpact } from '../../services/impactService';
import {
  toggleProductModeration,
  toggleUserStatus,
  updateMerchantVerification,
  updatePlatformConfig,
  updateReportStatus,
} from '../../services/adminService';
import { formatDateTime, formatIDR, formatWeightKg } from '../../utils/formatters';

const ADMIN_NAV: SidebarNavItem[] = [
  { to: '/admin', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
  { to: '/admin/users', label: 'Users', icon: <Users className="h-4 w-4" /> },
  { to: '/admin/merchants', label: 'Merchants', icon: <Store className="h-4 w-4" /> },
  { to: '/admin/products', label: 'Products', icon: <Package className="h-4 w-4" /> },
  { to: '/admin/orders', label: 'Orders & Transactions', icon: <CreditCard className="h-4 w-4" /> },
  { to: '/admin/reports', label: 'Reports & Complaints', icon: <Flag className="h-4 w-4" /> },
  { to: '/admin/impact', label: 'Impact Analytics', icon: <Leaf className="h-4 w-4" /> },
  { to: '/admin/surplus-insights', label: 'Surplus Insights', icon: <BarChart3 className="h-4 w-4" /> },
  { to: '/admin/settings', label: 'Platform Settings', icon: <Settings className="h-4 w-4" /> },
];

const AdminOverview: React.FC = () => {
  const { db } = useApp();
  const rev = computeRevenueSummary(db);
  const impact = computePlatformImpact(db);
  const pendingMerchants = db.merchants.filter((m) => m.verificationStatus === 'PENDING').length;
  const premiumMerchants = db.subscriptions.filter((s) => s.plan === 'PREMIUM').length;
  const estPremiumMrr = premiumMerchants * db.config.premiumMonthlyFee;

  const merchantRevenueChart = db.merchants
    .filter((m) => m.verificationStatus === 'APPROVED')
    .map((m) => {
      const mRev = computeRevenueSummary(db, m.id);
      return {
        name: m.storeName.split(' ').slice(0, 2).join(' '),
        gross: mRev.grossSales,
        commission: mRev.platformCommission,
      };
    });

  return (
    <div className="space-y-6">
      <DemoDataBanner compact />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KPICard
          label="Registered Users"
          value={db.users.length}
          subtext={`${impact.totalCustomersCount} customer • ${db.merchants.length} merchant`}
          icon={<Users className="h-5 w-5" />}
        />
        <KPICard
          label="Active Merchants"
          value={impact.activeMerchantsCount}
          subtext={`${pendingMerchants} menunggu verifikasi`}
          icon={<Store className="h-5 w-5" />}
          accent={pendingMerchants > 0 ? 'orange' : 'green'}
        />
        <KPICard
          label="Total Orders"
          value={db.orders.length}
          subtext={`${impact.completedOrdersCount} transaksi selesai`}
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <KPICard
          label="GMV (Completed)"
          value={formatIDR(rev.grossSales)}
          subtext={`Komisi (${Math.round(db.config.commissionRate * 100)}%): ${formatIDR(rev.platformCommission)}`}
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <KPICard
          label="Total Food Rescued"
          value={formatWeightKg(impact.totalWeightGrams)}
          subtext={`${impact.totalPacksRescued} paket tersalurkan`}
          icon={<Leaf className="h-5 w-5" />}
        />
        <KPICard
          label="Est. Premium MRR (Demo)"
          value={formatIDR(estPremiumMrr)}
          subtext={`${premiumMerchants} merchant × ${formatIDR(db.config.premiumMonthlyFee)}`}
          icon={<CreditCard className="h-5 w-5" />}
          accent="navy"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-gray-200 bg-white p-5 shadow-soft">
          <h3 className="text-sm font-extrabold text-[#172B2A] mb-1">
            GMV & Komisi Platform per Merchant (Transaksi Completed)
          </h3>
          <p className="text-xs text-[#6B7280] mb-4">
            Data otomatis diperbarui setiap kali merchant memverifikasi pickup
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={merchantRevenueChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatIDR(Number(val) || 0)} />
                <Bar dataKey="gross" name="GMV (Rp)" fill="#228B57" radius={[4, 4, 0, 0]} />
                <Bar dataKey="commission" name="Komisi LASTBITE (Rp)" fill="#F4A340" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-soft space-y-4">
          <h3 className="text-sm font-extrabold text-[#172B2A]">
            Ringkasan Asumsi Unit Economics (BMC)
          </h3>
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between rounded-xl bg-[#F8FAF7] px-3.5 py-2.5">
              <span className="text-[#6B7280]">Komisi Transaksi</span>
              <span className="font-extrabold text-[#176B45]">
                {Math.round(db.config.commissionRate * 100)}%
              </span>
            </div>
            <div className="flex justify-between rounded-xl bg-[#F8FAF7] px-3.5 py-2.5">
              <span className="text-[#6B7280]">Langganan Merchant Premium</span>
              <span className="font-extrabold text-[#172B2A]">
                {formatIDR(db.config.premiumMonthlyFee)} / bln
              </span>
            </div>
            <div className="flex justify-between rounded-xl bg-[#F8FAF7] px-3.5 py-2.5">
              <span className="text-[#6B7280]">Asumsi Biaya Variabel Transaksi</span>
              <span className="font-extrabold text-[#172B2A]">
                {(db.config.variableTransactionCostRate * 100).toFixed(1)}% GMV
              </span>
            </div>
            <div className="flex justify-between rounded-xl bg-[#F8FAF7] px-3.5 py-2.5">
              <span className="text-[#6B7280]">Asumsi Biaya Tetap Bulanan</span>
              <span className="font-extrabold text-[#172B2A]">
                {formatIDR(db.config.fixedMonthlyCostAssumption)}
              </span>
            </div>
            <div className="flex justify-between rounded-xl bg-[#EAF5ED] px-3.5 py-2.5 text-[#176B45]">
              <span className="font-semibold">Target BEP Skenario Proposal</span>
              <span className="font-extrabold">~{db.config.bepMerchantAssumption} merchant aktif</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminUsersPage: React.FC = () => {
  const { db, commitDb, addToast } = useApp();
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'CUSTOMER' | 'MERCHANT' | 'ADMIN'>('ALL');

  const users = db.users.filter((u) => (roleFilter === 'ALL' ? true : u.role === roleFilter));

  const handleToggle = (userId: string) => {
    const res = toggleUserStatus(db, userId);
    if (res.error) {
      addToast({ type: 'error', title: 'Gagal', description: res.error });
      return;
    }
    commitDb(res.db);
    addToast({ type: 'info', title: 'Status pengguna diperbarui.' });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-[#172B2A]">
          Manajemen Pengguna ({users.length})
        </h2>
        <div className="flex gap-1.5">
          {(['ALL', 'CUSTOMER', 'MERCHANT', 'ADMIN'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                roleFilter === r
                  ? 'bg-[#176B45] text-white'
                  : 'border border-gray-200 bg-white text-[#6B7280]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-soft">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8FAF7] border-b border-gray-200 text-[#6B7280]">
            <tr>
              <th className="px-4 py-3">Nama & Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Area</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-bold text-[#172B2A]">{u.name}</p>
                  <p className="text-[#6B7280]">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={u.role === 'ADMIN' ? 'blue' : u.role === 'MERCHANT' ? 'orange' : 'green'}>
                    {u.role}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-[#6B7280]">{u.area}</td>
                <td className="px-4 py-3">
                  <Badge variant={u.status === 'ACTIVE' ? 'green' : 'red'}>{u.status}</Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  {u.role !== 'ADMIN' && (
                    <button
                      onClick={() => handleToggle(u.id)}
                      className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold text-[#172B2A] hover:bg-gray-50"
                    >
                      {u.status === 'ACTIVE' ? 'Suspend' : 'Aktifkan'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminMerchantsPage: React.FC = () => {
  const { db, commitDb, addToast } = useApp();

  const handleStatus = (
    merchantId: string,
    status: 'APPROVED' | 'REJECTED' | 'SUSPENDED'
  ) => {
    const res = updateMerchantVerification(db, merchantId, status);
    if (res.error) {
      addToast({ type: 'error', title: 'Gagal', description: res.error });
      return;
    }
    commitDb(res.db);
    addToast({
      type: 'success',
      title: `Merchant diperbarui menjadi ${status}`,
      description: 'Notifikasi verifikasi telah dikirim ke akun merchant.',
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#172B2A]">
          Verifikasi & Manajemen Merchant ({db.merchants.length})
        </h2>
        <p className="text-xs text-[#6B7280]">
          Setujui pendaftaran merchant baru (seperti Warung Roti Nusantara) agar dapat tampil di marketplace publik.
        </p>
      </div>

      <div className="space-y-3">
        {db.merchants.map((m) => {
          const badge = getMerchantStatusBadge(m.verificationStatus);
          const owner = db.users.find((u) => u.id === m.userId);
          const prodCount = db.products.filter((p) => p.merchantId === m.id).length;

          return (
            <div
              key={m.id}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <img
                  src={m.logoUrl}
                  alt={m.storeName}
                  className="h-14 w-14 rounded-xl object-cover shrink-0 border border-gray-100"
                />
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-extrabold text-[#172B2A]">{m.storeName}</p>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                    <span className="rounded-md bg-gray-100 px-2 py-0.5 font-semibold text-gray-600">
                      {m.businessType}
                    </span>
                  </div>
                  <p className="text-[#6B7280]">{m.address}</p>
                  <p className="text-[#6B7280]">
                    PIC: <strong className="text-[#172B2A]">{owner?.name}</strong> ({owner?.email}) • {prodCount} listing
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                {m.verificationStatus !== 'APPROVED' && (
                  <button
                    onClick={() => handleStatus(m.id, 'APPROVED')}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#228B57] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#176B45]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </button>
                )}
                {m.verificationStatus === 'PENDING' && (
                  <button
                    onClick={() => handleStatus(m.id, 'REJECTED')}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                )}
                {m.verificationStatus === 'APPROVED' && (
                  <button
                    onClick={() => handleStatus(m.id, 'SUSPENDED')}
                    className="inline-flex items-center gap-1 rounded-xl border border-gray-300 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    Suspend
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const AdminProductsPage: React.FC = () => {
  const { db, commitDb, addToast } = useApp();

  const handleModerate = (productId: string) => {
    const res = toggleProductModeration(db, productId);
    if (res.error) return;
    commitDb(res.db);
    addToast({ type: 'info', title: 'Status moderasi produk diperbarui.' });
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-extrabold text-[#172B2A]">
        Monitoring & Moderasi Produk ({db.products.length})
      </h2>
      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-soft">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8FAF7] border-b border-gray-200 text-[#6B7280]">
            <tr>
              <th className="px-4 py-3">Produk</th>
              <th className="px-4 py-3">Merchant</th>
              <th className="px-4 py-3">Harga Surplus</th>
              <th className="px-4 py-3">Stok</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Moderasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {db.products.map((p) => {
              const merchant = db.merchants.find((m) => m.id === p.merchantId);
              const badge = getProductStatusBadge(p.status);
              return (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-bold text-[#172B2A]">{p.name}</td>
                  <td className="px-4 py-3 text-[#6B7280]">{merchant?.storeName}</td>
                  <td className="px-4 py-3 font-extrabold text-[#176B45]">
                    {formatIDR(p.surplusPrice)}
                  </td>
                  <td className="px-4 py-3 font-bold">{p.stock}</td>
                  <td className="px-4 py-3">
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleModerate(p.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                        p.status === 'DISABLED_BY_ADMIN'
                          ? 'bg-[#EAF5ED] text-[#176B45]'
                          : 'border border-red-200 text-red-600 hover:bg-red-50'
                      }`}
                    >
                      {p.status === 'DISABLED_BY_ADMIN' ? 'Aktifkan Kembali' : 'Nonaktifkan'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminOrdersTransactionsPage: React.FC = () => {
  const { db } = useApp();
  const rev = computeRevenueSummary(db);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <KPICard
          label="Total GMV (Completed)"
          value={formatIDR(rev.grossSales)}
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <KPICard
          label="Total Komisi LASTBITE"
          value={formatIDR(rev.platformCommission)}
          subtext={`Tarif aktif: ${Math.round(db.config.commissionRate * 100)}%`}
          icon={<CreditCard className="h-5 w-5" />}
          accent="orange"
        />
        <KPICard
          label="Net Pendapatan Merchant"
          value={formatIDR(rev.netMerchantRevenue)}
          icon={<Store className="h-5 w-5" />}
          accent="navy"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-soft">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8FAF7] border-b border-gray-200 text-[#6B7280]">
            <tr>
              <th className="px-4 py-3">Order & Waktu</th>
              <th className="px-4 py-3">Customer / Merchant</th>
              <th className="px-4 py-3">Pembayaran (Demo)</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Subtotal</th>
              <th className="px-4 py-3 text-right">Komisi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {db.orders.map((o) => {
              const cust = db.users.find((u) => u.id === o.customerId);
              const merch = db.merchants.find((m) => m.id === o.merchantId);
              const pay = db.payments.find((p) => p.orderId === o.id);
              const badge = getOrderStatusBadge(o.status);
              return (
                <tr key={o.id}>
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-[#172B2A]">{o.orderNumber}</p>
                    <p className="text-[11px] text-[#6B7280]">{formatDateTime(o.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#172B2A]">{cust?.name}</p>
                    <p className="text-[#6B7280]">{merch?.storeName}</p>
                  </td>
                  <td className="px-4 py-3 text-[#6B7280]">
                    <p>{pay?.method.replace(/_/g, ' ')}</p>
                    <p className="font-semibold text-[#172B2A]">{pay?.status}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-bold">{formatIDR(o.subtotal)}</td>
                  <td className="px-4 py-3 text-right font-extrabold text-[#176B45]">
                    {o.status === 'COMPLETED' ? formatIDR(o.commissionAmount) : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminReportsPage: React.FC = () => {
  const { db, commitDb, addToast } = useApp();
  const [notes, setNotes] = useState<Record<string, string>>({});

  const cancelledCount = db.orders.filter((o) => o.status === 'CANCELLED').length;
  const expiredProducts = db.products.filter((p) => p.status === 'EXPIRED').length;

  const handleResolve = (reportId: string, status: 'IN_REVIEW' | 'RESOLVED') => {
    const res = updateReportStatus(
      db,
      reportId,
      status,
      notes[reportId] || 'Ditindaklanjuti oleh tim operasional admin LASTBITE.'
    );
    if (res.error) return;
    commitDb(res.db);
    addToast({ type: 'success', title: `Laporan diperbarui ke ${status}` });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <KPICard
          label="Total Keluhan Masuk"
          value={db.reports.length}
          subtext={`${db.reports.filter((r) => r.status !== 'RESOLVED').length} perlu tindak lanjut`}
          icon={<Flag className="h-5 w-5" />}
          accent="orange"
        />
        <KPICard
          label="Pesanan Dibatalkan"
          value={cancelledCount}
          subtext="Dipantau untuk evaluasi SLA merchant"
          icon={<XCircle className="h-5 w-5" />}
          accent="navy"
        />
        <KPICard
          label="Listing Kedaluwarsa"
          value={expiredProducts}
          subtext="Otomatis diblokir dari pemesanan"
          icon={<Package className="h-5 w-5" />}
        />
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-extrabold text-[#172B2A]">Daftar Laporan & Keluhan Pengguna</h3>
        {db.reports.map((rep) => {
          const reporter = db.users.find((u) => u.id === rep.reporterUserId);
          const merchant = db.merchants.find((m) => m.id === rep.targetMerchantId);
          const badge = getReportStatusBadge(rep.status);

          return (
            <div
              key={rep.id}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-soft space-y-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                  <span className="font-bold text-[#172B2A]">{rep.category}</span>
                  <span className="text-[#6B7280]">• {formatDateTime(rep.createdAt)}</span>
                </div>
                <span className="text-[#6B7280]">
                  Pelapor: <strong>{reporter?.name}</strong> • Merchant: <strong>{merchant?.storeName || '-'}</strong>
                </span>
              </div>

              <p className="text-sm text-[#172B2A]">{rep.description}</p>
              {rep.adminNote && (
                <p className="rounded-xl bg-[#EAF5ED] p-3 text-[#176B45]">
                  <strong>Catatan Admin:</strong> {rep.adminNote}
                </p>
              )}

              {rep.status !== 'RESOLVED' && (
                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <input
                    value={notes[rep.id] || ''}
                    onChange={(e) => setNotes({ ...notes, [rep.id]: e.target.value })}
                    placeholder="Tambahkan catatan penyelesaian admin..."
                    className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-xs"
                  />
                  <button
                    onClick={() => handleResolve(rep.id, 'IN_REVIEW')}
                    className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 font-bold text-amber-800"
                  >
                    Tinjau
                  </button>
                  <button
                    onClick={() => handleResolve(rep.id, 'RESOLVED')}
                    className="rounded-xl bg-[#228B57] px-4 py-2 font-bold text-white"
                  >
                    Tandai Selesai
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const AdminImpactPage: React.FC = () => {
  const { db } = useApp();
  const impact = computePlatformImpact(db);

  return (
    <div className="space-y-6">
      <DemoDataBanner />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KPICard
          label="Total Paket Terselamatkan"
          value={`${impact.totalPacksRescued} paket`}
          subtext={`${impact.orderPacksRescued} dari penjualan + ${impact.donationPacksRescued} donasi`}
          icon={<Leaf className="h-5 w-5" />}
        />
        <KPICard
          label="Berat Makanan Tersalurkan"
          value={formatWeightKg(impact.totalWeightGrams)}
          subtext={`Penjualan ${formatWeightKg(impact.orderWeightGrams)} • Donasi ${formatWeightKg(impact.donationWeightGrams)}`}
          icon={<Scale className="h-5 w-5" />}
        />
        <KPICard
          label="Nilai Ekonomi Tersalurkan"
          value={formatIDR(impact.economicValueIdr)}
          subtext={`Hemat konsumen: ${formatIDR(impact.customerSavingsIdr)}`}
          icon={<TrendingUp className="h-5 w-5" />}
          accent="orange"
        />
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-soft">
        <h3 className="text-base font-extrabold text-[#172B2A] mb-4">
          Log Impact Records Terverifikasi (Completed Orders & Distributed Donations)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 text-[#6B7280]">
              <tr>
                <th className="py-2.5 pr-4">Waktu</th>
                <th className="py-2.5 pr-4">Sumber</th>
                <th className="py-2.5 pr-4">Merchant</th>
                <th className="py-2.5 pr-4">Paket</th>
                <th className="py-2.5 pr-4">Berat</th>
                <th className="py-2.5 text-right">Nilai Ekonomi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {db.impactRecords.map((rec) => {
                const merchant = db.merchants.find((m) => m.id === rec.merchantId);
                return (
                  <tr key={rec.id}>
                    <td className="py-3 pr-4 text-[#6B7280]">{formatDateTime(rec.recordedAt)}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={rec.sourceType === 'ORDER_COMPLETED' ? 'green' : 'blue'}>
                        {rec.sourceType === 'ORDER_COMPLETED' ? 'Transaksi Selesai' : 'Donasi Demo'}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 font-bold text-[#172B2A]">{merchant?.storeName}</td>
                    <td className="py-3 pr-4">{rec.packsRescued}</td>
                    <td className="py-3 pr-4 font-bold text-[#176B45]">
                      {formatWeightKg(rec.weightGrams)}
                    </td>
                    <td className="py-3 text-right font-bold">{formatIDR(rec.economicValueIdr)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const AdminSettingsPage: React.FC = () => {
  const { db, commitDb, addToast } = useApp();
  const [commissionPct, setCommissionPct] = useState(Math.round(db.config.commissionRate * 100));
  const [premiumFee, setPremiumFee] = useState(db.config.premiumMonthlyFee);
  const [allowCash, setAllowCash] = useState(db.config.allowCashAtPickup);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updatePlatformConfig(db, {
      commissionRate: commissionPct / 100,
      premiumMonthlyFee: Number(premiumFee),
      allowCashAtPickup: allowCash,
    });
    if (res.error) {
      addToast({ type: 'error', title: 'Pengaturan Tidak Valid', description: res.error });
      return;
    }
    commitDb(res.db);
    addToast({
      type: 'success',
      title: 'Asumsi Model Bisnis Diperbarui',
      description: `Komisi transaksi baru: ${commissionPct}%, Premium: ${formatIDR(premiumFee)}/bln.`,
    });
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-xl rounded-2xl border border-gray-200 bg-white p-6 shadow-soft space-y-5"
    >
      <div>
        <h2 className="text-lg font-extrabold text-[#172B2A]">
          Konfigurasi Parameter Bisnis BMC (Configurable)
        </h2>
        <p className="text-xs text-[#6B7280] mt-1">
          Seluruh angka di sini merupakan asumsi business plan yang dapat diubah secara dinamis untuk
          menguji sensitivitas model bisnis saat presentasi.
        </p>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#172B2A] mb-1">
          Komisi Platform per Transaksi (%)
        </label>
        <input
          type="number"
          min={0}
          max={50}
          value={commissionPct}
          onChange={(e) => setCommissionPct(Number(e.target.value))}
          className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-bold"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[#172B2A] mb-1">
          Tarif Langganan Merchant Premium (Rp / bulan)
        </label>
        <input
          type="number"
          min={0}
          step={1000}
          value={premiumFee}
          onChange={(e) => setPremiumFee(Number(e.target.value))}
          className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-bold"
        />
      </div>

      <label className="flex items-center gap-2.5 text-sm font-semibold text-[#172B2A]">
        <input
          type="checkbox"
          checked={allowCash}
          onChange={(e) => setAllowCash(e.target.checked)}
        />
        Aktifkan opsi simulasi Cash at Pickup pada checkout
      </label>

      <button
        type="submit"
        className="rounded-xl bg-[#228B57] px-6 py-2.5 text-sm font-extrabold text-white hover:bg-[#176B45]"
      >
        Simpan Konfigurasi Platform
      </button>
    </form>
  );
};

export const AdminDashboard: React.FC = () => (
  <DashboardLayout
    title="LASTBITE Admin Control Panel"
    subtitle="Tata Kelola Marketplace, Verifikasi Merchant, Transaksi & Impact Analytics (Denpasar Pilot)"
    roleLabel="Administrator"
    navItems={ADMIN_NAV}
  >
    <Routes>
      <Route index element={<AdminOverview />} />
      <Route path="users" element={<AdminUsersPage />} />
      <Route path="merchants" element={<AdminMerchantsPage />} />
      <Route path="products" element={<AdminProductsPage />} />
      <Route path="orders" element={<AdminOrdersTransactionsPage />} />
      <Route path="reports" element={<AdminReportsPage />} />
      <Route path="impact" element={<AdminImpactPage />} />
      <Route path="surplus-insights" element={<SurplusInsightsPanel />} />
      <Route path="settings" element={<AdminSettingsPage />} />
    </Routes>
  </DashboardLayout>
);
