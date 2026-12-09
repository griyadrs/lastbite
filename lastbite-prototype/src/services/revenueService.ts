import { LastbiteDatabase, Order } from '../types/entities';

export interface RevenueBreakdown {
  grossSales: number;
  platformCommission: number;
  netMerchantRevenue: number;
  variableCostEstimate: number;
  eligibleOrderCount: number;
  completedOrderCount: number;
}

export function calculateOrderFinancials(subtotal: number, commissionRate: number) {
  const safeSubtotal = Math.max(0, Math.round(subtotal));
  const commissionAmount = Math.round(safeSubtotal * commissionRate);
  const netMerchantRevenue = safeSubtotal - commissionAmount;
  return {
    subtotal: safeSubtotal,
    commissionRate,
    commissionAmount,
    netMerchantRevenue,
  };
}

/**
 * Komisi LASTBITE & Net Merchant Revenue hanya dihitung dari transaksi berhasil
 * (status COMPLETED, atau transaksi sukses yang telah dibayar dan tidak dibatalkan).
 * Untuk konsistensi laporan final di seluruh dashboard, default memakai COMPLETED,
 * dan juga menyediakan angka confirmedPipeline untuk visibilitas.
 */
export function computeRevenueSummary(
  db: LastbiteDatabase,
  merchantId?: string,
  includeConfirmedPaid = false
): RevenueBreakdown {
  const validStatuses: Order['status'][] = includeConfirmedPaid
    ? ['CONFIRMED', 'READY_FOR_PICKUP', 'COMPLETED']
    : ['COMPLETED'];

  const relevantOrders = db.orders.filter((o) => {
    if (merchantId && o.merchantId !== merchantId) return false;
    return validStatuses.includes(o.status);
  });

  const grossSales = relevantOrders.reduce((sum, o) => sum + o.subtotal, 0);
  const platformCommission = relevantOrders.reduce((sum, o) => sum + o.commissionAmount, 0);
  const netMerchantRevenue = grossSales - platformCommission;
  const variableCostEstimate = Math.round(grossSales * db.config.variableTransactionCostRate);

  return {
    grossSales,
    platformCommission,
    netMerchantRevenue,
    variableCostEstimate,
    eligibleOrderCount: relevantOrders.length,
    completedOrderCount: relevantOrders.filter((o) => o.status === 'COMPLETED').length,
  };
}
