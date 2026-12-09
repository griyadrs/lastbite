import { LastbiteDatabase, Product, ProductStatus } from '../types/entities';
import { generateId } from '../utils/formatters';
import { pushNotification } from './notificationService';

export interface ProductInput {
  merchantId: string;
  categoryId: string;
  name: string;
  description: string;
  imageUrl: string;
  originalPrice: number;
  surplusPrice: number;
  stock: number;
  weightGrams: number;
  productionInfo: string;
  consumptionLimitAt: string;
  allergens: string[];
  storageInstructions: string;
  pickupStartAt: string;
  pickupEndAt: string;
  isPromoted?: boolean;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateProductInput(input: ProductInput): ValidationResult {
  if (!input.name.trim()) return { valid: false, error: 'Nama produk wajib diisi.' };
  if (!input.categoryId) return { valid: false, error: 'Kategori produk wajib dipilih.' };
  if (!input.description.trim()) return { valid: false, error: 'Deskripsi produk wajib diisi.' };
  if (input.originalPrice <= 0) return { valid: false, error: 'Harga normal harus lebih besar dari Rp0.' };
  if (input.surplusPrice <= 0) return { valid: false, error: 'Harga surplus tidak boleh negatif atau Rp0.' };
  if (input.surplusPrice > input.originalPrice) {
    return { valid: false, error: 'Harga surplus tidak boleh melebihi harga normal.' };
  }
  if (input.stock < 0 || !Number.isInteger(input.stock)) {
    return { valid: false, error: 'Stok harus berupa angka bulat tidak negatif.' };
  }
  if (input.weightGrams <= 0) {
    return { valid: false, error: 'Berat produk (gram) harus lebih dari 0.' };
  }
  if (!input.productionInfo.trim()) {
    return { valid: false, error: 'Informasi waktu produksi wajib diisi demi keamanan pangan.' };
  }
  if (!input.storageInstructions.trim()) {
    return { valid: false, error: 'Instruksi penyimpanan wajib diisi demi keamanan pangan.' };
  }
  if (!input.pickupStartAt || !input.pickupEndAt) {
    return { valid: false, error: 'Jadwal mulai dan selesai pickup wajib diisi.' };
  }
  const now = Date.now();
  const pickupEndMs = new Date(input.pickupEndAt).getTime();
  const pickupStartMs = new Date(input.pickupStartAt).getTime();
  if (isNaN(pickupEndMs) || isNaN(pickupStartMs)) {
    return { valid: false, error: 'Format waktu pickup tidak valid.' };
  }
  if (pickupEndMs <= pickupStartMs) {
    return { valid: false, error: 'Waktu selesai pickup harus lebih lambat dari waktu mulai.' };
  }
  if (pickupEndMs <= now) {
    return {
      valid: false,
      error: 'Produk tidak dapat dipublikasikan karena batas waktu pickup sudah terlewati.',
    };
  }
  const consumptionMs = new Date(input.consumptionLimitAt).getTime();
  if (!isNaN(consumptionMs) && consumptionMs <= now) {
    return {
      valid: false,
      error: 'Produk melewati batas kelayakan konsumsi dan tidak boleh dipublikasikan.',
    };
  }
  return { valid: true };
}

export function isProductExpired(product: Product, nowMs = Date.now()): boolean {
  const pickupEndMs = new Date(product.pickupEndAt).getTime();
  const consumeMs = new Date(product.consumptionLimitAt).getTime();
  return pickupEndMs <= nowMs || (!isNaN(consumeMs) && consumeMs <= nowMs);
}

export function isProductOrderable(product: Product, nowMs = Date.now()): boolean {
  if (product.status === 'DISABLED_BY_ADMIN') return false;
  if (product.stock <= 0) return false;
  if (isProductExpired(product, nowMs)) return false;
  return product.status === 'ACTIVE';
}

export function syncExpiredListings(db: LastbiteDatabase): { db: LastbiteDatabase; changed: boolean } {
  const now = Date.now();
  let changed = false;
  let nextDb = db;

  const updatedProducts = db.products.map((p) => {
    if (p.status === 'DISABLED_BY_ADMIN') return p;
    if (isProductExpired(p, now)) {
      if (p.status !== 'EXPIRED') {
        changed = true;
        const merchant = db.merchants.find((m) => m.id === p.merchantId);
        if (merchant) {
          nextDb = pushNotification(nextDb, {
            recipientUserId: merchant.userId,
            type: 'LISTING_EXPIRED',
            title: 'Listing Kedaluwarsa',
            message: `Listing "${p.name}" telah melewati batas pickup dan otomatis dinonaktifkan dari pemesanan.`,
            relatedEntityId: p.id,
          });
        }
        return { ...p, status: 'EXPIRED' as ProductStatus };
      }
      return p;
    }
    if (p.stock <= 0 && p.status !== 'SOLD_OUT') {
      changed = true;
      return { ...p, status: 'SOLD_OUT' as ProductStatus };
    }
    if (p.stock > 0 && p.status === 'SOLD_OUT') {
      changed = true;
      return { ...p, status: 'ACTIVE' as ProductStatus };
    }
    return p;
  });

  if (!changed) return { db, changed: false };
  return {
    db: { ...nextDb, products: updatedProducts },
    changed: true,
  };
}

export function createProduct(
  db: LastbiteDatabase,
  input: ProductInput
): { db: LastbiteDatabase; product?: Product; error?: string } {
  const validation = validateProductInput(input);
  if (!validation.valid) return { db, error: validation.error };

  const product: Product = {
    id: generateId('prd'),
    merchantId: input.merchantId,
    categoryId: input.categoryId,
    name: input.name.trim(),
    description: input.description.trim(),
    imageUrl:
      input.imageUrl.trim() ||
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
    originalPrice: Math.round(input.originalPrice),
    surplusPrice: Math.round(input.surplusPrice),
    stock: input.stock,
    initialStock: Math.max(input.stock, 1),
    weightGrams: Math.round(input.weightGrams),
    productionInfo: input.productionInfo.trim(),
    consumptionLimitAt: input.consumptionLimitAt,
    allergens: input.allergens.length > 0 ? input.allergens : ['Tidak dicantumkan khusus'],
    storageInstructions: input.storageInstructions.trim(),
    pickupStartAt: input.pickupStartAt,
    pickupEndAt: input.pickupEndAt,
    status: input.stock > 0 ? 'ACTIVE' : 'SOLD_OUT',
    isPromoted: Boolean(input.isPromoted),
    createdAt: new Date().toISOString(),
  };

  return {
    db: { ...db, products: [product, ...db.products] },
    product,
  };
}

export function updateProduct(
  db: LastbiteDatabase,
  productId: string,
  input: ProductInput
): { db: LastbiteDatabase; error?: string } {
  const validation = validateProductInput(input);
  if (!validation.valid) return { db, error: validation.error };

  const existing = db.products.find((p) => p.id === productId);
  if (!existing) return { db, error: 'Produk tidak ditemukan.' };

  const nextStatus: ProductStatus =
    existing.status === 'DISABLED_BY_ADMIN'
      ? 'DISABLED_BY_ADMIN'
      : input.stock > 0
      ? 'ACTIVE'
      : 'SOLD_OUT';

  return {
    db: {
      ...db,
      products: db.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              categoryId: input.categoryId,
              name: input.name.trim(),
              description: input.description.trim(),
              imageUrl: input.imageUrl.trim() || p.imageUrl,
              originalPrice: Math.round(input.originalPrice),
              surplusPrice: Math.round(input.surplusPrice),
              stock: input.stock,
              initialStock: Math.max(p.initialStock, input.stock),
              weightGrams: Math.round(input.weightGrams),
              productionInfo: input.productionInfo.trim(),
              consumptionLimitAt: input.consumptionLimitAt,
              allergens: input.allergens.length > 0 ? input.allergens : ['Tidak dicantumkan khusus'],
              storageInstructions: input.storageInstructions.trim(),
              pickupStartAt: input.pickupStartAt,
              pickupEndAt: input.pickupEndAt,
              isPromoted: Boolean(input.isPromoted),
              status: nextStatus,
            }
          : p
      ),
    },
  };
}

export function adjustProductStock(
  db: LastbiteDatabase,
  productId: string,
  newStock: number
): { db: LastbiteDatabase; error?: string } {
  if (newStock < 0 || !Number.isInteger(newStock)) {
    return { db, error: 'Stok tidak boleh bernilai negatif.' };
  }
  const product = db.products.find((p) => p.id === productId);
  if (!product) return { db, error: 'Produk tidak ditemukan.' };

  const expired = isProductExpired(product);
  const nextStatus: ProductStatus =
    product.status === 'DISABLED_BY_ADMIN'
      ? 'DISABLED_BY_ADMIN'
      : expired
      ? 'EXPIRED'
      : newStock > 0
      ? 'ACTIVE'
      : 'SOLD_OUT';

  return {
    db: {
      ...db,
      products: db.products.map((p) =>
        p.id === productId
          ? { ...p, stock: newStock, initialStock: Math.max(p.initialStock, newStock), status: nextStatus }
          : p
      ),
    },
  };
}

export function deleteProduct(
  db: LastbiteDatabase,
  productId: string
): { db: LastbiteDatabase; error?: string } {
  const hasActiveOrders = db.orderItems.some((item) => {
    if (item.productId !== productId) return false;
    const order = db.orders.find((o) => o.id === item.orderId);
    return order && ['PENDING_PAYMENT', 'CONFIRMED', 'READY_FOR_PICKUP'].includes(order.status);
  });
  if (hasActiveOrders) {
    return {
      db,
      error: 'Produk masih terhubung dengan pesanan aktif. Selesaikan atau batalkan pesanan terlebih dahulu.',
    };
  }
  return {
    db: {
      ...db,
      products: db.products.filter((p) => p.id !== productId),
    },
  };
}
