import {
  LastbiteDatabase,
  Order,
  OrderItem,
  OrderStatus,
  Payment,
  PaymentMethod,
  PickupVerification,
  Review,
} from '../types/entities';
import { generateId } from '../utils/formatters';
import { isProductOrderable } from './productService';
import { calculateOrderFinancials } from './revenueService';
import { pushNotification } from './notificationService';

function generatePickupCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const suffix =
    chars[Math.floor(Math.random() * chars.length)] +
    chars[Math.floor(Math.random() * chars.length)];
  return `LB-${num}-${suffix}`;
}

export interface CreateOrderInput {
  customerId: string;
  productId: string;
  quantity: number;
  selectedPickupSlot: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export function createOrderAndCheckout(
  db: LastbiteDatabase,
  input: CreateOrderInput,
  completeDemoPaymentImmediately: boolean
): { db: LastbiteDatabase; order?: Order; error?: string } {
  const customer = db.users.find((u) => u.id === input.customerId && u.role === 'CUSTOMER');
  if (!customer) return { db, error: 'Akun customer tidak valid.' };

  const product = db.products.find((p) => p.id === input.productId);
  if (!product) return { db, error: 'Produk tidak ditemukan.' };

  const merchant = db.merchants.find((m) => m.id === product.merchantId);
  if (!merchant || merchant.verificationStatus !== 'APPROVED') {
    return { db, error: 'Merchant belum terverifikasi atau sedang ditangguhkan.' };
  }

  if (!isProductOrderable(product)) {
    return { db, error: 'Produk ini sudah habis atau melewati batas waktu pemesanan.' };
  }

  if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
    return { db, error: 'Jumlah pembelian harus minimal 1 paket.' };
  }

  if (input.quantity > product.stock) {
    return { db, error: `Stok tersisa hanya ${product.stock} paket. Tidak dapat melebihi stok tersedia.` };
  }

  if (input.paymentMethod === 'CASH_AT_PICKUP_DEMO' && !db.config.allowCashAtPickup) {
    return { db, error: 'Metode Cash at Pickup sedang dinonaktifkan pada konfigurasi demo.' };
  }

  // Server-style recalculation: never trust client subtotal
  const subtotal = product.surplusPrice * input.quantity;
  const originalTotal = product.originalPrice * input.quantity;
  const totalWeightGrams = product.weightGrams * input.quantity;
  const financials = calculateOrderFinancials(subtotal, db.config.commissionRate);

  const nowIso = new Date().toISOString();
  const orderId = generateId('ord');
  const orderNumber = `LB-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(
    100 + Math.random() * 900
  )}`;

  const order: Order = {
    id: orderId,
    orderNumber,
    customerId: customer.id,
    merchantId: merchant.id,
    status: 'PENDING_PAYMENT',
    subtotal: financials.subtotal,
    originalTotal,
    commissionRate: financials.commissionRate,
    commissionAmount: financials.commissionAmount,
    netMerchantRevenue: financials.netMerchantRevenue,
    totalWeightGrams,
    selectedPickupSlot: input.selectedPickupSlot,
    pickupCode: null,
    notes: input.notes?.trim() || undefined,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const orderItem: OrderItem = {
    id: generateId('oit'),
    orderId,
    productId: product.id,
    productNameSnapshot: product.name,
    unitOriginalPrice: product.originalPrice,
    unitSurplusPrice: product.surplusPrice,
    unitWeightGrams: product.weightGrams,
    quantity: input.quantity,
    lineSubtotal: subtotal,
  };

  const payment: Payment = {
    id: generateId('pay'),
    orderId,
    method: input.paymentMethod,
    amount: subtotal,
    status: 'UNPAID',
    isDemo: true,
    referenceCode: `DEMO-${input.paymentMethod.slice(0, 2)}-${Math.floor(1000 + Math.random() * 9000)}`,
  };

  let nextDb: LastbiteDatabase = {
    ...db,
    orders: [order, ...db.orders],
    orderItems: [orderItem, ...db.orderItems],
    payments: [payment, ...db.payments],
  };

  nextDb = pushNotification(nextDb, {
    recipientUserId: customer.id,
    type: 'ORDER_CREATED',
    title: 'Pesanan Dibuat',
    message: `Pesanan ${orderNumber} (${product.name} x${input.quantity}) berhasil dibuat.`,
    relatedEntityId: orderId,
  });

  if (completeDemoPaymentImmediately) {
    const payRes = processDemoPayment(nextDb, orderId, input.paymentMethod);
    if (payRes.error) return { db, error: payRes.error };
    return { db: payRes.db, order: payRes.order };
  }

  return { db: nextDb, order };
}

/**
 * Memproses simulasi pembayaran DEMO secara atomic:
 * - Cek ulang stok produk agar tidak terjadi overselling / stok negatif
 * - Kurangi stok setelah pembayaran dinyatakan berhasil
 * - Buat kode pickup unik (PickupVerification status ACTIVE)
 */
export function processDemoPayment(
  db: LastbiteDatabase,
  orderId: string,
  methodOverride?: PaymentMethod
): { db: LastbiteDatabase; order?: Order; error?: string } {
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return { db, error: 'Pesanan tidak ditemukan.' };
  if (order.status !== 'PENDING_PAYMENT') {
    return { db, error: 'Pesanan tidak dalam status menunggu pembayaran.' };
  }

  const items = db.orderItems.filter((i) => i.orderId === orderId);
  if (items.length === 0) return { db, error: 'Item pesanan tidak ditemukan.' };

  // Atomic stock check before committing
  for (const item of items) {
    const prod = db.products.find((p) => p.id === item.productId);
    if (!prod || !isProductOrderable(prod)) {
      return { db, error: `Produk "${item.productNameSnapshot}" sudah tidak tersedia atau kedaluwarsa.` };
    }
    if (prod.stock < item.quantity) {
      return {
        db,
        error: `Stok "${prod.name}" tidak mencukupi (tersisa ${prod.stock}). Transaksi dibatalkan untuk mencegah overselling.`,
      };
    }
  }

  const nowIso = new Date().toISOString();
  const pickupCode = generatePickupCode();
  const paymentRecord = db.payments.find((p) => p.orderId === orderId);
  const effectiveMethod = methodOverride || paymentRecord?.method || 'EWALLET_DEMO';

  let nextDb = db;
  // Deduct stock atomically
  const updatedProducts = db.products.map((prod) => {
    const matchingItem = items.find((i) => i.productId === prod.id);
    if (!matchingItem) return prod;
    const nextStock = Math.max(0, prod.stock - matchingItem.quantity);
    if (nextStock > 0 && nextStock <= 3) {
      const merchant = db.merchants.find((m) => m.id === prod.merchantId);
      if (merchant) {
        nextDb = pushNotification(nextDb, {
          recipientUserId: merchant.userId,
          type: 'LOW_STOCK',
          title: 'Stok Hampir Habis',
          message: `Produk "${prod.name}" kini tersisa ${nextStock} paket.`,
          relatedEntityId: prod.id,
        });
      }
    }
    return {
      ...prod,
      stock: nextStock,
      status: nextStock === 0 ? ('SOLD_OUT' as const) : prod.status,
    };
  });

  const updatedOrder: Order = {
    ...order,
    status: 'CONFIRMED',
    pickupCode,
    updatedAt: nowIso,
  };

  const pickupVerification: PickupVerification = {
    id: generateId('pkp'),
    orderId: order.id,
    merchantId: order.merchantId,
    pickupCode,
    status: 'ACTIVE',
  };

  nextDb = {
    ...nextDb,
    products: updatedProducts,
    orders: nextDb.orders.map((o) => (o.id === orderId ? updatedOrder : o)),
    payments: nextDb.payments.map((p) =>
      p.orderId === orderId
        ? {
            ...p,
            method: effectiveMethod,
            status: effectiveMethod === 'CASH_AT_PICKUP_DEMO' ? 'UNPAID' : 'PAID',
            paidAt: effectiveMethod === 'CASH_AT_PICKUP_DEMO' ? undefined : nowIso,
          }
        : p
    ),
    pickupVerifications: [pickupVerification, ...nextDb.pickupVerifications],
  };

  const merchant = nextDb.merchants.find((m) => m.id === order.merchantId);
  nextDb = pushNotification(nextDb, {
    recipientUserId: order.customerId,
    type: 'PAYMENT_SUCCESS',
    title: 'Pembayaran Demo Berhasil!',
    message: `Pesanan ${order.orderNumber} terkonfirmasi. Kode pickup Anda: ${pickupCode}.`,
    relatedEntityId: order.id,
  });

  if (merchant) {
    nextDb = pushNotification(nextDb, {
      recipientUserId: merchant.userId,
      type: 'ORDER_CREATED',
      title: 'Pesanan Baru Terkonfirmasi',
      message: `Pesanan ${order.orderNumber} (${items[0].productNameSnapshot} x${items[0].quantity}) siap diproses.`,
      relatedEntityId: order.id,
    });
  }

  return { db: nextDb, order: updatedOrder };
}

export function updateOrderStatusByMerchant(
  db: LastbiteDatabase,
  orderId: string,
  nextStatus: OrderStatus
): { db: LastbiteDatabase; error?: string } {
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return { db, error: 'Pesanan tidak ditemukan.' };

  if (nextStatus === 'READY_FOR_PICKUP' && order.status !== 'CONFIRMED') {
    return { db, error: 'Hanya pesanan berstatus Confirmed yang dapat diubah ke Ready for Pickup.' };
  }

  let nextDb: LastbiteDatabase = {
    ...db,
    orders: db.orders.map((o) =>
      o.id === orderId ? { ...o, status: nextStatus, updatedAt: new Date().toISOString() } : o
    ),
  };

  if (nextStatus === 'READY_FOR_PICKUP') {
    nextDb = pushNotification(nextDb, {
      recipientUserId: order.customerId,
      type: 'ORDER_READY',
      title: 'Pesanan Siap Diambil!',
      message: `Pesanan ${order.orderNumber} sudah siap diambil di merchant. Tunjukkan kode ${order.pickupCode}.`,
      relatedEntityId: order.id,
    });
  }

  return { db: nextDb };
}

export function cancelOrder(
  db: LastbiteDatabase,
  orderId: string,
  reason: string,
  cancelledByRole: 'CUSTOMER' | 'MERCHANT' | 'ADMIN'
): { db: LastbiteDatabase; error?: string } {
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return { db, error: 'Pesanan tidak ditemukan.' };
  if (['COMPLETED', 'CANCELLED', 'EXPIRED'].includes(order.status)) {
    return { db, error: 'Pesanan yang sudah selesai, dibatalkan, atau kedaluwarsa tidak dapat dibatalkan.' };
  }
  if (!reason.trim()) {
    return { db, error: 'Alasan pembatalan wajib diisi.' };
  }

  const shouldRestock = order.status === 'CONFIRMED' || order.status === 'READY_FOR_PICKUP';
  const items = db.orderItems.filter((i) => i.orderId === orderId);

  const updatedProducts = shouldRestock
    ? db.products.map((prod) => {
        const matched = items.find((i) => i.productId === prod.id);
        if (!matched) return prod;
        const restoredStock = prod.stock + matched.quantity;
        return {
          ...prod,
          stock: restoredStock,
          status:
            prod.status === 'SOLD_OUT' && new Date(prod.pickupEndAt).getTime() > Date.now()
              ? ('ACTIVE' as const)
              : prod.status,
        };
      })
    : db.products;

  let nextDb: LastbiteDatabase = {
    ...db,
    products: updatedProducts,
    orders: db.orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            status: 'CANCELLED',
            cancelReason: `[${cancelledByRole}] ${reason.trim()}`,
            updatedAt: new Date().toISOString(),
          }
        : o
    ),
    payments: db.payments.map((p) =>
      p.orderId === orderId
        ? { ...p, status: p.status === 'PAID' ? 'REFUNDED' : 'FAILED' }
        : p
    ),
    pickupVerifications: db.pickupVerifications.map((pv) =>
      pv.orderId === orderId ? { ...pv, status: 'VOID' } : pv
    ),
  };

  nextDb = pushNotification(nextDb, {
    recipientUserId: order.customerId,
    type: 'ORDER_CANCELLED',
    title: 'Pesanan Dibatalkan',
    message: `Pesanan ${order.orderNumber} dibatalkan. Alasan: ${reason.trim()}.`,
    relatedEntityId: order.id,
  });

  const merchant = nextDb.merchants.find((m) => m.id === order.merchantId);
  if (merchant) {
    nextDb = pushNotification(nextDb, {
      recipientUserId: merchant.userId,
      type: 'ORDER_CANCELLED',
      title: 'Pesanan Dibatalkan',
      message: `Pesanan ${order.orderNumber} dibatalkan (${cancelledByRole}). ${
        shouldRestock ? 'Stok telah dikembalikan otomatis.' : ''
      }`,
      relatedEntityId: order.id,
    });
  }

  return { db: nextDb };
}

export function submitOrderReview(
  db: LastbiteDatabase,
  payload: { orderId: string; customerId: string; rating: number; comment: string }
): { db: LastbiteDatabase; error?: string } {
  const order = db.orders.find((o) => o.id === payload.orderId);
  if (!order) return { db, error: 'Pesanan tidak ditemukan.' };
  if (order.customerId !== payload.customerId) return { db, error: 'Akses ditolak.' };
  if (order.status !== 'COMPLETED') {
    return { db, error: 'Ulasan hanya dapat diberikan setelah pesanan selesai diambil.' };
  }
  const alreadyReviewed = db.reviews.some((r) => r.orderId === payload.orderId);
  if (alreadyReviewed) return { db, error: 'Pesanan ini sudah pernah diulas.' };
  if (payload.rating < 1 || payload.rating > 5) return { db, error: 'Rating harus 1 sampai 5.' };

  const review: Review = {
    id: generateId('rev'),
    orderId: order.id,
    customerId: payload.customerId,
    merchantId: order.merchantId,
    rating: payload.rating,
    comment: payload.comment.trim() || 'Makanan sesuai deskripsi dan proses pickup lancar.',
    createdAt: new Date().toISOString(),
  };

  return {
    db: { ...db, reviews: [review, ...db.reviews] },
  };
}
