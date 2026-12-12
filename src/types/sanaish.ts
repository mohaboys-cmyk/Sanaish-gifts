export type ProductCategory =
  | 'Gift Boxes'
  | 'Fragrance'
  | 'Timepieces'
  | 'Apparel'
  | 'Leather Goods'
  | 'Homeware'
  | 'Jewelry'
  | 'Keepsakes';

export type SeasonOffer = 'none' | 'eid' | 'christmas' | 'valentine';

export type CurrencyCode = 'NGN' | 'USD' | 'EUR' | 'GBP' | 'AED';

export type LoyaltyTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum';

export type ShippingMethod = 'standard_global' | 'express_air' | 'priority_insured';

export type PaymentMethod =
  | 'mastercard'
  | 'visa'
  | 'debit'
  | 'wallet'
  | 'bank_transfer'
  | 'cod';

export type BankPayoutSchedule = 'instant_daily' | 'weekly' | 'manual';

export type OrderStatus =
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'in_transit'
  | 'delivered'
  | 'cancelled';

export type NotificationType =
  | 'order_update'
  | 'seasonal_offer'
  | 'loyalty_reward'
  | 'support_reply'
  | 'gift_request_update';

export type GiftRequestType =
  | 'Gift Box & Hamper'
  | 'Fragrance Set'
  | 'Timepiece'
  | 'Fine Jewelry'
  | 'Cashmere & Apparel'
  | 'Leather Keepsake'
  | 'Homeware & Tea Set'
  | 'Corporate Bulk Gift'
  | 'Custom Bespoke Gift';

export type GiftOccasion =
  | 'Eid'
  | 'Christmas'
  | 'Valentine'
  | 'Birthday'
  | 'Anniversary'
  | 'Wedding'
  | 'Corporate'
  | 'Other';

export type GiftRequestStatus = 'pending' | 'quoted' | 'sourced' | 'fulfilled' | 'declined';

export type AppView = 'shop' | 'offers' | 'requests' | 'orders' | 'reviews' | 'account' | 'admin';

export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export const MAX_LENGTHS = {
  id: 64,
  productName: 120,
  productDescription: 1000,
  displayName: 80,
  email: 120,
  phone: 32,
  shippingAddress: 250,
  city: 80,
  country: 80,
  postalCode: 24,
  reviewTitle: 120,
  reviewComment: 1000,
  notificationTitle: 120,
  notificationMessage: 400,
  ticketSubject: 140,
  ticketMessage: 1000,
  giftMessage: 300,
  recipientDetails: 120,
  giftRequestNotes: 1000,
  paymentReference: 64,
  bankName: 100,
  accountHolderName: 120,
  accountNumber: 34,
  routingOrSwift: 32,
  transferInstructions: 400,
  payoutNotes: 400,
} as const;

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  seasonOffer: SeasonOffer;
  discountPercent: number;
  price: number;
  stock: number;
  rating: number;
  reviewCount: number;
  description: string;
  imageKey: string;
  variants: string[];
  shipsGlobally: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  discountPercent: number;
  variant: string;
  quantity: number;
  imageKey: string;
  seasonOffer: SeasonOffer;
  selectedForCheckout: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  shippingAddress: string;
  city: string;
  country: string;
  postalCode: string;
  loyaltyPoints: number;
  loyaltyTier: LoyaltyTier;
  darkMode: boolean;
  pushNotificationsEnabled: boolean;
  preferredCurrency: CurrencyCode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  variant: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  recipientName?: string;
  shippingAddress: string;
  shippingCountry: string;
  shippingMethod: ShippingMethod;
  deliveryServiceLabel?: string;
  estimatedDelivery?: string;
  shippingCost: number;
  giftWrap?: boolean;
  giftMessage?: string;
  paymentMethod: PaymentMethod;
  cardLast4: string;
  paymentReference?: string;
  receiptNumber?: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  pointsRedeemed: number;
  pointsEarned: number;
  total: number;
  status: OrderStatus;
  trackingCode: string;
  seasonPromoUsed: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StorePayoutAccount {
  id: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  routingOrSwift: string;
  payoutCurrency: CurrencyCode;
  settlementSchedule: BankPayoutSchedule;
  bankTransferEnabled: boolean;
  transferInstructions: string;
  updatedByEmail: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PayoutRecord {
  id: string;
  amountUsd: number;
  currency: CurrencyCode;
  orderCount: number;
  orderIds: string[];
  bankName: string;
  accountHolderName: string;
  accountNumberMasked: string;
  referenceNumber: string;
  status: 'processing' | 'settled';
  notes: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GiftRequest {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  giftType: GiftRequestType;
  occasion: GiftOccasion;
  recipientDetails: string;
  budgetMin: number;
  budgetMax: number;
  quantity: number;
  preferredDeliveryDate: string;
  customNotes: string;
  status: GiftRequestStatus;
  quotedPrice: number;
  adminResponse: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  userId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt?: unknown;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  orderId: string;
  read: boolean;
  createdAt?: unknown;
}

export interface SupportTicket {
  id: string;
  userId: string;
  customerName: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved';
  adminReply: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
