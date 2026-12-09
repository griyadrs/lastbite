import { Donation, DonationStatus, ImpactRecord, LastbiteDatabase } from '../types/entities';
import { generateId } from '../utils/formatters';
import { pushNotification } from './notificationService';

export function createDemoDonation(
  db: LastbiteDatabase,
  payload: {
    merchantId: string;
    partnerId: string;
    itemSummary: string;
    packsCount: number;
    totalWeightGrams: number;
    notes: string;
  }
): { db: LastbiteDatabase; error?: string } {
  if (!payload.itemSummary.trim()) return { db, error: 'Ringkasan makanan donasi wajib diisi.' };
  if (payload.packsCount <= 0 || payload.totalWeightGrams <= 0) {
    return { db, error: 'Jumlah paket dan estimasi berat harus lebih dari 0.' };
  }

  const donation: Donation = {
    id: generateId('don'),
    merchantId: payload.merchantId,
    partnerId: payload.partnerId,
    itemSummary: payload.itemSummary.trim(),
    packsCount: payload.packsCount,
    totalWeightGrams: payload.totalWeightGrams,
    status: 'OFFERED',
    notes: payload.notes.trim() || 'Penawaran donasi demo sesuai persyaratan keamanan pangan.',
    isDemo: true,
    createdAt: new Date().toISOString(),
  };

  return {
    db: { ...db, donations: [donation, ...db.donations] },
  };
}

export function updateDonationStatus(
  db: LastbiteDatabase,
  donationId: string,
  nextStatus: DonationStatus
): { db: LastbiteDatabase; error?: string } {
  const donation = db.donations.find((d) => d.id === donationId);
  if (!donation) return { db, error: 'Data donasi tidak ditemukan.' };
  if (donation.status === 'DISTRIBUTED') {
    return { db, error: 'Donasi yang sudah disalurkan tidak dapat diubah lagi.' };
  }

  const nowIso = new Date().toISOString();
  let nextDb: LastbiteDatabase = {
    ...db,
    donations: db.donations.map((d) =>
      d.id === donationId
        ? { ...d, status: nextStatus, distributedAt: nextStatus === 'DISTRIBUTED' ? nowIso : d.distributedAt }
        : d
    ),
  };

  if (nextStatus === 'DISTRIBUTED') {
    const impact: ImpactRecord = {
      id: generateId('imp'),
      sourceType: 'DONATION_DISTRIBUTED',
      donationId: donation.id,
      merchantId: donation.merchantId,
      packsRescued: donation.packsCount,
      weightGrams: donation.totalWeightGrams,
      customerSavingsIdr: 0,
      economicValueIdr: donation.packsCount * 20000,
      recordedAt: nowIso,
    };
    nextDb = {
      ...nextDb,
      impactRecords: [impact, ...nextDb.impactRecords],
    };

    const merchant = nextDb.merchants.find((m) => m.id === donation.merchantId);
    if (merchant) {
      nextDb = pushNotification(nextDb, {
        recipientUserId: merchant.userId,
        type: 'DONATION_UPDATE',
        title: 'Donasi Demo Tersalurkan',
        message: `${donation.itemSummary} (${donation.packsCount} paket) tercatat telah diterima mitra sosial.`,
        relatedEntityId: donation.id,
      });
    }
  }

  return { db: nextDb };
}
