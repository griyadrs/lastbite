import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const FoodSafetyNotice: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="rounded-xl border border-[#C5E4CE] bg-[#EAF5ED]/70 p-4 text-[#172B2A]">
    <div className="flex items-start gap-3">
      <ShieldCheck className="h-5 w-5 shrink-0 text-[#176B45] mt-0.5" />
      <div className="space-y-1 text-xs sm:text-sm">
        <p className="font-bold text-[#176B45]">Standar Keamanan Pangan LASTBITE</p>
        <p className="text-[#172B2A]/85 leading-relaxed">
          {compact
            ? 'Merchant bertanggung jawab penuh atas kelayakan, penyimpanan, dan informasi keamanan pangan produk. LASTBITE tidak menyatakan keamanan produk hanya dari foto atau tanggal.'
            : 'LASTBITE hanya memfasilitasi makanan surplus yang masih aman dan layak dikonsumsi. Platform tidak menilai kelayakan pangan semata-mata dari foto atau tanggal. Merchant bertanggung jawab penuh terhadap proses produksi, penyimpanan, informasi alergen, dan kepatuhan standar keamanan pangan yang berlaku.'}
        </p>
      </div>
    </div>
  </div>
);
