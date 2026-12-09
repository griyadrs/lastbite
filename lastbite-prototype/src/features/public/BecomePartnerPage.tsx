import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Store, TrendingUp } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { DENPASAR_AREAS } from '../../config/platformConfig';
import { MerchantProfile } from '../../types/entities';
import { registerPartnerApplication } from '../../services/adminService';
import { formatIDR } from '../../utils/formatters';

export const BecomePartnerPage: React.FC = () => {
  const { db, commitDb, addToast } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    ownerName: '',
    email: '',
    phone: '',
    storeName: '',
    businessType: 'Bakery' as MerchantProfile['businessType'],
    area: 'Renon',
    address: '',
    description: '',
  });
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = registerPartnerApplication(db, form);
    if (res.error) {
      setError(res.error);
      return;
    }
    commitDb(res.db);
    setSubmitted(true);
    addToast({
      type: 'success',
      title: 'Pendaftaran Mitra Terkirim!',
      description: 'Masuk ke Admin Panel → Merchants untuk menyetujui pendaftaran demo ini.',
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF5ED] px-3 py-1 text-xs font-bold text-[#176B45]">
            <Store className="h-3.5 w-3.5" /> Mitra Kuliner Denpasar
          </span>
          <h1 className="text-3xl font-extrabold text-[#172B2A]">
            Ubah Surplus Makanan Menjadi Pendapatan Tambahan
          </h1>
          <p className="text-sm text-[#6B7280] leading-relaxed">
            Jangan biarkan makanan yang masih layak terbuang begitu saja. LASTBITE membantu toko
            roti, kafe, restoran, supermarket, dan UMKM kuliner menjangkau pembeli baru tanpa biaya
            tetap awal.
          </p>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#172B2A]">
              <TrendingUp className="h-4 w-4 text-[#228B57]" />
              Skema Model Bisnis (Asumsi BMC)
            </div>
            <ul className="space-y-2 text-[#6B7280]">
              <li>• <strong>Pendaftaran & Fitur Dasar:</strong> Rp0 (Gratis selama pilot)</li>
              <li>
                • <strong>Komisi Transaksi Berhasil:</strong>{' '}
                {Math.round(db.config.commissionRate * 100)}% per transaksi selesai
              </li>
              <li>
                • <strong>Paket Merchant Premium (Opsional):</strong>{' '}
                {formatIDR(db.config.premiumMonthlyFee)}/bulan untuk analitik pola surplus lanjutan
              </li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className="rounded-3xl border border-[#C5E4CE] bg-white p-8 text-center shadow-soft space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF5ED] text-[#176B45]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-extrabold text-[#172B2A]">
                Pengajuan Mitra Berhasil Dicatat!
              </h2>
              <p className="text-sm text-[#6B7280] max-w-md mx-auto">
                Toko <strong>{form.storeName}</strong> kini berstatus <strong>PENDING</strong>. Anda
                dapat berpindah ke role <strong>Admin</strong> melalui bar demo di atas untuk
                menyetujui (Approve) pendaftaran ini secara langsung.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <Link
                  to="/login"
                  className="rounded-xl bg-[#228B57] px-5 py-2.5 text-sm font-bold text-white"
                >
                  Masuk Demo Login
                </Link>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ ...form, storeName: '', email: '', ownerName: '' });
                  }}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-bold text-[#172B2A]"
                >
                  Daftar Usaha Lain
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-gray-200/80 bg-white p-6 sm:p-8 shadow-soft space-y-4"
            >
              <h2 className="text-xl font-extrabold text-[#172B2A]">
                Formulir Pendaftaran Mitra (Demo)
              </h2>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#172B2A] mb-1">
                    Nama Pemilik / PIC *
                  </label>
                  <input
                    required
                    value={form.ownerName}
                    onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                    placeholder="Contoh: Ni Made Dewi"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#172B2A] mb-1">
                    Nama Usaha / Toko *
                  </label>
                  <input
                    required
                    value={form.storeName}
                    onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                    placeholder="Contoh: Renon Artisan Bakehouse"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#172B2A] mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="toko@email.demo"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#172B2A] mb-1">No. Telepon</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#172B2A] mb-1">Jenis Usaha</label>
                  <select
                    value={form.businessType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        businessType: e.target.value as MerchantProfile['businessType'],
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="Bakery">Bakery / Toko Roti</option>
                    <option value="Cafe">Kafe</option>
                    <option value="Restaurant">Restoran</option>
                    <option value="UMKM Kuliner">UMKM Kuliner</option>
                    <option value="Supermarket">Supermarket / Ritel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#172B2A] mb-1">
                    Kawasan Denpasar
                  </label>
                  <select
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm"
                  >
                    {DENPASAR_AREAS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#172B2A] mb-1">Alamat Lengkap</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Jl. Tukad Badung No. ..., Denpasar"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#172B2A] mb-1">
                  Deskripsi Singkat Produk Surplus
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Ceritakan jenis makanan surplus harian yang ingin ditawarkan..."
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#228B57] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#176B45]"
              >
                Kirim Pengajuan Mitra (Masuk Antrean Verifikasi Admin)
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
