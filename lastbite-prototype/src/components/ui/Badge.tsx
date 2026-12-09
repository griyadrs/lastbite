import React from 'react';
import {
  DonationStatus,
  MerchantVerificationStatus,
  OrderStatus,
  ProductStatus,
  ReportStatus,
} from '../../types/entities';

type BadgeVariant = 'green' | 'orange' | 'blue' | 'amber' | 'red' | 'gray';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  green: 'bg-[#EAF5ED] text-[#176B45] border-[#C5E4CE]',
  orange: 'bg-orange-50 text-orange-800 border-orange-200',
  blue: 'bg-blue-50 text-blue-800 border-blue-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  gray: 'bg-gray-100 text-gray-700 border-gray-200',
};

export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}> = ({ children, variant = 'green', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${VARIANT_CLASSES[variant]} ${className}`}
  >
    {children}
  </span>
);

export function getOrderStatusBadge(status: OrderStatus): { label: string; variant: BadgeVariant } {
  switch (status) {
    case 'PENDING_PAYMENT':
      return { label: 'Pending Payment', variant: 'amber' };
    case 'CONFIRMED':
      return { label: 'Confirmed', variant: 'blue' };
    case 'READY_FOR_PICKUP':
      return { label: 'Ready for Pickup', variant: 'orange' };
    case 'COMPLETED':
      return { label: 'Completed', variant: 'green' };
    case 'CANCELLED':
      return { label: 'Cancelled', variant: 'red' };
    case 'EXPIRED':
      return { label: 'Expired', variant: 'gray' };
  }
}

export function getMerchantStatusBadge(
  status: MerchantVerificationStatus
): { label: string; variant: BadgeVariant } {
  switch (status) {
    case 'APPROVED':
      return { label: 'Terverifikasi', variant: 'green' };
    case 'PENDING':
      return { label: 'Menunggu Verifikasi', variant: 'amber' };
    case 'REJECTED':
      return { label: 'Ditolak', variant: 'red' };
    case 'SUSPENDED':
      return { label: 'Ditangguhkan', variant: 'gray' };
  }
}

export function getProductStatusBadge(status: ProductStatus): { label: string; variant: BadgeVariant } {
  switch (status) {
    case 'ACTIVE':
      return { label: 'Tersedia', variant: 'green' };
    case 'SOLD_OUT':
      return { label: 'Habis', variant: 'gray' };
    case 'EXPIRED':
      return { label: 'Expired', variant: 'red' };
    case 'DISABLED_BY_ADMIN':
      return { label: 'Dinonaktifkan Admin', variant: 'red' };
  }
}

export function getDonationStatusBadge(status: DonationStatus): { label: string; variant: BadgeVariant } {
  switch (status) {
    case 'OFFERED':
      return { label: 'Ditawarkan', variant: 'blue' };
    case 'REQUESTED':
      return { label: 'Diminta Mitra', variant: 'amber' };
    case 'DISTRIBUTED':
      return { label: 'Tersalurkan (Demo)', variant: 'green' };
    case 'CANCELLED':
      return { label: 'Dibatalkan', variant: 'gray' };
  }
}

export function getReportStatusBadge(status: ReportStatus): { label: string; variant: BadgeVariant } {
  switch (status) {
    case 'OPEN':
      return { label: 'Terbuka', variant: 'red' };
    case 'IN_REVIEW':
      return { label: 'Ditinjau', variant: 'amber' };
    case 'RESOLVED':
      return { label: 'Selesai', variant: 'green' };
  }
}
