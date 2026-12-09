import { LastbiteDatabase } from '../types/entities';

export interface PlatformImpactStats {
  totalPacksRescued: number;
  orderPacksRescued: number;
  donationPacksRescued: number;
  totalWeightGrams: number;
  orderWeightGrams: number;
  donationWeightGrams: number;
  economicValueIdr: number;
  customerSavingsIdr: number;
  activeMerchantsCount: number;
  totalCustomersCount: number;
  completedOrdersCount: number;
  distributedDonationsCount: number;
}

/**
 * Seluruh angka dampak dihitung secara ketat dari ImpactRecords yang berasal dari
 * pesanan berstatus COMPLETED dan donasi berstatus DISTRIBUTED — bukan dari listing aktif.
 * Tidak mencantumkan klaim pengurangan emisi CO2 tanpa metodologi terverifikasi.
 */
export function computePlatformImpact(db: LastbiteDatabase): PlatformImpactStats {
  const orderRecords = db.impactRecords.filter((r) => r.sourceType === 'ORDER_COMPLETED');
  const donationRecords = db.impactRecords.filter((r) => r.sourceType === 'DONATION_DISTRIBUTED');

  const orderPacksRescued = orderRecords.reduce((s, r) => s + r.packsRescued, 0);
  const donationPacksRescued = donationRecords.reduce((s, r) => s + r.packsRescued, 0);
  const orderWeightGrams = orderRecords.reduce((s, r) => s + r.weightGrams, 0);
  const donationWeightGrams = donationRecords.reduce((s, r) => s + r.weightGrams, 0);

  return {
    totalPacksRescued: orderPacksRescued + donationPacksRescued,
    orderPacksRescued,
    donationPacksRescued,
    totalWeightGrams: orderWeightGrams + donationWeightGrams,
    orderWeightGrams,
    donationWeightGrams,
    economicValueIdr: db.impactRecords.reduce((s, r) => s + r.economicValueIdr, 0),
    customerSavingsIdr: orderRecords.reduce((s, r) => s + r.customerSavingsIdr, 0),
    activeMerchantsCount: db.merchants.filter((m) => m.verificationStatus === 'APPROVED').length,
    totalCustomersCount: db.users.filter((u) => u.role === 'CUSTOMER').length,
    completedOrdersCount: db.orders.filter((o) => o.status === 'COMPLETED').length,
    distributedDonationsCount: db.donations.filter((d) => d.status === 'DISTRIBUTED').length,
  };
}

export function computeCustomerImpact(db: LastbiteDatabase, customerId: string) {
  const records = db.impactRecords.filter(
    (r) => r.sourceType === 'ORDER_COMPLETED' && r.customerId === customerId
  );
  return {
    packsRescued: records.reduce((s, r) => s + r.packsRescued, 0),
    weightGrams: records.reduce((s, r) => s + r.weightGrams, 0),
    totalSavingsIdr: records.reduce((s, r) => s + r.customerSavingsIdr, 0),
    totalSpentIdr: records.reduce((s, r) => s + r.economicValueIdr, 0),
    completedOrdersCount: records.length,
    records,
  };
}

export function computeMerchantImpact(db: LastbiteDatabase, merchantId: string) {
  const records = db.impactRecords.filter((r) => r.merchantId === merchantId);
  return {
    packsRescued: records.reduce((s, r) => s + r.packsRescued, 0),
    weightGrams: records.reduce((s, r) => s + r.weightGrams, 0),
    economicValueIdr: records.reduce((s, r) => s + r.economicValueIdr, 0),
  };
}
