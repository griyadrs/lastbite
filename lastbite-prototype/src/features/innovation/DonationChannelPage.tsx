import React, { useState } from 'react';
import { CheckCircle2, HeartHandshake, MapPin, PlusCircle, Scale } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { createDemoDonation, updateDonationStatus } from '../../services/donationService';
import { formatDateTime, formatWeightKg } from '../../utils/formatters';
import { DemoDataBanner } from '../../components/shared/DemoDataBanner';
import { FoodSafetyNotice } from '../../components/shared/FoodSafetyNotice';
import { Badge, getDonationStatusBadge } from '../../components/ui/Badge';

export const DonationChannelPage: React.FC = () => {
  const { db, currentUser, currentMerchant, commitDb, addToast } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    merchantId: currentMerchant?.id || 'mrc_1',
    partnerId: db.donationPartners[0]?.id || 'dp_1',
    itemSummary: '',
    packsCount: 5,
    totalWeightGrams: 2000,
    notes: '',
  });

  const canManage = currentUser?.role === 'MERCHANT' || currentUser?.role === 'ADMIN';

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createDemoDonation(db, {
      ...form,
      merchantId: currentMerchant?.id || form.merchantId,
    });
    if (res.error) {
      addToast({ type: 'error', title: 'Gagal Membuat Penawaran', description: res.error });
      return;
    }
    commitDb(res.db);
    setShowForm(false);
    setForm({ ...form, itemSummary: '', notes: '' });
    addToast({
      type: 'success',
      title: 'Penawaran Donasi Demo Dibuat',
      description: 'Status awal: OFFERED. Anda dapat menyimulasikan alur penyaluran.',
    });
  };

  const handleAdvance = (donationId: string, nextStatus: 'REQUESTED' | 'DISTRIBUTED') => {
    const res = updateDonationStatus(db, donationId, nextStatus);
    if (res.error) {
      addToast({ type: 'error', title: 'Gagal', description: res.error });
      return;
    }
    commitDb(res.db);
    addToast({
      type: 'success',
      title:
        nextStatus === 'DISTRIBUTED'
          ? 'Donasi Demo Tercatat Tersalurkan!'
          : 'Status Diubah ke Diminta Mitra',
      description:
        nextStatus === 'DISTRIBUTED'
          ? 'Berat makanan donasi kini ditambahkan ke Impact Analytics.'
          : undefined,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#228B57]">
            Inovasi Sosial • Food Donation Channel
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#172B2A]">
            Jalur Penyaluran Makanan ke Lembaga Sosial
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Menghubungkan stok surplus yang masih memenuhi syarat keamanan pangan dengan komunitas
            pangan di Kota Denpasar.
          </p>
        </div>

        {canManage && (
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#228B57] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#176B45]"
          >
            <PlusCircle className="h-4 w-4" />
            Tawarkan Donasi Surplus (Demo)
          </button>
        )}
      </div>

      <DemoDataBanner
        label="MODUL SIMULASI DONASI (DEMO) — Seluruh mitra sosial, permintaan, dan riwayat penyaluran pada halaman ini merupakan data simulasi prototype dan tidak merepresentasikan penyaluran pangan aktual."
      />

      {showForm && canManage && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#C5E4CE] bg-white p-6 shadow-soft space-y-4"
        >
          <h3 className="font-extrabold text-[#172B2A]">Buat Penawaran Donasi Surplus (Demo)</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {currentUser?.role === 'ADMIN' && (
              <div>
                <label className="block text-xs font-bold text-[#172B2A] mb-1">Merchant</label>
                <select
                  value={form.merchantId}
                  onChange={(e) => setForm({ ...form, merchantId: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
                >
                  {db.merchants
                    .filter((m) => m.verificationStatus === 'APPROVED')
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.storeName}
                      </option>
                    ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-[#172B2A] mb-1">
                Lembaga Mitra Sosial (Demo)
              </label>
              <select
                value={form.partnerId}
                onChange={(e) => setForm({ ...form, partnerId: e.target.value })}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm"
              >
                {db.donationPartners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.area})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B2A] mb-1">
                Ringkasan Produk Donasi *
              </label>
              <input
                required
                value={form.itemSummary}
                onChange={(e) => setForm({ ...form, itemSummary: e.target.value })}
                placeholder="Contoh: 6 Paket Roti Manis Produksi Pagi"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#172B2A] mb-1">Jumlah Paket</label>
                <input
                  type="number"
                  min={1}
                  value={form.packsCount}
                  onChange={(e) => setForm({ ...form, packsCount: Number(e.target.value) || 1 })}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#172B2A] mb-1">
                  Total Berat (gram)
                </label>
                <input
                  type="number"
                  min={100}
                  step={100}
                  value={form.totalWeightGrams}
                  onChange={(e) =>
                    setForm({ ...form, totalWeightGrams: Number(e.target.value) || 500 })
                  }
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#172B2A] mb-1">
              Catatan Penanganan & Pengambilan
            </label>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Contoh: Dikemas tertutup, simpan dingin, siap diambil pukul 20:00 WITA"
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold text-[#172B2A]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#228B57] px-5 py-2 text-xs font-bold text-white"
            >
              Publikasikan Donasi Demo
            </button>
          </div>
        </form>
      )}

      {/* Mitra Sosial Cards */}
      <section>
        <h2 className="text-lg font-extrabold text-[#172B2A]">
          Lembaga Mitra Sosial Denpasar (Demo)
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {db.donationPartners.map((partner) => (
            <div
              key={partner.id}
              className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-soft"
            >
              <div className="flex items-center gap-2 text-[#176B45]">
                <HeartHandshake className="h-5 w-5" />
                <span className="text-xs font-bold uppercase">Mitra Komunitas Demo</span>
              </div>
              <h3 className="mt-2 font-extrabold text-[#172B2A]">{partner.name}</h3>
              <p className="mt-1 flex items-center gap-1 text-xs text-[#6B7280]">
                <MapPin className="h-3.5 w-3.5 text-[#228B57]" />
                {partner.address}
              </p>
              <p className="mt-2 text-xs text-[#6B7280] leading-relaxed">{partner.focusArea}</p>
              <p className="mt-3 text-[11px] font-semibold text-[#172B2A]">
                Kontak PIC: {partner.contactPerson}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Donation History & Workflow */}
      <section>
        <h2 className="text-lg font-extrabold text-[#172B2A]">
          Riwayat & Status Penyaluran Donasi (Demo)
        </h2>
        <div className="mt-4 space-y-3">
          {db.donations.map((d) => {
            const merchant = db.merchants.find((m) => m.id === d.merchantId);
            const partner = db.donationPartners.find((p) => p.id === d.partnerId);
            const badge = getDonationStatusBadge(d.status);
            return (
              <div
                key={d.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-soft"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                    <span className="text-xs text-[#6B7280]">{formatDateTime(d.createdAt)}</span>
                  </div>
                  <p className="text-base font-extrabold text-[#172B2A]">{d.itemSummary}</p>
                  <p className="text-xs text-[#6B7280]">
                    Dari <strong className="text-[#172B2A]">{merchant?.storeName}</strong> →{' '}
                    <strong className="text-[#176B45]">{partner?.name}</strong>
                  </p>
                  <p className="text-xs text-[#6B7280]">{d.notes}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <div className="rounded-xl bg-[#F8FAF7] border border-gray-200 px-3.5 py-2 text-xs text-right">
                    <p className="font-extrabold text-[#172B2A]">{d.packsCount} paket</p>
                    <p className="flex items-center justify-end gap-1 text-[#6B7280]">
                      <Scale className="h-3 w-3" /> {formatWeightKg(d.totalWeightGrams)}
                    </p>
                  </div>

                  {canManage && d.status === 'OFFERED' && (
                    <button
                      onClick={() => handleAdvance(d.id, 'REQUESTED')}
                      className="rounded-xl border border-[#228B57] bg-[#EAF5ED] px-3.5 py-2 text-xs font-bold text-[#176B45] hover:bg-[#d8eedf]"
                    >
                      Tandai Diminta Mitra
                    </button>
                  )}
                  {canManage && d.status === 'REQUESTED' && (
                    <button
                      onClick={() => handleAdvance(d.id, 'DISTRIBUTED')}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#228B57] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#176B45]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Konfirmasi Tersalurkan
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <FoodSafetyNotice compact />
    </div>
  );
};
