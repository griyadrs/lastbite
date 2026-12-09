import { ImpactRecord, LastbiteDatabase, Order } from '../types/entities';
import { generateId } from '../utils/formatters';
import { pushNotification } from './notificationService';

export interface PickupVerificationResult {
  db: LastbiteDatabase;
  success: boolean;
  message: string;
  order?: Order;
}

export function verifyPickupCode(
  db: LastbiteDatabase,
  merchantId: string,
  verifierUserId: string,
  rawCode: string
): PickupVerificationResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { db, success: false, message: 'Masukkan kode pickup terlebih dahulu.' };
  }

  const verification = db.pickupVerifications.find((pv) => pv.pickupCode.toUpperCase() === code);
  if (!verification) {
    return { db, success: false, message: `Kode pickup "${code}" tidak ditemukan dalam sistem.` };
  }

  if (verification.merchantId !== merchantId) {
    return {
      db,
      success: false,
      message: 'Kode pickup ini bukan milik toko Anda. Periksa kembali pesanan pelanggan.',
    };
  }

  // Prevent double completion with the same pickup code
  if (verification.status === 'USED') {
    return {
      db,
      success: false,
      message: `Kode "${code}" sudah pernah digunakan untuk menyelesaikan pesanan sebelumnya.`,
    };
  }

  if (verification.status === 'VOID') {
    return {
      db,
      success: false,
      message: `Kode "${code}" tidak berlaku karena pesanan telah dibatalkan atau kedaluwarsa.`,
    };
  }

  const order = db.orders.find((o) => o.id === verification.orderId);
  if (!order) {
    return { db, success: false, message: 'Data pesanan terkait tidak ditemukan.' };
  }

  if (order.status === 'COMPLETED') {
    return { db, success: false, message: 'Pesanan ini sudah berstatus Completed.' };
  }

  if (!['CONFIRMED', 'READY_FOR_PICKUP'].includes(order.status)) {
    return {
      db,
      success: false,
      message: `Pesanan berstatus "${order.status}" dan tidak dapat diverifikasi.`,
    };
  }

  const nowIso = new Date().toISOString();
  const items = db.orderItems.filter((i) => i.orderId === order.id);
  const packsRescued = items.reduce((sum, i) => sum + i.quantity, 0);
  const customerSavingsIdr = Math.max(0, order.originalTotal - order.subtotal);

  const completedOrder: Order = {
    ...order,
    status: 'COMPLETED',
    updatedAt: nowIso,
    completedAt: nowIso,
  };

  const impactRecord: ImpactRecord = {
    id: generateId('imp'),
    sourceType: 'ORDER_COMPLETED',
    orderId: order.id,
    customerId: order.customerId,
    merchantId: order.merchantId,
    packsRescued,
    weightGrams: order.totalWeightGrams,
    customerSavingsIdr,
    economicValueIdr: order.subtotal,
    recordedAt: nowIso,
  };

  let nextDb: LastbiteDatabase = {
    ...db,
    orders: db.orders.map((o) => (o.id === order.id ? completedOrder : o)),
    payments: db.payments.map((p) =>
      p.orderId === order.id && p.status === 'UNPAID'
        ? { ...p, status: 'PAID', paidAt: nowIso }
        : p
    ),
    pickupVerifications: db.pickupVerifications.map((pv) =>
      pv.id === verification.id
        ? { ...pv, status: 'USED', verifiedAt: nowIso, verifiedByUserId: verifierUserId }
        : pv
    ),
    impactRecords: [impactRecord, ...db.impactRecords],
  };

  nextDb = pushNotification(nextDb, {
    recipientUserId: order.customerId,
    type: 'PICKUP_VERIFIED',
    title: 'Pickup Berhasil Diverifikasi!',
    message: `Pesanan ${order.orderNumber} selesai diambil. Anda turut menyelamatkan ${(
      order.totalWeightGrams / 1000
    ).toFixed(2)} kg makanan!`,
    relatedEntityId: order.id,
  });

  return {
    db: nextDb,
    success: true,
    message: `Verifikasi berhasil! Pesanan ${order.orderNumber} kini berstatus Completed dan dicatat ke laporan pendapatan & dampak.`,
    order: completedOrder,
  };
}
