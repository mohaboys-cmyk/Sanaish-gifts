import type {
  CurrencyCode,
  GiftOccasion,
  GiftRequestType,
  LoyaltyTier,
  Product,
  Review,
  SeasonOffer,
  ShippingMethod,
} from '../types/sanaish';

export const BRAND_LOGO_PATH = '/assets/aistudio/IMG_6821_de2f4082.jpeg';
export const HERO_BANNER_IMAGE = '/src/assets/images/hero_wrapped_gifts_1796115041867.jpg';
export const HERO_GIFTS_VIDEO = '/assets/aistudio/49C6F328-5AF7-48A1-BD28-58B5D0C4C4A8_a03f216a.mp4';
export const HERO_GIFTS_POSTER = '/assets/aistudio/posters/49C6F328.jpg';
export const VIDEO_POSTERS: Record<string, string> = {
  '/assets/aistudio/49C6F328-5AF7-48A1-BD28-58B5D0C4C4A8_a03f216a.mp4': '/assets/aistudio/posters/49C6F328.jpg',
  '/assets/aistudio/31DC8EB2-32B8-46F0-9394-E0A9665DE180_f73c4689.mp4': '/assets/aistudio/posters/31DC8EB2.jpg',
  '/assets/aistudio/A8E81062-3305-4D5B-804A-CDFAFB1D0E95_af731ebc.mp4': '/assets/aistudio/posters/A8E81062.jpg',
  '/assets/aistudio/ReactNativeBlobUtilTmp_0oyd25y58ziagnqvp2z3d2c_31b208e9.mp4': '/assets/aistudio/posters/0oyd25y58.jpg',
  '/assets/aistudio/39890B6A-40D5-4524-B312-01C14740025C_654ff4d6.mp4': '/assets/aistudio/posters/39890B6A.jpg',
};
export const ATELIER_WRAPPING_IMAGE = '/src/assets/images/atelier_gift_wrapping_1796114457594.jpg';
export const EXPRESS_COURIER_IMAGE = '/src/assets/images/express_gift_courier_1796114457060.jpg';

export const GIFT_REQUEST_TYPES: GiftRequestType[] = [
  'Gift Box & Hamper',
  'Fragrance Set',
  'Timepiece',
  'Fine Jewelry',
  'Cashmere & Apparel',
  'Leather Keepsake',
  'Homeware & Tea Set',
  'Corporate Bulk Gift',
  'Custom Bespoke Gift',
];

export const GIFT_OCCASIONS: GiftOccasion[] = [
  'Eid',
  'Christmas',
  'Valentine',
  'Birthday',
  'Anniversary',
  'Wedding',
  'Corporate',
  'Other',
];

export const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rate: number; label: string }> = {
  NGN: { symbol: '₦', rate: 1600, label: 'NGN (₦)' },
  USD: { symbol: '$', rate: 1, label: 'USD ($)' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR (€)' },
  GBP: { symbol: '£', rate: 0.79, label: 'GBP (£)' },
  AED: { symbol: 'AED ', rate: 3.67, label: 'AED' },
};

export function toDisplayAmount(usdAmount: number, currency: CurrencyCode = 'NGN'): number {
  const cfg = CURRENCY_RATES[currency] || CURRENCY_RATES.NGN;
  const converted = usdAmount * cfg.rate;
  return currency === 'NGN' ? Math.round(converted) : Number(converted.toFixed(2));
}

export function fromDisplayAmount(displayAmount: number, currency: CurrencyCode = 'NGN'): number {
  const cfg = CURRENCY_RATES[currency] || CURRENCY_RATES.NGN;
  return Number((displayAmount / cfg.rate).toFixed(2));
}

export function formatPrice(usdAmount: number, currency: CurrencyCode = 'NGN'): string {
  const cfg = CURRENCY_RATES[currency] || CURRENCY_RATES.NGN;
  const converted = usdAmount * cfg.rate;
  const decimals = currency === 'NGN' ? 0 : 2;
  return `${cfg.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function getDiscountedPrice(price: number, discountPercent: number): number {
  if (!discountPercent || discountPercent <= 0) return price;
  return Number((price * (1 - discountPercent / 100)).toFixed(2));
}

export function computeLoyaltyTier(points: number): LoyaltyTier {
  if (points >= 5000) return 'Platinum';
  if (points >= 2000) return 'Gold';
  if (points >= 500) return 'Silver';
  return 'Bronze';
}

export function getNextTierInfo(points: number): { nextTier: LoyaltyTier | null; remaining: number; progress: number } {
  if (points >= 5000) return { nextTier: null, remaining: 0, progress: 100 };
  if (points >= 2000) {
    return {
      nextTier: 'Platinum',
      remaining: 5000 - points,
      progress: Math.round(((points - 2000) / 3000) * 100),
    };
  }
  if (points >= 500) {
    return {
      nextTier: 'Gold',
      remaining: 2000 - points,
      progress: Math.round(((points - 500) / 1500) * 100),
    };
  }
  return {
    nextTier: 'Silver',
    remaining: 500 - points,
    progress: Math.round((points / 500) * 100),
  };
}

export interface SeasonalCampaign {
  id: SeasonOffer;
  title: string;
  subtitle: string;
  promoCode: string;
  discountLabel: string;
  description: string;
  image: string;
  imageAlt: string;
}

export const SEASONAL_CAMPAIGNS: SeasonalCampaign[] = [
  {
    id: 'eid',
    title: 'Eid Gift Collection',
    subtitle: 'Curated Eid Hampers & Scents',
    promoCode: 'EID20',
    discountLabel: '20% Off Eid Gifts',
    description: 'Signature oud fragrances, keepsake brass accents, and boxed Eid gift hampers delivered with complimentary monochrome wrapping.',
    image: '/src/assets/images/campaign_eid_gifting_1796114455306.jpg',
    imageAlt: 'Eid Gift Collection matte black hamper box with blush pink ribbon and oud perfume',
  },
  {
    id: 'christmas',
    title: 'Christmas Gift Edit',
    subtitle: 'Winter Luxury Presents',
    promoCode: 'WINTER15',
    discountLabel: '15% Off Holiday Gifts',
    description: 'Mongolian cashmere wraps, comfort hampers, and heirloom homeware boxed for holiday delivery across Nigeria and 140+ countries.',
    image: '/src/assets/images/campaign_christmas_gifting_1796114454805.jpg',
    imageAlt: 'Christmas Gift Edit black box with white ribbon, red wax seal card, and cashmere scarf',
  },
  {
    id: 'valentine',
    title: 'Valentine Gift Edition',
    subtitle: 'Romantic Keepsake Pairings',
    promoCode: 'ROSE25',
    discountLabel: '25% Off Valentine Gifts',
    description: 'Rose-gold jewelry, artisan tea ritual sets, and bespoke gift boxes paired with handwritten gift cards.',
    image: '/src/assets/images/campaign_valentine_gifting_1796114456391.jpg',
    imageAlt: 'Valentine Gift Edition black velvet keepsake box with pink ribbon and deep red rose',
  },
];

export const GLOBAL_COUNTRIES = [
  { name: 'Nigeria', zone: 'West Africa', baseRate: 4 },
  { name: 'United Kingdom', zone: 'Europe', baseRate: 14 },
  { name: 'United States', zone: 'North America', baseRate: 15 },
  { name: 'United Arab Emirates', zone: 'Middle East', baseRate: 16 },
  { name: 'Saudi Arabia', zone: 'Middle East', baseRate: 18 },
  { name: 'Canada', zone: 'North America', baseRate: 14 },
  { name: 'Germany', zone: 'Europe', baseRate: 15 },
  { name: 'France', zone: 'Europe', baseRate: 15 },
  { name: 'Singapore', zone: 'Asia-Pacific', baseRate: 19 },
  { name: 'Japan', zone: 'Asia-Pacific', baseRate: 20 },
  { name: 'Australia', zone: 'Oceania', baseRate: 22 },
  { name: 'Malaysia', zone: 'Asia-Pacific', baseRate: 18 },
];

export const SHIPPING_METHODS: {
  id: ShippingMethod;
  label: string;
  eta: string;
  carrierNote: string;
  multiplier: number;
  freeThresholdUsd: number;
}[] = [
  {
    id: 'standard_global',
    label: 'Standard Gift Courier',
    eta: '5–8 business days',
    carrierNote: 'Tracked door-to-door gift parcel',
    multiplier: 1,
    freeThresholdUsd: 250,
  },
  {
    id: 'express_air',
    label: 'Express Air Gift Delivery',
    eta: '2–4 business days',
    carrierNote: 'Priority DHL / FedEx air courier',
    multiplier: 1.85,
    freeThresholdUsd: 600,
  },
  {
    id: 'priority_insured',
    label: 'White-Glove Insured Delivery',
    eta: '1–2 business days',
    carrierNote: 'Direct signature handover & full coverage',
    multiplier: 2.6,
    freeThresholdUsd: 1000,
  },
];

export function getDeliveryServiceMeta(methodId: ShippingMethod) {
  return SHIPPING_METHODS.find((m) => m.id === methodId) || SHIPPING_METHODS[0];
}

export function calculateShippingCost(
  countryName: string,
  methodId: ShippingMethod,
  orderSubtotalAfterDiscount: number
): number {
  const country = GLOBAL_COUNTRIES.find((c) => c.name === countryName) || GLOBAL_COUNTRIES[0];
  const method = SHIPPING_METHODS.find((m) => m.id === methodId) || SHIPPING_METHODS[0];
  if (orderSubtotalAfterDiscount >= method.freeThresholdUsd) {
    return 0;
  }
  return Number((country.baseRate * method.multiplier).toFixed(2));
}

export const REMOVED_PRODUCT_IDS = new Set<string>([
  'prod-oud-elixir',
  'prod-atelier-watch',
  'prod-cognac-tote',
  'prod-ceramic-carafe',
  'prod-rose-gold-pendant',
]);

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-eid-hamper',
    name: 'Sanaish Eid Gift Box & Prayer Mat Set',
    category: 'Gift Boxes',
    seasonOffer: 'eid',
    discountPercent: 20,
    price: 265,
    stock: 20,
    rating: 5.0,
    reviewCount: 28,
    description:
      'Signature Sanaish Gifts Eid presentation hamper pairing a quilted prayer mat, keepsake Quran, tasbih beads, custom bubble accents, and luxury gifting boxes.',
    imageKey: '/assets/aistudio/31DC8EB2-32B8-46F0-9394-E0A9665DE180_f73c4689.mp4',
    variants: ['Classic Eid Hamper', 'Eid Signature Edition'],
    shipsGlobally: true,
  },
  {
    id: 'prod-christmas-candle',
    name: 'Sanaish Comfort & Care Hamper',
    category: 'Gift Boxes',
    seasonOffer: 'christmas',
    discountPercent: 15,
    price: 135,
    stock: 24,
    rating: 4.9,
    reviewCount: 22,
    description:
      'Curated Sanaish gifts box combining a collagen facial mask, floral body mist, Viennese butter biscuits, gourmet noodles, and personal care essentials.',
    imageKey: '/assets/aistudio/IMG_6057_48312fed.jpg',
    variants: ['Standard Care Box', 'Deluxe Ribbon Hamper'],
    shipsGlobally: true,
  },
  {
    id: 'prod-valentine-locket',
    name: 'Hello Baby & Celebration Balloon Basket',
    category: 'Keepsakes',
    seasonOffer: 'valentine',
    discountPercent: 25,
    price: 145,
    stock: 15,
    rating: 5.0,
    reviewCount: 27,
    description:
      'Blush pink hot-air celebration balloon basket finished with delicate florals, ribbon detailing, and bespoke baby shower or milestone gifting keepsakes.',
    imageKey: '/assets/aistudio/ReactNativeBlobUtilTmp_0oyd25y58ziagnqvp2z3d2c_31b208e9.mp4',
    variants: ['Blush Pink Balloon', 'Custom Script Basket'],
    shipsGlobally: true,
  },
  {
    id: 'prod-eid-lantern',
    name: 'Woven Birthday Self-Care & Perfume Basket',
    category: 'Gift Boxes',
    seasonOffer: 'eid',
    discountPercent: 20,
    price: 320,
    stock: 14,
    rating: 5.0,
    reviewCount: 19,
    description:
      'White woven presentation basket curated with signature fine perfume, hydrating skincare masks, sculpted earrings, and botanical florals for milestone gifting.',
    imageKey: '/assets/aistudio/39890B6A-40D5-4524-B312-01C14740025C_654ff4d6.mp4',
    variants: ['Signature Perfume Edit', 'Deluxe Self-Care Basket'],
    shipsGlobally: true,
  },
  {
    id: 'prod-book-bouquet',
    name: 'Kraft Book & Hydrangea Gift Bouquet',
    category: 'Keepsakes',
    seasonOffer: 'valentine',
    discountPercent: 25,
    price: 165,
    stock: 16,
    rating: 5.0,
    reviewCount: 18,
    description:
      'Hand-wrapped kraft bouquet pairing a curated hardcover read with fresh blue hydrangeas, crisp satin ribbon, and a handwritten Sanaish gifts note.',
    imageKey: '/assets/aistudio/A8E81062-3305-4D5B-804A-CDFAFB1D0E95_af731ebc.mp4',
    variants: ['Blue Hydrangea Edition', 'Classic Kraft Ribbon'],
    shipsGlobally: true,
  },
  {
    id: 'prod-cashmere-wrap',
    name: 'Heirloom Cashmere Holiday Gift Wrap',
    category: 'Apparel',
    seasonOffer: 'christmas',
    discountPercent: 15,
    price: 240,
    stock: 22,
    rating: 4.9,
    reviewCount: 31,
    description:
      'Woven in the Scottish Borders from 100% Grade-A Mongolian cashmere, folded into a hardbound Sanaish gifts box with cedarwood care sachet.',
    imageKey: '/src/assets/images/product_cashmere_wrap_1795881144787.jpg',
    variants: ['Standard 200x70cm', 'Oversized Gift Shawl'],
    shipsGlobally: true,
  },
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-seed-1',
    productId: 'prod-eid-hamper',
    productName: 'Sanaish Eid Gift Box & Prayer Mat Set',
    userId: 'seed-customer-1',
    authorName: 'Amina Al-Mansoor',
    rating: 5,
    title: 'Arrived gift-wrapped and ready for Eid',
    comment:
      'Ordered two Eid Signature Edition boxes for family gifting. Express courier arrived right on time and the presentation looked immaculate.',
    verifiedPurchase: true,
    createdAt: '2026-11-18T10:15:00Z',
  },
  {
    id: 'rev-seed-2',
    productId: 'prod-valentine-locket',
    productName: 'Hello Baby & Celebration Balloon Basket',
    userId: 'seed-customer-2',
    authorName: 'Julian Vance',
    rating: 5,
    title: 'Thoughtful keepsake gift with printed receipt',
    comment:
      'The blush hot-air celebration balloon basket looked stunning right out of the courier box. Tracking and receipt download worked effortlessly.',
    verifiedPurchase: true,
    createdAt: '2026-11-21T16:40:00Z',
  },
  {
    id: 'rev-seed-3',
    productId: 'prod-cashmere-wrap',
    productName: 'Heirloom Cashmere Holiday Gift Wrap',
    userId: 'seed-customer-3',
    authorName: 'Clara Lindqvist',
    rating: 5,
    title: 'Tracked every milestone to delivery',
    comment:
      'The cashmere wrap arrived inside the hardbound gift box ahead of schedule. Live order tracking kept us updated at every stage.',
    verifiedPurchase: true,
    createdAt: '2026-11-24T09:12:00Z',
  },
];
