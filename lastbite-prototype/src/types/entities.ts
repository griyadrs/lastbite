import { PlatformConfig } from '../config/platformConfig';

export type UserRole = 'CUSTOMER' | 'MERCHANT' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED';

// 1. Users
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  area: string;
  avatarInitials: string;
  createdAt: string;
}

export type MerchantVerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

// 2. Merchant Profiles
export interface MerchantProfile {
  id: string;
  userId: string;
  storeName: string;
  businessType: 'Bakery' | 'Cafe' | 'Restaurant' | 'UMKM Kuliner' | 'Supermarket';
  description: string;
  address: string;
  area: string;
  lat: number;
  lng: number;
  operatingHours: string;
  logoUrl: string;
  coverUrl: string;
  verificationStatus: MerchantVerificationStatus;
  isPromoted: boolean;
  joinedAt: string;
}

// 3. Product Categories
export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

export type ProductStatus = 'ACTIVE' | 'SOLD_OUT' | 'EXPIRED' | 'DISABLED_BY_ADMIN';

// 4. Products
export interface Product {
  id: string;
  merchantId: string;
  categoryId: string;
  name: string;
  description: string;
  imageUrl: string;
  originalPrice: number;
  surplusPrice: number;
  stock: number;
  initialStock: number;
  weightGrams: number;
  productionInfo: string;
  consumptionLimitAt: string;
  allergens: string[];
  storageInstructions: string;
  pickupStartAt: string;
  pickupEndAt: string;
  status: ProductStatus;
  isPromoted: boolean;
  createdAt: string;
}

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'READY_FOR_PICKUP'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED';

// 5. Orders
export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  merchantId: string;
  status: OrderStatus;
  subtotal: number;
  originalTotal: number;
  commissionRate: number;
  commissionAmount: number;
  netMerchantRevenue: number;
  totalWeightGrams: number;
  selectedPickupSlot: string;
  pickupCode: string | null;
  cancelReason?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

// 6. Order Items
export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productNameSnapshot: string;
  unitOriginalPrice: number;
  unitSurplusPrice: number;
  unitWeightGrams: number;
  quantity: number;
  lineSubtotal: number;
}

export type PaymentMethod = 'BANK_TRANSFER_DEMO' | 'EWALLET_DEMO' | 'CASH_AT_PICKUP_DEMO';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED' | 'FAILED';

// 7. Payments
export interface Payment {
  id: string;
  orderId: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  isDemo: true;
  referenceCode: string;
  paidAt?: string;
}

export type PickupVerificationStatus = 'ACTIVE' | 'USED' | 'VOID';

// 8. Pickup Verifications
export interface PickupVerification {
  id: string;
  orderId: string;
  merchantId: string;
  pickupCode: string;
  status: PickupVerificationStatus;
  verifiedAt?: string;
  verifiedByUserId?: string;
}

// 9. Reviews
export interface Review {
  id: string;
  orderId: string;
  customerId: string;
  merchantId: string;
  rating: number; // 1..5
  comment: string;
  createdAt: string;
}

export type NotificationType =
  | 'ORDER_CREATED'
  | 'PAYMENT_SUCCESS'
  | 'ORDER_READY'
  | 'PICKUP_VERIFIED'
  | 'ORDER_CANCELLED'
  | 'LOW_STOCK'
  | 'LISTING_EXPIRED'
  | 'MERCHANT_VERIFIED'
  | 'DONATION_UPDATE'
  | 'SYSTEM';

// 10. Notifications
export interface NotificationItem {
  id: string;
  recipientUserId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  relatedEntityId?: string;
  createdAt: string;
}

// 11. Merchant Subscriptions
export interface MerchantSubscription {
  id: string;
  merchantId: string;
  plan: 'FREE' | 'PREMIUM';
  monthlyFee: number;
  status: 'ACTIVE' | 'INACTIVE';
  startedAt: string;
  renewsAt: string;
}

// 12. Donation Partners
export interface DonationPartner {
  id: string;
  name: string;
  area: string;
  address: string;
  contactPerson: string;
  focusArea: string;
  isDemo: true;
}

export type DonationStatus = 'OFFERED' | 'REQUESTED' | 'DISTRIBUTED' | 'CANCELLED';

// 13. Donations
export interface Donation {
  id: string;
  merchantId: string;
  partnerId: string;
  productId?: string;
  itemSummary: string;
  packsCount: number;
  totalWeightGrams: number;
  status: DonationStatus;
  notes: string;
  isDemo: true;
  createdAt: string;
  distributedAt?: string;
}

// 14. Impact Records
export interface ImpactRecord {
  id: string;
  sourceType: 'ORDER_COMPLETED' | 'DONATION_DISTRIBUTED';
  orderId?: string;
  donationId?: string;
  customerId?: string;
  merchantId: string;
  packsRescued: number;
  weightGrams: number;
  customerSavingsIdr: number;
  economicValueIdr: number;
  recordedAt: string;
}

export type ReportCategory =
  | 'FOOD_QUALITY'
  | 'PICKUP_ISSUE'
  | 'MISLEADING_LISTING'
  | 'OTHER';
export type ReportStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED';

// 15. Reports
export interface Report {
  id: string;
  reporterUserId: string;
  targetMerchantId?: string;
  targetOrderId?: string;
  category: ReportCategory;
  description: string;
  status: ReportStatus;
  adminNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface SurplusDailyLog {
  day: string; // Sen, Sel, Rab, Kam, Jum, Sab, Min
  produced: number;
  soldNormal: number;
  surplusListed: number;
  surplusSold: number;
  merchantId: string;
}

export interface LastbiteDatabase {
  schemaVersion: number;
  config: PlatformConfig;
  users: User[];
  merchants: MerchantProfile[];
  categories: ProductCategory[];
  products: Product[];
  orders: Order[];
  orderItems: OrderItem[];
  payments: Payment[];
  pickupVerifications: PickupVerification[];
  reviews: Review[];
  notifications: NotificationItem[];
  subscriptions: MerchantSubscription[];
  donationPartners: DonationPartner[];
  donations: Donation[];
  impactRecords: ImpactRecord[];
  reports: Report[];
  surplusDailyLogs: SurplusDailyLog[];
}
