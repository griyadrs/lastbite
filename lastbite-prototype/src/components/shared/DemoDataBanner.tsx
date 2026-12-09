import React from 'react';
import { Info } from 'lucide-react';

export const DemoDataBanner: React.FC<{
  label?: string;
  compact?: boolean;
}> = ({
  label = 'DEMO DATA — Angka, transaksi, dan statistik pada halaman ini merupakan simulasi prototype untuk demonstrasi Business Model Canvas (BMC), bukan data operasional aktual.',
  compact = false,
}) => (
  <div
    className={`flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 text-amber-900 ${
      compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-xs sm:text-sm'
    }`}
  >
    <Info className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
    <p className="leading-relaxed">{label}</p>
  </div>
);
