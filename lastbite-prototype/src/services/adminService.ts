import { PlatformConfig } from '../config/platformConfig';
import {
  LastbiteDatabase,
  MerchantProfile,
  MerchantVerificationStatus,
  Report,
  ReportCategory,
  ReportStatus,
  User,
} from '../types/entities';
import { generateId } from '../utils/formatters';
import { pushNotification } from './notificationService';

export function updateMerchantVerification(
  db: LastbiteDatabase,
  merchantId: string,
  status: MerchantVerificationStatus
): { db: LastbiteDatabase; error?: string } {
  const merchant = db.merchants.find((m) => m.id === merchantId);
  if (!merchant) return { db, error: 'Merchant tidak ditemukan.' };

  let nextDb: LastbiteDatabase = {
    ...db,
    merchants: db.merchants.map((m) =>
      m.id === merchantId ? { ...m, verificationStatus: status } : m
    ),
  };

  const statusText: Record<MerchantVerificationStatus, string> = {
    APPROVED: 'disetujui dan aktif berjualan di LASTBITE',
    REJECTED: 'ditolak. Silakan hubungi tim onboarding',
    SUSPENDED: 'ditangguhkan sementara oleh admin',
    PENDING: 'dikembalikan ke status menunggu verifikasi',
  };

  nextDb = pushNotification(nextDb, {
    recipientUserId: merchant.userId,
    type: 'MERCHANT_VERIFIED',
    title: `Status Merchant: ${status}`,
    message: `Toko "${merchant.storeName}" telah ${statusText[status]}.`,
    relatedEntityId: merchant.id,
  });

  return { db: nextDb };
}

export function toggleUserStatus(
  db: LastbiteDatabase,
  userId: string
): { db: LastbiteDatabase; error?: string } {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return { db, error: 'Pengguna tidak ditemukan.' };
  if (user.role === 'ADMIN') return { db, error: 'Akun Administrator tidak dapat ditangguhkan.' };

  return {
    db: {
      ...db,
      users: db.users.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' }
          : u
      ),
    },
  };
}

export function toggleProductModeration(
  db: LastbiteDatabase,
  productId: string
): { db: LastbiteDatabase; error?: string } {
  const product = db.products.find((p) => p.id === productId);
  if (!product) return { db, error: 'Produk tidak ditemukan.' };

  const isDisabled = product.status === 'DISABLED_BY_ADMIN';
  const nextStatus = isDisabled
    ? new Date(product.pickupEndAt).getTime() <= Date.now()
      ? 'EXPIRED'
      : product.stock > 0
      ? 'ACTIVE'
      : 'SOLD_OUT'
    : 'DISABLED_BY_ADMIN';

  return {
    db: {
      ...db,
      products: db.products.map((p) =>
        p.id === productId ? { ...p, status: nextStatus } : p
      ),
    },
  };
}

export function createReport(
  db: LastbiteDatabase,
  payload: {
    reporterUserId: string;
    targetMerchantId?: string;
    targetOrderId?: string;
    category: ReportCategory;
    description: string;
  }
): { db: LastbiteDatabase; error?: string } {
  if (!payload.description.trim()) {
    return { db, error: 'Deskripsi keluhan wajib diisi.' };
  }
  const report: Report = {
    id: generateId('rep'),
    reporterUserId: payload.reporterUserId,
    targetMerchantId: payload.targetMerchantId,
    targetOrderId: payload.targetOrderId,
    category: payload.category,
    description: payload.description.trim(),
    status: 'OPEN',
    createdAt: new Date().toISOString(),
  };

  let nextDb: LastbiteDatabase = { ...db, reports: [report, ...db.reports] };
  const admin = db.users.find((u) => u.role === 'ADMIN');
  if (admin) {
    nextDb = pushNotification(nextDb, {
      recipientUserId: admin.id,
      type: 'SYSTEM',
      title: 'Laporan Keluhan Baru',
      message: `Kategori ${payload.category}: ${payload.description.slice(0, 70)}...`,
      relatedEntityId: report.id,
    });
  }
  return { db: nextDb };
}

export function updateReportStatus(
  db: LastbiteDatabase,
  reportId: string,
  status: ReportStatus,
  adminNote: string
): { db: LastbiteDatabase; error?: string } {
  const report = db.reports.find((r) => r.id === reportId);
  if (!report) return { db, error: 'Laporan tidak ditemukan.' };

  return {
    db: {
      ...db,
      reports: db.reports.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status,
              adminNote: adminNote.trim() || r.adminNote,
              resolvedAt: status === 'RESOLVED' ? new Date().toISOString() : r.resolvedAt,
            }
          : r
      ),
    },
  };
}

export function updatePlatformConfig(
  db: LastbiteDatabase,
  patch: Partial<PlatformConfig>
): { db: LastbiteDatabase; error?: string } {
  const nextCommission = patch.commissionRate ?? db.config.commissionRate;
  const nextPremium = patch.premiumMonthlyFee ?? db.config.premiumMonthlyFee;
  if (nextCommission < 0 || nextCommission > 0.5) {
    return { db, error: 'Komisi platform harus berada antara 0% hingga 50%.' };
  }
  if (nextPremium < 0) {
    return { db, error: 'Biaya langganan premium tidak boleh negatif.' };
  }
  return {
    db: {
      ...db,
      config: { ...db.config, ...patch },
    },
  };
}

export function registerPartnerApplication(
  db: LastbiteDatabase,
  payload: {
    ownerName: string;
    email: string;
    phone: string;
    storeName: string;
    businessType: MerchantProfile['businessType'];
    area: string;
    address: string;
    description: string;
  }
): { db: LastbiteDatabase; error?: string } {
  if (!payload.ownerName.trim() || !payload.storeName.trim() || !payload.email.trim()) {
    return { db, error: 'Nama pemilik, email, dan nama usaha wajib diisi.' };
  }
  const userId = generateId('usr_mrc');
  const merchantId = generateId('mrc');
  const nowIso = new Date().toISOString();

  const newUser: User = {
    id: userId,
    name: payload.ownerName.trim(),
    email: payload.email.trim(),
    phone: payload.phone.trim() || '0812-0000-0000',
    role: 'MERCHANT',
    status: 'ACTIVE',
    area: payload.area,
    avatarInitials: payload.storeName.trim().slice(0, 2).toUpperCase(),
    createdAt: nowIso,
  };

  const newMerchant: MerchantProfile = {
    id: merchantId,
    userId,
    storeName: payload.storeName.trim(),
    businessType: payload.businessType,
    description:
      payload.description.trim() || 'Calon mitra kuliner surplus di Kota Denpasar (Pendaftaran Demo).',
    address: payload.address.trim() || `Kawasan ${payload.area}, Denpasar, Bali`,
    area: payload.area,
    lat: -8.67 + (Math.random() - 0.5) * 0.03,
    lng: 115.22 + (Math.random() - 0.5) * 0.03,
    operatingHours: '08:00 – 21:00 WITA (Demo)',
    logoUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=200&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    verificationStatus: 'PENDING',
    isPromoted: false,
    joinedAt: nowIso,
  };

  let nextDb: LastbiteDatabase = {
    ...db,
    users: [...db.users, newUser],
    merchants: [newMerchant, ...db.merchants],
    subscriptions: [
      ...db.subscriptions,
      {
        id: generateId('sub'),
        merchantId,
        plan: 'FREE',
        monthlyFee: 0,
        status: 'ACTIVE',
        startedAt: nowIso,
        renewsAt: new Date(Date.now() + 30 * 86_400_000).toISOString(),
      },
    ],
  };

  const admin = db.users.find((u) => u.role === 'ADMIN');
  if (admin) {
    nextDb = pushNotification(nextDb, {
      recipientUserId: admin.id,
      type: 'SYSTEM',
      title: 'Pendaftaran Mitra Baru',
      message: `${newMerchant.storeName} (${newMerchant.area}) mengajukan pendaftaran merchant.`,
      relatedEntityId: merchantId,
    });
  }

  return { db: nextDb };
}

export function updateMerchantProfileAndPlan(
  db: LastbiteDatabase,
  merchantId: string,
  patch: Partial<Pick<MerchantProfile, 'storeName' | 'description' | 'address' | 'area' | 'operatingHours' | 'isPromoted'>>,
  togglePremium?: boolean
): LastbiteDatabase {
  let nextDb: LastbiteDatabase = {
    ...db,
    merchants: db.merchants.map((m) => (m.id === merchantId ? { ...m, ...patch } : m)),
  };

  if (togglePremium) {
    const existing = nextDb.subscriptions.find((s) => s.merchantId === merchantId);
    if (existing) {
      const nextPlan = existing.plan === 'PREMIUM' ? 'FREE' : 'PREMIUM';
      nextDb = {
        ...nextDb,
        subscriptions: nextDb.subscriptions.map((s) =>
          s.merchantId === merchantId
            ? {
                ...s,
                plan: nextPlan,
                monthlyFee: nextPlan === 'PREMIUM' ? nextDb.config.premiumMonthlyFee : 0,
              }
            : s
        ),
      };
    }
  }
  return nextDb;
}
