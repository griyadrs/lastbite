import React from 'react';
import { PackageSearch } from 'lucide-react';

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF5ED] text-[#176B45]">
      <PackageSearch className="h-7 w-7" />
    </div>
    <h3 className="mt-4 text-base font-bold text-[#172B2A]">{title}</h3>
    <p className="mt-1.5 max-w-md text-sm text-[#6B7280]">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
