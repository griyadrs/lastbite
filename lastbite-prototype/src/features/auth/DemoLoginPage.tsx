import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Leaf, Shield, ShoppingBag, Store } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const DemoLoginPage: React.FC = () => {
  const { db, loginAsUser } = useApp();
  const navigate = useNavigate();
  const [selectedEmail, setSelectedEmail] = useState('customer@lastbite.demo');
  const [error, setError] = useState<string | null>(null);

  const handleQuickLogin = (userId: string, destination: string) => {
    loginAsUser(userId);
    navigate(destination);
  };

  const handleFormLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const user = db.users.find(
      (u) => u.email.toLowerCase() === selectedEmail.trim().toLowerCase()
    );
    if (!user) {
      setError('Email demo tidak ditemukan. Pilih salah satu akun demo yang tersedia.');
      return;
    }
    loginAsUser(user.id);
    if (user.role === 'ADMIN') navigate('/admin');
    else if (user.role === 'MERCHANT') navigate('/merchant');
    else navigate('/customer');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="text-center max-w-2xl mx-auto">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#176B45] text-white">
          <Leaf className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold text-[#172B2A]">
          LASTBITE Demo Access Center
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          Pilih salah satu peran di bawah ini untuk langsung mendemonstrasikan alur Customer,
          Merchant, atau Administrator tanpa konfigurasi teknis.
        </p>
      </div>

      {/* Quick Role Cards */}
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <div className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-soft">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF5ED] text-[#176B45]">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-lg font-extrabold text-[#172B2A]">Customer Demo</h2>
          <p className="mt-1 text-xs font-semibold text-[#228B57]">I Made Adi • Denpasar Barat</p>
          <p className="mt-2 flex-1 text-xs text-[#6B7280] leading-relaxed">
            Jelajahi makanan surplus, lakukan checkout & pembayaran demo, lihat kode/QR pickup,
            riwayat pesanan, ulasan, dan statistik kontribusi.
          </p>
          <p className="mt-3 rounded-lg bg-[#F8FAF7] px-3 py-1.5 text-[11px] font-mono text-[#6B7280]">
            customer@lastbite.demo
          </p>
          <button
            onClick={() => handleQuickLogin('usr_cust_1', '/customer')}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#228B57] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#176B45]"
          >
            Masuk sebagai Customer
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-soft">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#F4A340]">
            <Store className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-lg font-extrabold text-[#172B2A]">Merchant Demo</h2>
          <p className="mt-1 text-xs font-semibold text-orange-700">
            Local Bakery Denpasar (Renon)
          </p>
          <p className="mt-2 flex-1 text-xs text-[#6B7280] leading-relaxed">
            Kelola produk surplus (CRUD), atur stok & harga, verifikasi kode pickup pelanggan,
            pantau pendapatan bersih (setelah komisi 12%), dan analitik surplus.
          </p>
          <p className="mt-3 rounded-lg bg-[#F8FAF7] px-3 py-1.5 text-[11px] font-mono text-[#6B7280]">
            merchant@lastbite.demo
          </p>
          <button
            onClick={() => handleQuickLogin('usr_mrc_1', '/merchant')}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#172B2A] px-4 py-2.5 text-sm font-bold text-white hover:bg-black"
          >
            Masuk sebagai Merchant
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-soft">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-[#172B2A]">
            <Shield className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-lg font-extrabold text-[#172B2A]">Admin Demo</h2>
          <p className="mt-1 text-xs font-semibold text-slate-600">Platform Administrator</p>
          <p className="mt-2 flex-1 text-xs text-[#6B7280] leading-relaxed">
            Verifikasi pendaftaran merchant baru, moderasi produk, pantau GMV & komisi platform,
            tangani keluhan, dan lihat laporan dampak lingkungan.
          </p>
          <p className="mt-3 rounded-lg bg-[#F8FAF7] px-3 py-1.5 text-[11px] font-mono text-[#6B7280]">
            admin@lastbite.demo
          </p>
          <button
            onClick={() => handleQuickLogin('usr_admin_1', '/admin')}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#176B45] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#115234]"
          >
            Masuk sebagai Admin
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Email Switch Form for Other Seed Accounts */}
      <form
        onSubmit={handleFormLogin}
        className="mt-8 mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-soft space-y-4"
      >
        <h3 className="text-sm font-extrabold text-[#172B2A]">
          Atau pilih akun demo lainnya (tanpa password)
        </h3>
        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
        <select
          value={selectedEmail}
          onChange={(e) => setSelectedEmail(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm"
        >
          {db.users.map((u) => (
            <option key={u.id} value={u.email}>
              [{u.role}] {u.name} ({u.email})
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="w-full rounded-xl border border-[#228B57] bg-[#EAF5ED] px-4 py-2.5 text-sm font-bold text-[#176B45] hover:bg-[#d8eedf]"
        >
          Masuk dengan Akun Terpilih
        </button>
      </form>
    </div>
  );
};
