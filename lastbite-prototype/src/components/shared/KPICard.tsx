import React from 'react';

interface KPICardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  accent?: 'green' | 'orange' | 'navy';
}

export const KPICard: React.FC<KPICardProps> = ({
  label,
  value,
  subtext,
  icon,
  accent = 'green',
}) => {
  const iconBg =
    accent === 'orange'
      ? 'bg-orange-50 text-[#F4A340]'
      : accent === 'navy'
      ? 'bg-slate-100 text-[#172B2A]'
      : 'bg-[#EAF5ED] text-[#176B45]';

  return (
    <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">{label}</p>
          <p className="mt-2 text-2xl font-extrabold text-[#172B2A]">{value}</p>
          {subtext && <p className="mt-1 text-xs text-[#6B7280]">{subtext}</p>}
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};
