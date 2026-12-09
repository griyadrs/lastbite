import React from 'react';
import { Clock } from 'lucide-react';
import { useCountdown } from '../../hooks/useCountdown';

export const CountdownBadge: React.FC<{ targetIso: string }> = ({ targetIso }) => {
  const { isExpired, label, isUrgent } = useCountdown(targetIso);

  if (isExpired) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-gray-800/90 px-2.5 py-1 text-xs font-semibold text-white">
        <Clock className="h-3.5 w-3.5" />
        Berakhir
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
        isUrgent
          ? 'bg-[#F4A340] text-[#172B2A]'
          : 'bg-[#172B2A]/85 text-white'
      }`}
    >
      <Clock className="h-3.5 w-3.5" />
      {isUrgent ? `Last Call: ${label}` : `Sisa ${label}`}
    </span>
  );
};
