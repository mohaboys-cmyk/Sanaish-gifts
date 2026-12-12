import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit3,
  Gift,
  Globe,
  Landmark,
  Layers,
  Link2,
  MessageSquareHeart,
  PackageCheck,
  PackagePlus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Star,
  Trash2,
  TrendingUp,
  Truck,
  X,
} from 'lucide-react';
import {
  CURRENCY_RATES,
  formatPrice,
  fromDisplayAmount,
  getDiscountedPrice,
  toDisplayAmount,
} from '../data/catalog';
import type {
  BankPayoutSchedule,
  CurrencyCode,
  GiftRequest,
  GiftRequestStatus,
  Order,
  OrderStatus,
  PaymentMethod,
  PayoutRecord,
  Product,
  ProductCategory,
  Review,
  SeasonOffer,
  StorePayoutAccount,
  SupportTicket,
} from '../types/sanaish';
import { AdminArchitectureDiagram } from './AtelierGraphics';

interface AdminDashboardViewProps {
  isAdmin: boolean;
  isSignedIn: boolean;
  onSignIn: () => Promise<void>;
  products: Product[];
  orders: Order[];
  reviews: Review[];
  giftRequests: GiftRequest[];
  tickets: SupportTicket[];
  payoutAccount: StorePayoutAccount | null;
  payouts: PayoutRecord[];
  currency: CurrencyCode;
  onSyncCatalogToFirestore: () => Promise<void>;
  onUpdateProductStock: (product: Product, newStock: number) => Promise<void>;
  onUpdateProduct: (
    product: Product,
    updates: {
      stock?: number;
      price?: number;
      discountPercent?: number;
      seasonOffer?: SeasonOffer;
    }
  ) => Promise<void>;
  onAddProduct: (payload: {
    name: string;
    category: ProductCategory;
    seasonOffer: SeasonOffer;
    discountPercent: number;
    price: number;
    stock: number;
    description: string;
    variants: string[];
    imageKey?: string;
  }) => Promise<string>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onUpdateOrderStatus: (order: Order, nextStatus: OrderStatus) => Promise<void>;
  onBatchUpdateOrderStatus: (selectedOrders: Order[], nextStatus: OrderStatus) => Promise<void>;
  onUpdateGiftRequest: (
    request: GiftRequest,
    updates: {
      status: GiftRequestStatus;
      quotedPrice: number;
      adminResponse: string;
    }
  ) => Promise<void>;
  onReplySupportTicket: (ticketId: string, reply: string) => Promise<void>;
  onBroadcastSeasonalOffer: (title: string, message: string) => Promise<void>;
  onSavePayoutAccount: (payload: {
    bankName: string;
    accountHolderName: string;
    accountNumber: string;
    routingOrSwift: string;
    payoutCurrency: CurrencyCode;
    settlementSchedule: BankPayoutSchedule;
    bankTransferEnabled: boolean;
    transferInstructions: string;
  }) => Promise<void>;
  onRecordBankPayout: (payload: {
    amountUsd: number;
    currency: CurrencyCode;
    orderIds: string[];
    referenceNumber: string;
    notes: string;
  }) => Promise<void>;
  onUpdatePayoutStatus: (
    payout: PayoutRecord,
    nextStatus: 'processing' | 'settled',
    notes?: string
  ) => Promise<void>;
}

type AdminTab = 'analytics' | 'inventory' | 'orders' | 'payouts' | 'feedback' | 'requests' | 'architecture';
type SalesWindow = '7d' | '30d' | 'all';
type StockHealthFilter = 'all' | 'healthy' | 'low' | 'out';

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'confirmed',
  'preparing',
  'shipped',
  'in_transit',
  'delivered',
  'cancelled',
];

const FULFILLMENT_FLOW: OrderStatus[] = [
  'confirmed',
  'preparing',
  'shipped',
  'in_transit',
  'delivered',
];

const GIFT_REQUEST_STATUS_OPTIONS: GiftRequestStatus[] = [
  'pending',
  'quoted',
  'sourced',
  'fulfilled',
  'declined',
];

const CATEGORY_LIST: ProductCategory[] = [
  'Gift Boxes',
  'Fragrance',
  'Timepieces',
  'Apparel',
  'Leather Goods',
  'Homeware',
  'Jewelry',
  'Keepsakes',
];

const PIPELINE_LABELS: Record<OrderStatus, string> = {
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  shipped: 'Shipped',
  in_transit: 'In Transit',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  mastercard: 'Mastercard',
  visa: 'Visa',
  debit: 'Debit Card',
  bank_transfer: 'Direct Bank Transfer',
  wallet: 'Digital Wallet',
  cod: 'Cash on Delivery',
};

const STUDIO_MEDIA_PRESETS = [
  {
    label: 'Comfort & Care Hamper Photo',
    value: '/assets/aistudio/IMG_6057_48312fed.jpg',
  },
  {
    label: 'Heart Rose & Chocolate Bouquet Video',
    value: '/assets/aistudio/49C6F328-5AF7-48A1-BD28-58B5D0C4C4A8_a03f216a.mp4',
  },
  {
    label: 'Eid Gift Box & Prayer Mat Video',
    value: '/assets/aistudio/31DC8EB2-32B8-46F0-9394-E0A9665DE180_f73c4689.mp4',
  },
  {
    label: 'Book & Hydrangea Bouquet Video',
    value: '/assets/aistudio/A8E81062-3305-4D5B-804A-CDFAFB1D0E95_af731ebc.mp4',
  },
  {
    label: 'Celebration Balloon Basket Video',
    value: '/assets/aistudio/ReactNativeBlobUtilTmp_0oyd25y58ziagnqvp2z3d2c_31b208e9.mp4',
  },
  {
    label: 'Woven Perfume & Self-Care Video',
    value: '/assets/aistudio/39890B6A-40D5-4524-B312-01C14740025C_654ff4d6.mp4',
  },
  {
    label: 'Cashmere Wrap Photo',
    value: '/src/assets/images/product_cashmere_wrap_1795881144787.jpg',
  },
];

function parseOrderTimestamp(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'object' && 'toMillis' in ts && typeof (ts as { toMillis: () => number }).toMillis === 'function') {
    return (ts as { toMillis: () => number }).toMillis();
  }
  if (typeof ts === 'object' && 'seconds' in ts && typeof (ts as { seconds: number }).seconds === 'number') {
    return (ts as { seconds: number }).seconds * 1000;
  }
  if (typeof ts === 'string' || typeof ts === 'number') {
    const parsed = new Date(ts).getTime();
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function escapeCsvCell(val: string | number): string {
  const s = String(val ?? '');
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function triggerCsvDownload(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function AdminDashboardView({
  isAdmin,
  isSignedIn,
  onSignIn,
  products,
  orders,
  reviews,
  giftRequests,
  tickets,
  payoutAccount,
  payouts,
  currency,
  onSyncCatalogToFirestore,
  onUpdateProductStock,
  onUpdateProduct,
  onAddProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onBatchUpdateOrderStatus,
  onUpdateGiftRequest,
  onReplySupportTicket,
  onBroadcastSeasonalOffer,
  onSavePayoutAccount,
  onRecordBankPayout,
  onUpdatePayoutStatus,
}: AdminDashboardViewProps) {
  const [adminTab, setAdminTab] = useState<AdminTab>('analytics');
  const [salesWindow, setSalesWindow] = useState<SalesWindow>('30d');
  const [hoveredTrendIndex, setHoveredTrendIndex] = useState<number | null>(null);

  const [syncing, setSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [latestPublishedLink, setLatestPublishedLink] = useState('');
  const [copiedUrl, setCopiedUrl] = useState('');

  // Inventory Monitoring state
  const [lowStockThreshold, setLowStockThreshold] = useState<number>(15);
  const [stockHealthFilter, setStockHealthFilter] = useState<StockHealthFilter>('all');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState<ProductCategory | 'All'>('All');
  const [inventorySearch, setInventorySearch] = useState('');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    stock: number;
    price: number;
    discountPercent: number;
    seasonOffer: SeasonOffer;
  } | null>(null);

  // Orders Tracking state
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [batchTargetStatus, setBatchTargetStatus] = useState<OrderStatus>('preparing');
  const [batchUpdating, setBatchUpdating] = useState(false);
  const [inspectedOrderId, setInspectedOrderId] = useState<string | null>(null);

  // Feedback state
  const [feedbackFilter, setFeedbackFilter] = useState<'all' | '5star' | 'critical'>('all');
  const [feedbackSearch, setFeedbackSearch] = useState('');

  // New Product Form state
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<ProductCategory>('Gift Boxes');
  const [newProdSeason, setNewProdSeason] = useState<SeasonOffer>('eid');
  const [newProdDiscount, setNewProdDiscount] = useState(15);
  const [newProdPrice, setNewProdPrice] = useState(() => toDisplayAmount(160, currency));
  const [newProdStock, setNewProdStock] = useState(25);
  const [newProdImageKey, setNewProdImageKey] = useState(STUDIO_MEDIA_PRESETS[0].value);
  const [newProdDesc, setNewProdDesc] = useState('');

  // Concierge state
  const [promoTitle, setPromoTitle] = useState('Eid & Valentine VIP Gift Alert');
  const [promoMsg, setPromoMsg] = useState(
    'Enjoy an extra 5% member discount with code EID20 or ROSE25 on your next wrapped gift order.'
  );
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [requestEdits, setRequestEdits] = useState<
    Record<string, { status: GiftRequestStatus; quotedPrice: number; adminResponse: string }>
  >({});

  // Bank & Payouts state
  const [bankName, setBankName] = useState(payoutAccount?.bankName || '');
  const [accountHolderName, setAccountHolderName] = useState(payoutAccount?.accountHolderName || '');
  const [accountNumber, setAccountNumber] = useState(payoutAccount?.accountNumber || '');
  const [routingOrSwift, setRoutingOrSwift] = useState(payoutAccount?.routingOrSwift || '');
  const [payoutCurrency, setPayoutCurrency] = useState<CurrencyCode>(
    payoutAccount?.payoutCurrency || currency
  );
  const [settlementSchedule, setSettlementSchedule] = useState<BankPayoutSchedule>(
    payoutAccount?.settlementSchedule || 'instant_daily'
  );
  const [bankTransferEnabled, setBankTransferEnabled] = useState<boolean>(
    payoutAccount?.bankTransferEnabled ?? true
  );
  const [transferInstructions, setTransferInstructions] = useState(
    payoutAccount?.transferInstructions ||
      'Use your full name or order tracking code as the transfer narration so we confirm and wrap your gifts promptly.'
  );
  const [savingBankAccount, setSavingBankAccount] = useState(false);
  const [payoutAmountInput, setPayoutAmountInput] = useState<string>('');
  const [payoutRefInput, setPayoutRefInput] = useState('');
  const [payoutNotesInput, setPayoutNotesInput] = useState('');
  const [recordingPayout, setRecordingPayout] = useState(false);

  useEffect(() => {
    if (!payoutAccount) return;
    setBankName(payoutAccount.bankName);
    setAccountHolderName(payoutAccount.accountHolderName);
    setAccountNumber(payoutAccount.accountNumber);
    setRoutingOrSwift(payoutAccount.routingOrSwift || '');
    setPayoutCurrency(payoutAccount.payoutCurrency || currency);
    setSettlementSchedule(payoutAccount.settlementSchedule || 'instant_daily');
    setBankTransferEnabled(payoutAccount.bankTransferEnabled);
    setTransferInstructions(payoutAccount.transferInstructions || '');
  }, [payoutAccount, currency]);

  const currencySymbol = CURRENCY_RATES[currency].symbol.trim();
  const liveOrigin = typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      window.setTimeout(() => setCopiedUrl(''), 2200);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  // Real-Time Metrics Computations (safe whether admin or guard view)
  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled'),
    [orders]
  );
  const deliveredOrders = useMemo(
    () => orders.filter((o) => o.status === 'delivered'),
    [orders]
  );
  const inFlightOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === 'confirmed' ||
          o.status === 'preparing' ||
          o.status === 'shipped' ||
          o.status === 'in_transit'
      ),
    [orders]
  );

  const totalRevenue = useMemo(
    () => activeOrders.reduce((sum, o) => sum + o.total, 0),
    [activeOrders]
  );
  const bankTransferOrders = useMemo(
    () => activeOrders.filter((o) => o.paymentMethod === 'bank_transfer'),
    [activeOrders]
  );
  const bankTransferRevenue = useMemo(
    () => bankTransferOrders.reduce((sum, o) => sum + o.total, 0),
    [bankTransferOrders]
  );
  const totalRecordedPayoutsUsd = useMemo(
    () => payouts.reduce((sum, p) => sum + (p.amountUsd || 0), 0),
    [payouts]
  );
  const settledPayoutsUsd = useMemo(
    () => payouts.filter((p) => p.status === 'settled').reduce((sum, p) => sum + (p.amountUsd || 0), 0),
    [payouts]
  );
  const availableBalanceUsd = Math.max(0, Number((totalRevenue - totalRecordedPayoutsUsd).toFixed(2)));
  const settledOrderIdSet = useMemo(
    () => new Set(payouts.flatMap((p) => p.orderIds || [])),
    [payouts]
  );
  const unsettledActiveOrders = useMemo(
    () => activeOrders.filter((o) => !settledOrderIdSet.has(o.id)),
    [activeOrders, settledOrderIdSet]
  );
  const unsettledBatchOrders = useMemo(
    () => (unsettledActiveOrders.length > 0 ? unsettledActiveOrders : activeOrders).slice(0, 50),
    [unsettledActiveOrders, activeOrders]
  );
  const totalDiscounts = useMemo(
    () => activeOrders.reduce((sum, o) => sum + (o.discountAmount || 0), 0),
    [activeOrders]
  );
  const avgOrderValue = activeOrders.length > 0 ? totalRevenue / activeOrders.length : 0;
  const totalUnitsSold = useMemo(
    () =>
      activeOrders.reduce(
        (sum, o) => sum + o.items.reduce((itemSum, i) => itemSum + i.quantity, 0),
        0
      ),
    [activeOrders]
  );
  const fulfillmentRate =
    activeOrders.length > 0 ? Math.round((deliveredOrders.length / activeOrders.length) * 100) : 0;

  // Sales Trend Series (daily buckets for 7d / 30d / all)
  const salesTrendSeries = useMemo(() => {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const daysCount = salesWindow === '7d' ? 7 : salesWindow === '30d' ? 14 : 12;

    if (salesWindow === '7d' || salesWindow === '30d') {
      const spanDays = salesWindow === '7d' ? 7 : 30;
      const bucketSizeDays = salesWindow === '7d' ? 1 : 2;
      const startMs = now - spanDays * dayMs;
      const buckets: { label: string; shortLabel: string; revenue: number; orders: number }[] = [];

      const numBuckets = Math.ceil(spanDays / bucketSizeDays);
      for (let i = 0; i < numBuckets; i++) {
        const bStart = startMs + i * bucketSizeDays * dayMs;
        const bEnd = bStart + bucketSizeDays * dayMs;
        const dt = new Date(bStart);
        const shortLabel = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const label =
          bucketSizeDays === 1
            ? shortLabel
            : `${shortLabel} – ${new Date(Math.min(now, bEnd - dayMs)).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}`;

        let revenue = 0;
        let orderCount = 0;
        for (const o of activeOrders) {
          const ts = parseOrderTimestamp(o.createdAt);
          if (ts >= bStart && ts < bEnd) {
            revenue += o.total;
            orderCount += 1;
          }
        }
        buckets.push({ label, shortLabel, revenue, orders: orderCount });
      }
      return buckets;
    }

    // All-time grouped by chronological order buckets or months
    const monthMap = new Map<string, { label: string; shortLabel: string; revenue: number; orders: number; sortKey: number }>();
    for (const o of activeOrders) {
      const ts = parseOrderTimestamp(o.createdAt) || now;
      const dt = new Date(ts);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const shortLabel = dt.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      const existing = monthMap.get(key);
      if (existing) {
        existing.revenue += o.total;
        existing.orders += 1;
      } else {
        monthMap.set(key, {
          label: dt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
          shortLabel,
          revenue: o.total,
          orders: 1,
          sortKey: dt.getFullYear() * 100 + dt.getMonth(),
        });
      }
    }
    const sorted = Array.from(monthMap.values()).sort((a, b) => a.sortKey - b.sortKey);
    return sorted.slice(-daysCount);
  }, [activeOrders, salesWindow]);

  const maxTrendRevenue = Math.max(1, ...salesTrendSeries.map((b) => b.revenue));
  const maxTrendOrders = Math.max(1, ...salesTrendSeries.map((b) => b.orders));
  const windowRevenue = salesTrendSeries.reduce((s, b) => s + b.revenue, 0);
  const windowOrdersCount = salesTrendSeries.reduce((s, b) => s + b.orders, 0);

  // Top-selling gifts leaderboard
  const topSellingProducts = useMemo(() => {
    const map = new Map<string, { productId: string; name: string; units: number; revenue: number }>();
    for (const o of activeOrders) {
      for (const item of o.items) {
        const existing = map.get(item.productId);
        if (existing) {
          existing.units += item.quantity;
          existing.revenue += item.price * item.quantity;
        } else {
          map.set(item.productId, {
            productId: item.productId,
            name: item.name,
            units: item.quantity,
            revenue: item.price * item.quantity,
          });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [activeOrders]);

  // Delivery destination breakdown
  const countryStats = useMemo(() => {
    const map = new Map<string, { country: string; count: number; revenue: number }>();
    for (const o of activeOrders) {
      const c = o.shippingCountry || 'Nigeria';
      const existing = map.get(c);
      if (existing) {
        existing.count += 1;
        existing.revenue += o.total;
      } else {
        map.set(c, { country: c, count: 1, revenue: o.total });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
  }, [activeOrders]);

  // Inventory metrics
  const outOfStockProducts = useMemo(() => products.filter((p) => p.stock === 0), [products]);
  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= lowStockThreshold),
    [products, lowStockThreshold]
  );
  const lowOnlyCount = useMemo(
    () => products.filter((p) => p.stock > 0 && p.stock <= lowStockThreshold).length,
    [products, lowStockThreshold]
  );
  const healthyStockCount = useMemo(
    () => products.filter((p) => p.stock > lowStockThreshold).length,
    [products, lowStockThreshold]
  );
  const totalUnitsInStock = useMemo(() => products.reduce((sum, p) => sum + p.stock, 0), [products]);
  const totalCatalogValue = useMemo(
    () => products.reduce((sum, p) => sum + getDiscountedPrice(p.price, p.discountPercent) * p.stock, 0),
    [products]
  );

  const visibleInventoryProducts = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    return products.filter((p) => {
      const matchesHealth =
        stockHealthFilter === 'all'
          ? true
          : stockHealthFilter === 'out'
            ? p.stock === 0
            : stockHealthFilter === 'low'
              ? p.stock > 0 && p.stock <= lowStockThreshold
              : p.stock > lowStockThreshold;
      const matchesCat =
        inventoryCategoryFilter === 'All' || p.category === inventoryCategoryFilter;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.seasonOffer.toLowerCase().includes(q);
      return matchesHealth && matchesCat && matchesSearch;
    });
  }, [products, stockHealthFilter, inventoryCategoryFilter, inventorySearch, lowStockThreshold]);

  // Category & Payment Breakdowns
  const categoryStats = useMemo(() => {
    return CATEGORY_LIST.map((cat) => {
      const catProducts = products.filter((p) => p.category === cat);
      const catValue = catProducts.reduce((sum, p) => sum + p.price * p.stock, 0);
      const catOrdersRev = activeOrders.reduce((sum, o) => {
        const matchingItems = o.items.filter((item) =>
          catProducts.some((cp) => cp.id === item.productId)
        );
        return sum + matchingItems.reduce((s, it) => s + it.price * it.quantity, 0);
      }, 0);
      return {
        category: cat,
        inventoryValue: catValue,
        salesRevenue: catOrdersRev,
        skuCount: catProducts.length,
      };
    }).filter((row) => row.skuCount > 0 || row.salesRevenue > 0);
  }, [products, activeOrders]);

  const maxCategoryChartVal = Math.max(
    1,
    ...categoryStats.map((c) => Math.max(c.salesRevenue, c.inventoryValue))
  );

  const orderStatusCounts = useMemo(
    () =>
      ORDER_STATUS_OPTIONS.map((status) => {
        const matching = orders.filter((o) => o.status === status);
        return {
          status,
          label: PIPELINE_LABELS[status],
          count: matching.length,
          revenue: matching.reduce((sum, o) => sum + o.total, 0),
        };
      }),
    [orders]
  );

  const paymentMethodStats = useMemo(
    () =>
      (['mastercard', 'visa', 'debit', 'bank_transfer', 'wallet', 'cod'] as PaymentMethod[]).map((pm) => {
        const matching = activeOrders.filter((o) => o.paymentMethod === pm);
        return {
          method: PAYMENT_LABELS[pm],
          count: matching.length,
          revenue: matching.reduce((s, o) => s + o.total, 0),
        };
      }),
    [activeOrders]
  );

  // Customer Feedback metrics
  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews : 0;
  const verifiedReviewsCount = reviews.filter((r) => r.verifiedPurchase).length;
  const verifiedShare = totalReviews > 0 ? Math.round((verifiedReviewsCount / totalReviews) * 100) : 0;
  const ratingHistogram = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => Math.round(r.rating) === stars).length;
    const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
    return { stars, count, pct };
  });

  const filteredReviews = reviews.filter((rev) => {
    const matchesRating =
      feedbackFilter === '5star'
        ? rev.rating >= 5
        : feedbackFilter === 'critical'
          ? rev.rating <= 3
          : true;
    const q = feedbackSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      rev.productName.toLowerCase().includes(q) ||
      rev.authorName.toLowerCase().includes(q) ||
      rev.title.toLowerCase().includes(q) ||
      rev.comment.toLowerCase().includes(q);
    return matchesRating && matchesQuery;
  });

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = orderStatusFilter === 'all' || order.status === orderStatusFilter;
      const matchesSearch =
        !q ||
        order.trackingCode.toLowerCase().includes(q) ||
        (order.receiptNumber || '').toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerEmail.toLowerCase().includes(q) ||
        (order.recipientName || '').toLowerCase().includes(q) ||
        order.shippingCountry.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const inspectedOrder = useMemo(
    () => orders.find((o) => o.id === inspectedOrderId) || null,
    [orders, inspectedOrderId]
  );

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 pb-24">
        <div className="p-8 rounded-2xl border border-red-500/40 bg-white/95 dark:bg-black text-center space-y-4">
          <AlertTriangle className="w-8 h-8 mx-auto text-red-500" />
          <h1 className="font-display text-xl font-semibold text-black dark:text-white">
            Store Administrator Access Required
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-lg mx-auto leading-relaxed">
            Sign in with the verified store administrator account to monitor real-time sales trends, inventory health, customer order tracking, and store feedback.
          </p>
          {!isSignedIn && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium hover:bg-pink-600 hover:text-white transition-colors"
              >
                Sign In with Google
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const handleSyncCatalog = async () => {
    setSyncing(true);
    setStatusMessage('');
    try {
      await onSyncCatalogToFirestore();
      setStatusMessage('Gift catalog synchronized with Firestore inventory.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleExportSalesCsv = () => {
    const header = [
      'Tracking Code',
      'Receipt Number',
      'Customer',
      'Recipient',
      'Country',
      'Status',
      'Payment Method',
      'Transfer Reference',
      'Shipping Method',
      `Subtotal (${currency})`,
      `Discount (${currency})`,
      `Total (${currency})`,
      'Items',
    ];
    const rows = orders.map((o) => [
      o.trackingCode,
      o.receiptNumber || '',
      o.customerName,
      o.recipientName || o.customerName,
      o.shippingCountry,
      o.status,
      PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod,
      o.paymentReference || '',
      o.deliveryServiceLabel || o.shippingMethod,
      toDisplayAmount(o.subtotal, currency),
      toDisplayAmount(o.discountAmount, currency),
      toDisplayAmount(o.total, currency),
      o.items.map((i) => `${i.name} (${i.variant}) x${i.quantity}`).join('; '),
    ]);
    triggerCsvDownload(`sanaish-gifts-sales-orders-${new Date().toISOString().slice(0, 10)}.csv`, [
      header,
      ...rows,
    ]);
    setStatusMessage(`Exported ${orders.length} orders to CSV.`);
  };

  const handleExportPayoutsCsv = () => {
    const header = [
      'Reference Number',
      'Bank Name',
      'Account Holder',
      'Masked Account',
      'Order Count',
      `Payout Amount (${currency})`,
      'Status',
      'Notes',
    ];
    const rows = payouts.map((p) => [
      p.referenceNumber,
      p.bankName,
      p.accountHolderName,
      p.accountNumberMasked,
      p.orderCount,
      toDisplayAmount(p.amountUsd, currency),
      p.status,
      p.notes || '',
    ]);
    triggerCsvDownload(`sanaish-gifts-payouts-${new Date().toISOString().slice(0, 10)}.csv`, [
      header,
      ...rows,
    ]);
    setStatusMessage(`Exported ${payouts.length} bank payouts to CSV.`);
  };

  const handleSaveBankSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage('');
    setSavingBankAccount(true);
    try {
      await onSavePayoutAccount({
        bankName,
        accountHolderName,
        accountNumber,
        routingOrSwift,
        payoutCurrency,
        settlementSchedule,
        bankTransferEnabled,
        transferInstructions,
      });
      setStatusMessage(
        'Receiving bank account updated. Customers can now pay directly via bank transfer when enabled.'
      );
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to save bank account.');
    } finally {
      setSavingBankAccount(false);
    }
  };

  const handleSubmitPayoutBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage('');
    const displayNum = Number(payoutAmountInput || toDisplayAmount(availableBalanceUsd, currency));
    const amountUsd = fromDisplayAmount(displayNum, currency);
    if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
      setStatusMessage('Enter a valid payout amount greater than zero.');
      return;
    }
    if (unsettledBatchOrders.length === 0) {
      setStatusMessage('At least one active gift order is required before initiating a payout.');
      return;
    }

    setRecordingPayout(true);
    try {
      await onRecordBankPayout({
        amountUsd,
        currency,
        orderIds: unsettledBatchOrders.map((o) => o.id),
        referenceNumber: payoutRefInput,
        notes: payoutNotesInput,
      });
      setPayoutAmountInput('');
      setPayoutRefInput('');
      setPayoutNotesInput('');
      setStatusMessage('Bank payout batch recorded and queued for settlement.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to record bank payout.');
    } finally {
      setRecordingPayout(false);
    }
  };

  const handleExportInventoryCsv = () => {
    const header = [
      'Product ID',
      'Gift Name',
      'Category',
      'Season Offer',
      'Discount %',
      `Base Price (${currency})`,
      'Stock Units',
      'Status',
      `Stock Valuation (${currency})`,
    ];
    const rows = products.map((p) => {
      const statusLabel = p.stock === 0 ? 'Out of stock' : p.stock <= lowStockThreshold ? 'Low' : 'Healthy';
      return [
        p.id,
        p.name,
        p.category,
        p.seasonOffer,
        p.discountPercent,
        toDisplayAmount(p.price, currency),
        p.stock,
        statusLabel,
        toDisplayAmount(getDiscountedPrice(p.price, p.discountPercent) * p.stock, currency),
      ];
    });
    triggerCsvDownload(`sanaish-inventory-${new Date().toISOString().slice(0, 10)}.csv`, [
      header,
      ...rows,
    ]);
    setStatusMessage(`Exported ${products.length} inventory SKUs to CSV.`);
  };

  const handleStartEditProduct = (prod: Product) => {
    setEditingProductId(prod.id);
    setEditDraft({
      stock: prod.stock,
      price: toDisplayAmount(prod.price, currency),
      discountPercent: prod.discountPercent,
      seasonOffer: prod.seasonOffer,
    });
  };

  const handleSaveEditProduct = async (prod: Product) => {
    if (!editDraft) return;
    const safeStock = Number.isFinite(editDraft.stock) ? Math.max(0, Math.round(editDraft.stock)) : prod.stock;
    const safeDisplayPrice =
      Number.isFinite(editDraft.price) && editDraft.price > 0
        ? editDraft.price
        : toDisplayAmount(prod.price, currency);
    const safeDiscount = Number.isFinite(editDraft.discountPercent)
      ? Math.min(80, Math.max(0, Math.round(editDraft.discountPercent)))
      : prod.discountPercent;

    await onUpdateProduct(prod, {
      stock: safeStock,
      price: Math.max(0.01, fromDisplayAmount(safeDisplayPrice, currency)),
      discountPercent: safeDiscount,
      seasonOffer: editDraft.seasonOffer,
    });
    setEditingProductId(null);
    setEditDraft(null);
    setStatusMessage(`Updated ${prod.name} pricing and inventory in Firestore.`);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdDesc.trim()) return;
    setStatusMessage('');
    const safeDiscount = Number.isFinite(Number(newProdDiscount))
      ? Math.min(80, Math.max(0, Math.round(Number(newProdDiscount))))
      : 0;
    const safeDisplayPrice =
      Number.isFinite(Number(newProdPrice)) && Number(newProdPrice) > 0
        ? Number(newProdPrice)
        : toDisplayAmount(10, currency);
    const safeStock = Number.isFinite(Number(newProdStock))
      ? Math.max(0, Math.round(Number(newProdStock)))
      : 0;

    try {
      const createdId = await onAddProduct({
        name: newProdName.trim(),
        category: newProdCategory,
        seasonOffer: newProdSeason,
        discountPercent: safeDiscount,
        price: Math.max(0.01, fromDisplayAmount(safeDisplayPrice, currency)),
        stock: safeStock,
        description: newProdDesc.trim(),
        variants: ['Standard Gift Box', 'Deluxe Ribbon Wrap'],
        imageKey: newProdImageKey,
      });
      setNewProdName('');
      setNewProdDesc('');
      const liveProductUrl = `${liveOrigin}/?product=${encodeURIComponent(createdId)}`;
      setLatestPublishedLink(liveProductUrl);
      setStatusMessage('New gift item published with live link.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Failed to create gift.');
    }
  };

  const handleToggleOrderSelection = (orderId: string) => {
    setSelectedOrderIds((prev) =>
      prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
    );
  };

  const handleApplyBatchOrderUpdate = async () => {
    const selected = orders.filter((o) => selectedOrderIds.includes(o.id));
    if (selected.length === 0) return;
    setBatchUpdating(true);
    try {
      await onBatchUpdateOrderStatus(selected, batchTargetStatus);
      setSelectedOrderIds([]);
    } finally {
      setBatchUpdating(false);
    }
  };

  const getNextFulfillmentStage = (current: OrderStatus): OrderStatus | null => {
    const idx = FULFILLMENT_FLOW.indexOf(current);
    if (idx === -1 || idx >= FULFILLMENT_FLOW.length - 1) return null;
    return FULFILLMENT_FLOW[idx + 1];
  };

  const navModules: {
    id: AdminTab;
    label: string;
    metric?: string;
    icon: typeof BarChart3;
  }[] = [
    { id: 'analytics', label: 'Sales Trends', metric: `${activeOrders.length}`, icon: TrendingUp },
    {
      id: 'inventory',
      label: 'Inventory Monitor',
      metric: lowStockProducts.length > 0 ? `${lowStockProducts.length} low` : `${products.length}`,
      icon: PackageCheck,
    },
    { id: 'orders', label: 'Order Tracking', metric: `${inFlightOrders.length} active`, icon: Truck },
    {
      id: 'payouts',
      label: 'Bank & Payouts',
      metric: formatPrice(availableBalanceUsd, currency),
      icon: Landmark,
    },
    { id: 'feedback', label: 'Customer Feedback', metric: `${reviews.length}`, icon: MessageSquareHeart },
    {
      id: 'requests',
      label: 'Concierge & Alerts',
      metric: `${giftRequests.filter((r) => r.status === 'pending').length + tickets.filter((t) => t.status === 'open').length}`,
      icon: Gift,
    },
    { id: 'architecture', label: 'Architecture Plan', icon: Layers },
  ];

  const activeTabLabel = navModules.find((m) => m.id === adminTab)?.label || 'Operations';

  const hoveredPoint =
    hoveredTrendIndex !== null && salesTrendSeries[hoveredTrendIndex]
      ? salesTrendSeries[hoveredTrendIndex]
      : salesTrendSeries[salesTrendSeries.length - 1] || null;

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Workspace Sidebar Navigation (240px on desktop) */}
        <aside
          aria-label="Admin dashboard navigation"
          className="w-full lg:w-[240px] shrink-0 lg:sticky lg:top-20 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black p-3 space-y-3"
        >
          <div className="px-2.5 pt-1 pb-2 border-b border-neutral-200 dark:border-neutral-800">
            <p className="text-xs font-semibold text-black dark:text-white">
              Sanaish gifts Store Console
            </p>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 tabular-nums">
              Live cloud operations · {currency}
            </p>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {navModules.map((mod) => {
              const Icon = mod.icon;
              const active = adminTab === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setAdminTab(mod.id)}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-black dark:bg-white text-white dark:text-black'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? '' : 'text-pink-600 dark:text-pink-400'}`} />
                    <span>{mod.label}</span>
                  </span>
                  {mod.metric && (
                    <span
                      className={`font-mono-tabular text-[11px] ${
                        active ? 'text-pink-300 dark:text-pink-600' : 'text-neutral-500 dark:text-neutral-400'
                      }`}
                    >
                      {mod.metric}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block pt-2 border-t border-neutral-200 dark:border-neutral-800 px-2 space-y-2 text-[11px] text-neutral-600 dark:text-neutral-400">
            <div className="flex items-center justify-between tabular-nums">
              <span>Catalog SKUs</span>
              <span className="font-mono-tabular font-semibold text-black dark:text-white">
                {products.length}
              </span>
            </div>
            <div className="flex items-center justify-between tabular-nums">
              <span>Units in Stock</span>
              <span className="font-mono-tabular font-semibold text-black dark:text-white">
                {totalUnitsInStock}
              </span>
            </div>
            <div className="flex items-center justify-between tabular-nums">
              <span>Pending Requests</span>
              <span className="font-mono-tabular font-semibold text-black dark:text-white">
                {giftRequests.filter((r) => r.status === 'pending').length}
              </span>
            </div>
          </div>
        </aside>

        {/* Main Workspace Content */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Bar Contract: Breadcrumb on left, max 2 primary actions + link copy */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-4">
            <div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Sanaish gifts Operations / <span className="text-pink-600 dark:text-pink-400 font-medium">{activeTabLabel}</span>
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-black dark:text-white mt-0.5 text-balance">
                {activeTabLabel}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={
                  adminTab === 'inventory'
                    ? handleExportInventoryCsv
                    : adminTab === 'payouts'
                      ? handleExportPayoutsCsv
                      : handleExportSalesCsv
                }
                className="min-h-[40px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-xs font-medium text-black dark:text-white inline-flex items-center gap-2 hover:border-black dark:hover:border-white transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />
                <span>
                  {adminTab === 'inventory'
                    ? 'Export Inventory CSV'
                    : adminTab === 'payouts'
                      ? 'Export Payouts CSV'
                      : 'Export Sales CSV'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyUrl(liveOrigin)}
                className="min-h-[40px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-xs font-medium text-black dark:text-white inline-flex items-center gap-2 hover:border-pink-500 transition-colors whitespace-nowrap shrink-0"
              >
                {copiedUrl === liveOrigin ? (
                  <Check className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />
                ) : (
                  <Link2 className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />
                )}
                <span>{copiedUrl === liveOrigin ? 'Link Copied' : 'Copy Store Link'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleSyncCatalog()}
                disabled={syncing}
                className="min-h-[40px] px-4 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium inline-flex items-center gap-2 hover:bg-pink-600 hover:text-white dark:hover:bg-pink-500 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>{syncing ? 'Syncing...' : 'Sync Cloud Catalog'}</span>
              </button>
            </div>
          </div>

          {statusMessage && (
            <div className="p-3.5 rounded-xl border border-pink-500/70 bg-white dark:bg-neutral-900 text-xs font-medium text-black dark:text-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-pink-500" />
                <span>{statusMessage}</span>
              </div>
              <div className="flex items-center gap-2">
                {latestPublishedLink && (
                  <button
                    type="button"
                    onClick={() => void handleCopyUrl(latestPublishedLink)}
                    className="px-3 py-1.5 rounded-lg bg-black dark:bg-white text-white dark:text-black text-[11px] font-medium inline-flex items-center gap-1.5 hover:bg-pink-600 hover:text-white transition-colors"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>{copiedUrl === latestPublishedLink ? 'Copied!' : 'Copy Published Gift Link'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setStatusMessage('')}
                  aria-label="Dismiss status notice"
                  className="p-1 text-neutral-500 hover:text-black dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* KPI Strip (Always visible above active module) */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-1">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Live Gross Revenue</p>
              <p className="font-mono-tabular text-xl sm:text-2xl font-semibold text-black dark:text-white">
                {formatPrice(totalRevenue, currency)}
              </p>
              <p className="text-[11px] text-neutral-600 dark:text-neutral-400 tabular-nums">
                {activeOrders.length} active orders · {totalUnitsSold} gifts sold
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-1">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Order Fulfillment</p>
              <p className="font-mono-tabular text-xl sm:text-2xl font-semibold text-black dark:text-white">
                {inFlightOrders.length} in transit / prep
              </p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums font-medium">
                {fulfillmentRate}% delivered · Avg {formatPrice(avgOrderValue, currency)}
              </p>
            </div>

            <div
              className={`p-4 sm:p-5 rounded-2xl border bg-white/95 dark:bg-black space-y-1 ${
                lowStockProducts.length > 0
                  ? 'border-red-500/50'
                  : 'border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Inventory Health</p>
              <p
                className={`font-mono-tabular text-xl sm:text-2xl font-semibold ${
                  lowStockProducts.length > 0
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {lowStockProducts.length === 0
                  ? 'All Healthy'
                  : `${lowStockProducts.length} Low Alerts`}
              </p>
              <p className="text-[11px] text-neutral-600 dark:text-neutral-400 tabular-nums">
                Threshold ≤{lowStockThreshold} · {outOfStockProducts.length} out of stock
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-1">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Customer Satisfaction</p>
              <p className="font-mono-tabular text-xl sm:text-2xl font-semibold text-black dark:text-white">
                {averageRating.toFixed(1)} / 5.0
              </p>
              <p className="text-[11px] text-pink-600 dark:text-pink-400 tabular-nums font-medium">
                {totalReviews} reviews · {verifiedShare}% verified buyers
              </p>
            </div>
          </div>

          {/* MODULE 1: Real-Time Sales Trends & Analytics */}
          {adminTab === 'analytics' && (
            <div className="space-y-6">
              {/* Interactive Sales Trends Chart */}
              <section className="p-5 sm:p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-black dark:text-white">
                      Sales Revenue &amp; Order Velocity Trends
                    </h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 tabular-nums">
                      Window total: {formatPrice(windowRevenue, currency)} across {windowOrdersCount} orders · Discounts applied: {formatPrice(totalDiscounts, currency)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 self-start">
                    {(
                      [
                        { id: '7d', label: '7 Days' },
                        { id: '30d', label: '30 Days' },
                        { id: 'all', label: 'All Time' },
                      ] as { id: SalesWindow; label: string }[]
                    ).map((win) => (
                      <button
                        key={win.id}
                        type="button"
                        onClick={() => {
                          setSalesWindow(win.id);
                          setHoveredTrendIndex(null);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                          salesWindow === win.id
                            ? 'bg-white dark:bg-black text-black dark:text-white shadow-sm'
                            : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                        }`}
                      >
                        {win.label}
                      </button>
                    ))}
                  </div>
                </div>

                {salesTrendSeries.length === 0 || windowOrdersCount === 0 ? (
                  <div className="py-12 px-4 rounded-xl border border-dashed border-neutral-300 dark:border-neutral-800 text-center space-y-2">
                    <TrendingUp className="w-7 h-7 mx-auto text-neutral-400" />
                    <p className="text-sm font-medium text-black dark:text-white">
                      No gift orders recorded in this window yet
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
                      Completed customer checkouts appear here immediately in real time. Switch timeframe or inspect existing order history.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {hoveredPoint && (
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs">
                        <span className="font-medium text-black dark:text-white">
                          Period: {hoveredPoint.label}
                        </span>
                        <div className="flex items-center gap-4 font-mono-tabular">
                          <span className="text-pink-600 dark:text-pink-400 font-semibold">
                            Revenue: {formatPrice(hoveredPoint.revenue, currency)}
                          </span>
                          <span className="text-neutral-700 dark:text-neutral-300">
                            Orders: {hoveredPoint.orders}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="overflow-x-auto">
                      <div className="min-w-[560px]">
                        <div className="h-52 flex items-end gap-2 pt-4 pb-2 border-b border-neutral-200 dark:border-neutral-800">
                          {salesTrendSeries.map((pt, idx) => {
                            const revPct = Math.max(4, Math.round((pt.revenue / maxTrendRevenue) * 100));
                            const ordPct = Math.max(4, Math.round((pt.orders / maxTrendOrders) * 100));
                            const isSelected = hoveredTrendIndex === idx;
                            return (
                              <button
                                key={`${pt.shortLabel}-${idx}`}
                                type="button"
                                onMouseEnter={() => setHoveredTrendIndex(idx)}
                                onFocus={() => setHoveredTrendIndex(idx)}
                                onClick={() => setHoveredTrendIndex(idx)}
                                aria-label={`${pt.label}: ${formatPrice(pt.revenue, currency)}, ${pt.orders} orders`}
                                className={`flex-1 h-full flex flex-col justify-end items-center gap-1 rounded-lg px-1 transition-colors ${
                                  isSelected
                                    ? 'bg-pink-50/80 dark:bg-pink-950/30'
                                    : 'hover:bg-neutral-50 dark:hover:bg-neutral-900/50'
                                }`}
                              >
                                <div className="w-full flex items-end justify-center gap-1 h-40">
                                  <div
                                    className="w-3 sm:w-4 rounded-t bg-pink-600 dark:bg-pink-400 transition-all duration-150"
                                    style={{ height: `${pt.revenue > 0 ? revPct : 3}%` }}
                                    title={`Revenue: ${formatPrice(pt.revenue, currency)}`}
                                  />
                                  <div
                                    className="w-2 sm:w-2.5 rounded-t bg-neutral-800 dark:bg-neutral-300 transition-all duration-150"
                                    style={{ height: `${pt.orders > 0 ? ordPct : 3}%` }}
                                    title={`Orders: ${pt.orders}`}
                                  />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex items-center gap-2 pt-2">
                          {salesTrendSeries.map((pt, idx) => (
                            <span
                              key={`lbl-${pt.shortLabel}-${idx}`}
                              className="flex-1 text-center text-[10px] font-mono-tabular text-neutral-500 dark:text-neutral-400 truncate"
                            >
                              {pt.shortLabel}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-neutral-600 dark:text-neutral-400">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm bg-pink-600 dark:bg-pink-400" />
                        Revenue ({currency})
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm bg-neutral-800 dark:bg-neutral-300" />
                        Order Count
                      </span>
                    </div>
                  </div>
                )}
              </section>

              {/* Category Revenue vs Valuation + Top-Selling Gifts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 p-5 sm:p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-black dark:text-white">
                      <BarChart3 className="w-5 h-5 text-pink-500" />
                      <h2 className="font-display text-lg font-semibold">
                        Category Revenue vs. Stock Valuation
                      </h2>
                    </div>
                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                      Live Firestore sync
                    </span>
                  </div>

                  <div className="space-y-4">
                    {categoryStats.map((row) => {
                      const revWidth = Math.round((row.salesRevenue / maxCategoryChartVal) * 100);
                      const valWidth = Math.max(
                        6,
                        Math.round((row.inventoryValue / maxCategoryChartVal) * 100)
                      );
                      return (
                        <div key={row.category} className="space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-medium text-black dark:text-white">
                              {row.category} ({row.skuCount} SKUs)
                            </span>
                            <span className="font-mono-tabular text-neutral-600 dark:text-neutral-400">
                              Sales {formatPrice(row.salesRevenue, currency)} · Stock Val{' '}
                              {formatPrice(row.inventoryValue, currency)}
                            </span>
                          </div>
                          <div className="space-y-1">
                            <div className="h-2 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                              <div
                                className="h-full bg-pink-600 dark:bg-pink-400 rounded-full"
                                style={{ width: `${Math.max(2, revWidth)}%` }}
                              />
                            </div>
                            <div className="h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                              <div
                                className="h-full bg-neutral-500 dark:bg-white/75 rounded-full"
                                style={{ width: `${valWidth}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Top Selling Products */}
                <div className="p-5 sm:p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-black dark:text-white">
                      Top-Selling Gifts
                    </h2>
                    <button
                      type="button"
                      onClick={() => setAdminTab('inventory')}
                      className="text-xs font-medium text-pink-600 dark:text-pink-400 underline underline-offset-4"
                    >
                      Inventory
                    </button>
                  </div>

                  {topSellingProducts.length === 0 ? (
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 py-6">
                      Top gift rankings populate automatically as orders are confirmed.
                    </p>
                  ) : (
                    <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                      {topSellingProducts.map((item, idx) => (
                        <div key={item.productId} className="py-3 flex items-center justify-between gap-3 text-xs">
                          <div className="min-w-0">
                            <p className="font-medium text-black dark:text-white truncate">
                              0{idx + 1}. {item.name}
                            </p>
                            <p className="text-[11px] font-mono-tabular text-neutral-500 dark:text-neutral-400">
                              {item.units} units sold
                            </p>
                          </div>
                          <span className="font-mono-tabular font-semibold text-black dark:text-white shrink-0">
                            {formatPrice(item.revenue, currency)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Mix, Regional Destinations & Pipeline Snapshot */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="p-5 sm:p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-4">
                  <h2 className="font-display text-lg font-semibold text-black dark:text-white">
                    Payment Methods
                  </h2>
                  <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                    {paymentMethodStats.map((pm) => (
                      <div key={pm.method} className="py-2.5 flex items-center justify-between text-xs">
                        <span className="text-neutral-700 dark:text-neutral-300">
                          {pm.method}{' '}
                          <span className="text-neutral-400 font-mono-tabular">({pm.count})</span>
                        </span>
                        <span className="font-mono-tabular font-semibold text-black dark:text-white">
                          {formatPrice(pm.revenue, currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-5 sm:p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-4">
                  <div className="flex items-center gap-2 text-black dark:text-white">
                    <Globe className="w-4 h-4 text-pink-500" />
                    <h2 className="font-display text-lg font-semibold">Delivery Destinations</h2>
                  </div>
                  {countryStats.length === 0 ? (
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 py-4">
                      Destination metrics appear once customer orders are placed.
                    </p>
                  ) : (
                    <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                      {countryStats.map((c) => (
                        <div key={c.country} className="py-2.5 flex items-center justify-between text-xs">
                          <span className="text-neutral-700 dark:text-neutral-300">
                            {c.country}{' '}
                            <span className="text-neutral-400 font-mono-tabular">({c.count})</span>
                          </span>
                          <span className="font-mono-tabular font-semibold text-black dark:text-white">
                            {formatPrice(c.revenue, currency)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-5 sm:p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-black dark:text-white">
                      Order Pipeline Summary
                    </h2>
                    <button
                      type="button"
                      onClick={() => setAdminTab('orders')}
                      className="text-xs font-medium text-pink-600 dark:text-pink-400 underline underline-offset-4"
                    >
                      Manage Orders
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {orderStatusCounts.map((st) => (
                      <button
                        key={st.status}
                        type="button"
                        onClick={() => {
                          setOrderStatusFilter(st.status);
                          setAdminTab('orders');
                        }}
                        className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-950 text-left hover:border-pink-500 transition-colors"
                      >
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400">{st.label}</p>
                        <p className="font-mono-tabular text-base font-semibold text-black dark:text-white mt-0.5">
                          {st.count}
                        </p>
                        <p className="font-mono-tabular text-[11px] text-pink-600 dark:text-pink-400 truncate">
                          {formatPrice(st.revenue, currency)}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODULE 2: Inventory Status Monitoring & Catalog Manager */}
          {adminTab === 'inventory' && (
            <div className="space-y-6">
              {/* Stock Health Distribution Summary */}
              <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-semibold text-black dark:text-white">
                      Stock Health Distribution
                    </h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                      {products.length} catalog SKUs · {totalUnitsInStock} total units · Retail valuation{' '}
                      {formatPrice(totalCatalogValue, currency)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tabular">
                    <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                      Healthy: {healthyStockCount}
                    </span>
                    <span className="text-amber-700 dark:text-amber-400 font-medium">
                      Low Stock: {lowOnlyCount}
                    </span>
                    <span className="text-red-600 dark:text-red-400 font-medium">
                      Out of Stock: {outOfStockProducts.length}
                    </span>
                  </div>
                </div>

                {products.length > 0 && (
                  <div className="h-2.5 w-full rounded-full overflow-hidden bg-neutral-200 dark:bg-neutral-800 flex">
                    <div
                      className="bg-emerald-600 h-full"
                      style={{ width: `${(healthyStockCount / products.length) * 100}%` }}
                      title={`Healthy: ${healthyStockCount}`}
                    />
                    <div
                      className="bg-amber-500 h-full"
                      style={{ width: `${(lowOnlyCount / products.length) * 100}%` }}
                      title={`Low stock: ${lowOnlyCount}`}
                    />
                    <div
                      className="bg-red-600 h-full"
                      style={{ width: `${(outOfStockProducts.length / products.length) * 100}%` }}
                      title={`Out of stock: ${outOfStockProducts.length}`}
                    />
                  </div>
                )}
              </div>

              {/* Urgent Low-Stock Restock Strip */}
              {lowStockProducts.length > 0 && (
                <section
                  aria-label="Low-stock inventory alert panel"
                  className="p-4 sm:p-5 rounded-2xl border border-red-300 dark:border-red-900 bg-red-50/70 dark:bg-red-950/20 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <h2 className="text-xs sm:text-sm font-semibold">
                        Low-Stock Alerts ({lowStockProducts.length} SKUs at or below {lowStockThreshold} units)
                      </h2>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                    {lowStockProducts.slice(0, 6).map((prod) => (
                      <div
                        key={prod.id}
                        className="p-3 rounded-xl border border-red-200 dark:border-red-900/70 bg-white dark:bg-black flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-black dark:text-white truncate">
                            {prod.name}
                          </p>
                          <p className="text-[11px] font-mono-tabular text-red-600 dark:text-red-400">
                            {prod.stock === 0 ? 'Out of stock' : `${prod.stock} units left`} · {prod.category}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void onUpdateProductStock(prod, prod.stock + 10)}
                          className="px-2.5 h-8 rounded-lg bg-black dark:bg-white text-white dark:text-black text-[11px] font-medium whitespace-nowrap shrink-0 hover:bg-pink-600 hover:text-white transition-colors"
                        >
                          Restock +10
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950 overflow-hidden">
                  {/* Inventory Filter Toolbar */}
                  <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="relative flex-1 max-w-sm">
                        <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="search"
                          value={inventorySearch}
                          onChange={(e) => setInventorySearch(e.target.value)}
                          placeholder="Search SKU name, category, or season..."
                          className="w-full h-9 pl-8 pr-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={inventoryCategoryFilter}
                          onChange={(e) =>
                            setInventoryCategoryFilter(e.target.value as ProductCategory | 'All')
                          }
                          aria-label="Filter inventory by category"
                          className="h-9 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
                        >
                          <option value="All">All Categories</option>
                          {CATEGORY_LIST.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>

                        <div className="flex items-center gap-1">
                          <span className="text-[11px] text-neutral-500">Alert ≤</span>
                          {[5, 8, 15, 25].map((thresh) => (
                            <button
                              key={thresh}
                              type="button"
                              onClick={() => setLowStockThreshold(thresh)}
                              className={`px-2 py-1 rounded-lg text-xs font-mono-tabular border ${
                                lowStockThreshold === thresh
                                  ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                                  : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300'
                              }`}
                            >
                              {thresh}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      {(
                        [
                          { id: 'all', label: `All SKUs (${products.length})` },
                          { id: 'healthy', label: `Healthy (${healthyStockCount})` },
                          { id: 'low', label: `Low Stock (${lowOnlyCount})` },
                          { id: 'out', label: `Out of Stock (${outOfStockProducts.length})` },
                        ] as { id: StockHealthFilter; label: string }[]
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setStockHealthFilter(tab.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${
                            stockHealthFilter === tab.id
                              ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                              : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Inventory Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
                          <th className="py-3 px-4 font-medium">Gift Item</th>
                          <th className="py-3 px-4 font-medium">Occasion</th>
                          <th className="py-3 px-4 font-medium text-right">Price</th>
                          <th className="py-3 px-4 font-medium text-right">Stock Status</th>
                          <th className="py-3 px-4 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900 text-xs">
                        {visibleInventoryProducts.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-10 text-center text-neutral-500">
                              No gift items match your current inventory filters.
                            </td>
                          </tr>
                        ) : (
                          visibleInventoryProducts.map((prod) => {
                            const isOut = prod.stock === 0;
                            const isLow = prod.stock > 0 && prod.stock <= lowStockThreshold;
                            const isEditing = editingProductId === prod.id && editDraft;

                            return (
                              <tr
                                key={prod.id}
                                className="hover:bg-neutral-50 dark:hover:bg-neutral-900/50 align-middle"
                              >
                                <td className="py-3 px-4">
                                  <p className="font-medium text-black dark:text-white">{prod.name}</p>
                                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                    {prod.category}
                                  </p>
                                </td>
                                <td className="py-3 px-4 text-neutral-600 dark:text-neutral-300">
                                  {isEditing ? (
                                    <div className="flex items-center gap-1.5">
                                      <select
                                        value={editDraft.seasonOffer}
                                        onChange={(e) =>
                                          setEditDraft({
                                            ...editDraft,
                                            seasonOffer: e.target.value as SeasonOffer,
                                          })
                                        }
                                        className="h-8 px-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[11px]"
                                      >
                                        <option value="eid">Eid</option>
                                        <option value="christmas">Christmas</option>
                                        <option value="valentine">Valentine</option>
                                        <option value="none">Core</option>
                                      </select>
                                      <input
                                        type="number"
                                        min={0}
                                        max={80}
                                        value={editDraft.discountPercent}
                                        onChange={(e) =>
                                          setEditDraft({
                                            ...editDraft,
                                            discountPercent: Number(e.target.value),
                                          })
                                        }
                                        aria-label="Discount percent"
                                        className="w-14 h-8 px-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[11px] font-mono-tabular"
                                      />
                                    </div>
                                  ) : (
                                    <span className="capitalize">
                                      {prod.seasonOffer === 'none'
                                        ? 'Core'
                                        : `${prod.seasonOffer} (-${prod.discountPercent}%)`}
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-4 text-right font-mono-tabular text-black dark:text-white">
                                  {isEditing ? (
                                    <input
                                      type="number"
                                      min={1}
                                      value={editDraft.price}
                                      onChange={(e) =>
                                        setEditDraft({
                                          ...editDraft,
                                          price: Number(e.target.value),
                                        })
                                      }
                                      aria-label={`Edit price for ${prod.name}`}
                                      className="w-24 h-8 px-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-mono-tabular text-right"
                                    />
                                  ) : (
                                    formatPrice(prod.price, currency)
                                  )}
                                </td>
                                <td className="py-3 px-4 text-right font-mono-tabular">
                                  {isEditing ? (
                                    <input
                                      type="number"
                                      min={0}
                                      value={editDraft.stock}
                                      onChange={(e) =>
                                        setEditDraft({
                                          ...editDraft,
                                          stock: Number(e.target.value),
                                        })
                                      }
                                      aria-label={`Edit stock for ${prod.name}`}
                                      className="w-20 h-8 px-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-mono-tabular text-right"
                                    />
                                  ) : (
                                    <span
                                      className={
                                        isOut
                                          ? 'font-bold text-red-600 dark:text-red-400'
                                          : isLow
                                            ? 'font-semibold text-amber-700 dark:text-amber-400'
                                            : 'text-emerald-700 dark:text-emerald-400 font-medium'
                                      }
                                    >
                                      {prod.stock} ·{' '}
                                      {isOut ? 'Out of stock' : isLow ? 'Low' : 'Healthy'}
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  {isEditing ? (
                                    <div className="inline-flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => void handleSaveEditProduct(prod)}
                                        className="px-2.5 h-8 rounded-lg bg-black dark:bg-white text-white dark:text-black text-[11px] font-medium hover:bg-pink-600 hover:text-white"
                                      >
                                        Save
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingProductId(null);
                                          setEditDraft(null);
                                        }}
                                        className="px-2.5 h-8 rounded-lg border border-neutral-300 dark:border-neutral-700 text-[11px]"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="inline-flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          void onUpdateProductStock(prod, Math.max(0, prod.stock - 1))
                                        }
                                        aria-label={`Decrease stock for ${prod.name}`}
                                        className="w-8 h-8 rounded-lg border border-neutral-300 dark:border-neutral-700 text-black dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900"
                                      >
                                        -1
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => void onUpdateProductStock(prod, prod.stock + 5)}
                                        aria-label={`Add 5 units to ${prod.name}`}
                                        className="px-2 h-8 rounded-lg border border-neutral-300 dark:border-neutral-700 text-black dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900"
                                      >
                                        +5
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleStartEditProduct(prod)}
                                        aria-label={`Edit pricing and stock for ${prod.name}`}
                                        title="Edit price, promo & stock"
                                        className="w-8 h-8 rounded-lg border border-neutral-300 dark:border-neutral-700 text-black dark:text-white inline-flex items-center justify-center hover:border-black dark:hover:border-white transition-colors"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          void handleCopyUrl(
                                            `${liveOrigin}/?product=${encodeURIComponent(prod.id)}`
                                          )
                                        }
                                        aria-label={`Copy link for ${prod.name}`}
                                        title="Copy live gift link"
                                        className="w-8 h-8 rounded-lg border border-neutral-300 dark:border-neutral-700 text-black dark:text-white inline-flex items-center justify-center hover:border-pink-500 transition-colors"
                                      >
                                        <Link2 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => void onDeleteProduct(prod.id)}
                                        aria-label={`Remove ${prod.name}`}
                                        title="Remove gift from catalog"
                                        className="w-8 h-8 rounded-lg border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 inline-flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Publish New Gift Product Form */}
                <form
                  onSubmit={handleCreateProduct}
                  className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-3.5 h-fit"
                >
                  <div className="flex items-center gap-2 text-black dark:text-white">
                    <PackagePlus className="w-4 h-4 text-pink-500" />
                    <h2 className="font-display text-lg font-semibold">Publish Gift Product</h2>
                  </div>

                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="Gift Name"
                    className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <select
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value as ProductCategory)}
                      aria-label="New gift category"
                      className="h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
                    >
                      {CATEGORY_LIST.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>

                    <select
                      value={newProdSeason}
                      onChange={(e) => setNewProdSeason(e.target.value as SeasonOffer)}
                      aria-label="New gift seasonal offer"
                      className="h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
                    >
                      <option value="eid">Eid Gift Offer</option>
                      <option value="christmas">Christmas Gift Offer</option>
                      <option value="valentine">Valentine Gift Offer</option>
                      <option value="none">Core Gift Collection</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-neutral-500 block mb-1">
                      Studio Gift Video / Photo
                    </label>
                    <select
                      value={newProdImageKey}
                      onChange={(e) => setNewProdImageKey(e.target.value)}
                      aria-label="Select studio gift video or photo"
                      className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
                    >
                      {STUDIO_MEDIA_PRESETS.map((preset) => (
                        <option key={preset.value} value={preset.value}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[11px] text-neutral-500 block mb-1">
                        Price ({currencySymbol})
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={newProdPrice}
                        onChange={(e) => setNewProdPrice(Number(e.target.value))}
                        className="w-full h-10 px-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-mono-tabular text-black dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-neutral-500 block mb-1">Discount %</label>
                      <input
                        type="number"
                        min={0}
                        max={80}
                        value={newProdDiscount}
                        onChange={(e) => setNewProdDiscount(Number(e.target.value))}
                        className="w-full h-10 px-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-mono-tabular text-black dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-neutral-500 block mb-1">Stock</label>
                      <input
                        type="number"
                        min={0}
                        value={newProdStock}
                        onChange={(e) => setNewProdStock(Number(e.target.value))}
                        className="w-full h-10 px-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-mono-tabular text-black dark:text-white"
                      />
                    </div>
                  </div>

                  <textarea
                    required
                    rows={3}
                    maxLength={1000}
                    value={newProdDesc}
                    onChange={(e) => setNewProdDesc(e.target.value)}
                    placeholder="Gift packaging & craftsmanship description..."
                    className="w-full p-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white resize-none"
                  />

                  <button
                    type="submit"
                    className="w-full min-h-[44px] rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium hover:bg-pink-600 hover:text-white transition-colors"
                  >
                    Publish Gift
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* MODULE 3: Customer Order Tracking & Fulfillment Management */}
          {adminTab === 'orders' && (
            <div className="space-y-4">
              {/* Clickable Pipeline Stage Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2.5">
                <button
                  type="button"
                  onClick={() => setOrderStatusFilter('all')}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    orderStatusFilter === 'all'
                      ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                      : 'bg-white dark:bg-black text-black dark:text-white border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white'
                  }`}
                >
                  <p className="text-[11px] opacity-75">All Orders</p>
                  <p className="font-mono-tabular text-lg font-semibold mt-0.5">{orders.length}</p>
                </button>
                {orderStatusCounts.map((st) => {
                  const active = orderStatusFilter === st.status;
                  return (
                    <button
                      key={st.status}
                      type="button"
                      onClick={() => setOrderStatusFilter(st.status)}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        active
                          ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                          : 'bg-white dark:bg-black text-black dark:text-white border-neutral-200 dark:border-neutral-800 hover:border-pink-500'
                      }`}
                    >
                      <p className="text-[11px] opacity-75">{st.label}</p>
                      <p className="font-mono-tabular text-lg font-semibold mt-0.5">{st.count}</p>
                      <p
                        className={`font-mono-tabular text-[10px] truncate ${
                          active ? 'text-pink-300 dark:text-pink-600' : 'text-pink-600 dark:text-pink-400'
                        }`}
                      >
                        {formatPrice(st.revenue, currency)}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Search & Batch Dispatch Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search tracking code, receipt #, customer, recipient, or country"
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
                  />
                </div>

                {selectedOrderIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 p-2 rounded-xl border border-pink-400 bg-pink-50/70 dark:bg-pink-950/30">
                    <span className="text-xs font-medium text-black dark:text-white px-1 font-mono-tabular">
                      {selectedOrderIds.length} selected
                    </span>
                    <select
                      value={batchTargetStatus}
                      onChange={(e) => setBatchTargetStatus(e.target.value as OrderStatus)}
                      aria-label="Target status for batch update"
                      className="h-8 px-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs capitalize"
                    >
                      {ORDER_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {PIPELINE_LABELS[st]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={batchUpdating}
                      onClick={() => void handleApplyBatchOrderUpdate()}
                      className="h-8 px-3 rounded-lg bg-black dark:bg-white text-white dark:text-black text-xs font-medium hover:bg-pink-600 hover:text-white transition-colors"
                    >
                      {batchUpdating ? 'Updating...' : 'Apply Batch Update'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedOrderIds([])}
                      className="h-8 px-2 text-xs text-neutral-600 dark:text-neutral-300"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                {/* Orders List / High-Density Grid */}
                <div className={inspectedOrder ? 'xl:col-span-7 space-y-3' : 'xl:col-span-12 space-y-3'}>
                  {filteredOrders.length === 0 ? (
                    <div className="p-10 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black text-center space-y-2">
                      <Truck className="w-7 h-7 mx-auto text-neutral-400" />
                      <p className="text-sm font-medium text-black dark:text-white">
                        No gift orders match the active filter
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Customer checkouts stream here live with tracking codes, delivery tiers, and automated notifications.
                      </p>
                    </div>
                  ) : (
                    filteredOrders.map((order) => {
                      const isChecked = selectedOrderIds.includes(order.id);
                      const isInspected = inspectedOrderId === order.id;
                      const nextStage = getNextFulfillmentStage(order.status);

                      return (
                        <div
                          key={order.id}
                          className={`p-4 sm:p-5 rounded-2xl border bg-white/95 dark:bg-black transition-colors space-y-3 ${
                            isInspected
                              ? 'border-pink-500 ring-1 ring-pink-500/40'
                              : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleToggleOrderSelection(order.id)}
                                aria-label={`Select order ${order.trackingCode}`}
                                className="mt-1 h-4 w-4 rounded border-neutral-300 accent-pink-600 shrink-0 cursor-pointer"
                              />
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setInspectedOrderId(isInspected ? null : order.id)
                                    }
                                    className="font-mono-tabular font-semibold text-black dark:text-white hover:text-pink-600 dark:hover:text-pink-400 underline underline-offset-4"
                                  >
                                    {order.trackingCode}
                                  </button>
                                  <span className="text-neutral-400">·</span>
                                  <span className="text-neutral-700 dark:text-neutral-300">
                                    To: {order.recipientName || order.customerName}
                                  </span>
                                  <span className="text-neutral-400">·</span>
                                  <span className="text-neutral-500 dark:text-neutral-400">
                                    {order.shippingCountry}
                                  </span>
                                  <span className="text-neutral-400">·</span>
                                  <span
                                    className={`font-semibold ${
                                      order.status === 'delivered'
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : order.status === 'cancelled'
                                          ? 'text-red-600 dark:text-red-400'
                                          : 'text-pink-600 dark:text-pink-400'
                                    }`}
                                  >
                                    {PIPELINE_LABELS[order.status]}
                                  </span>
                                </div>

                                <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                                  {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                                </p>

                                <p className="font-mono-tabular text-xs font-semibold text-black dark:text-white">
                                  {formatPrice(order.total, currency)}{' '}
                                  <span className="font-normal text-neutral-500">
                                    · {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}
                                    {order.cardLast4 ? ` •••• ${order.cardLast4}` : ''}
                                    {order.paymentReference ? ` · Ref: ${order.paymentReference}` : ''}
                                  </span>
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0 pl-7 sm:pl-0">
                              {nextStage && (
                                <button
                                  type="button"
                                  onClick={() => void onUpdateOrderStatus(order, nextStage)}
                                  className="h-9 px-3 rounded-xl bg-black dark:bg-white text-white dark:text-black text-[11px] font-medium inline-flex items-center gap-1.5 hover:bg-pink-600 hover:text-white transition-colors whitespace-nowrap"
                                >
                                  <span>Mark {PIPELINE_LABELS[nextStage]}</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              )}

                              <select
                                value={order.status}
                                onChange={(e) =>
                                  void onUpdateOrderStatus(order, e.target.value as OrderStatus)
                                }
                                aria-label={`Update status for ${order.trackingCode}`}
                                className="h-9 px-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs font-medium text-black dark:text-white"
                              >
                                {ORDER_STATUS_OPTIONS.map((st) => (
                                  <option key={st} value={st}>
                                    {PIPELINE_LABELS[st]}
                                  </option>
                                ))}
                              </select>

                              <button
                                type="button"
                                onClick={() => setInspectedOrderId(isInspected ? null : order.id)}
                                className="h-9 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-black dark:text-white hover:border-black dark:hover:border-white"
                              >
                                {isInspected ? 'Close' : 'Inspect'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Live Order Detail Inspector */}
                {inspectedOrder && (
                  <aside
                    aria-label="Order tracking inspector"
                    className="xl:col-span-5 lg:sticky lg:top-20 p-5 sm:p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-5"
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-3">
                      <div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 font-mono-tabular">
                          Receipt {inspectedOrder.receiptNumber || 'Pending'}
                        </p>
                        <h2 className="font-display text-lg font-semibold text-black dark:text-white font-mono-tabular">
                          {inspectedOrder.trackingCode}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectedOrderId(null)}
                        aria-label="Close order inspector"
                        className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-900 text-neutral-500"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* 5-Stage Visual Fulfillment Timeline */}
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-black dark:text-white">
                        Fulfillment Milestone Progress
                      </p>
                      {inspectedOrder.status === 'cancelled' ? (
                        <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                          Order Cancelled — no further dispatch milestones active.
                        </p>
                      ) : (
                        <div className="grid grid-cols-5 gap-1.5">
                          {FULFILLMENT_FLOW.map((stage, i) => {
                            const activeIdx = FULFILLMENT_FLOW.indexOf(inspectedOrder.status);
                            const completed = i <= activeIdx;
                            return (
                              <button
                                key={stage}
                                type="button"
                                onClick={() => void onUpdateOrderStatus(inspectedOrder, stage)}
                                className="text-left space-y-1 group"
                              >
                                <div
                                  className={`h-1.5 rounded-full transition-colors ${
                                    completed
                                      ? 'bg-pink-600 dark:bg-pink-400'
                                      : 'bg-neutral-200 dark:bg-neutral-800 group-hover:bg-neutral-400'
                                  }`}
                                />
                                <p
                                  className={`text-[10px] truncate ${
                                    completed
                                      ? 'font-semibold text-black dark:text-white'
                                      : 'text-neutral-400'
                                  }`}
                                >
                                  {PIPELINE_LABELS[stage]}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2 text-xs border-t border-neutral-200 dark:border-neutral-800 pt-3">
                      <p className="font-semibold text-black dark:text-white">
                        Recipient &amp; Courier Details
                      </p>
                      <div className="space-y-1 text-neutral-600 dark:text-neutral-300">
                        <p>
                          Buyer: <span className="font-medium text-black dark:text-white">{inspectedOrder.customerName}</span> ({inspectedOrder.customerEmail})
                        </p>
                        <p>
                          Recipient: <span className="font-medium text-black dark:text-white">{inspectedOrder.recipientName || inspectedOrder.customerName}</span>
                        </p>
                        <p>
                          Address: {inspectedOrder.shippingAddress}, {inspectedOrder.shippingCountry}
                        </p>
                        <p>
                          Service: {inspectedOrder.deliveryServiceLabel || inspectedOrder.shippingMethod}
                          {inspectedOrder.estimatedDelivery ? ` · ETA ${inspectedOrder.estimatedDelivery}` : ''}
                        </p>
                        <p>
                          Payment: {PAYMENT_LABELS[inspectedOrder.paymentMethod] || inspectedOrder.paymentMethod}
                          {inspectedOrder.cardLast4 ? ` •••• ${inspectedOrder.cardLast4}` : ''}
                        </p>
                        {inspectedOrder.paymentReference && (
                          <p className="font-mono-tabular text-pink-700 dark:text-pink-400">
                            Transfer Reference: {inspectedOrder.paymentReference}
                          </p>
                        )}
                        <p>
                          Gift Wrap: {inspectedOrder.giftWrap ? 'Yes (Blush Ribbon & Seal)' : 'Standard'}
                        </p>
                        {inspectedOrder.giftMessage && (
                          <p className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 italic">
                            &ldquo;{inspectedOrder.giftMessage}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 text-xs border-t border-neutral-200 dark:border-neutral-800 pt-3">
                      <p className="font-semibold text-black dark:text-white">Itemized Gifts</p>
                      <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                        {inspectedOrder.items.map((item, idx) => (
                          <div key={`${item.productId}-${idx}`} className="py-2 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-medium text-black dark:text-white truncate">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-neutral-500">
                                {item.variant} · Qty {item.quantity}
                              </p>
                            </div>
                            <span className="font-mono-tabular font-semibold text-black dark:text-white shrink-0">
                              {formatPrice(item.price * item.quantity, currency)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-1 font-mono-tabular">
                        <div className="flex justify-between text-neutral-500">
                          <span>Subtotal</span>
                          <span>{formatPrice(inspectedOrder.subtotal, currency)}</span>
                        </div>
                        <div className="flex justify-between text-neutral-500">
                          <span>Shipping</span>
                          <span>{formatPrice(inspectedOrder.shippingCost, currency)}</span>
                        </div>
                        {inspectedOrder.discountAmount > 0 && (
                          <div className="flex justify-between text-pink-600 dark:text-pink-400">
                            <span>Promo / Loyalty Discount</span>
                            <span>-{formatPrice(inspectedOrder.discountAmount, currency)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm font-semibold text-black dark:text-white pt-1">
                          <span>Total Charged</span>
                          <span>{formatPrice(inspectedOrder.total, currency)}</span>
                        </div>
                      </div>
                    </div>
                  </aside>
                )}
              </div>
            </div>
          )}

          {/* MODULE 3B: Bank Account Settings & Revenue Payouts */}
          {adminTab === 'payouts' && (
            <div className="space-y-6">
              {/* Bank & Payout Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-1">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">Gross Gift Revenue</p>
                  <p className="font-mono-tabular text-xl font-semibold text-black dark:text-white">
                    {formatPrice(totalRevenue, currency)}
                  </p>
                  <p className="text-[11px] text-neutral-500 tabular-nums">
                    Across {activeOrders.length} active orders
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-1">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">Direct Bank Transfer Sales</p>
                  <p className="font-mono-tabular text-xl font-semibold text-pink-600 dark:text-pink-400">
                    {formatPrice(bankTransferRevenue, currency)}
                  </p>
                  <p className="text-[11px] text-neutral-500 tabular-nums">
                    {bankTransferOrders.length} orders paid directly into bank
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-1">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">Settled to Bank</p>
                  <p className="font-mono-tabular text-xl font-semibold text-emerald-700 dark:text-emerald-400">
                    {formatPrice(settledPayoutsUsd, currency)}
                  </p>
                  <p className="text-[11px] text-neutral-500 tabular-nums">
                    {payouts.filter((p) => p.status === 'settled').length} settled batches
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl border border-pink-400/60 bg-pink-50/60 dark:bg-pink-950/20 space-y-1">
                  <p className="text-xs text-neutral-700 dark:text-neutral-300 font-medium">
                    Available Balance Pending Payout
                  </p>
                  <p className="font-mono-tabular text-xl font-semibold text-black dark:text-white">
                    {formatPrice(availableBalanceUsd, currency)}
                  </p>
                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400 tabular-nums">
                    {unsettledActiveOrders.length} un-settled orders ready
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Receiving Bank Account Setup Form */}
                <form
                  onSubmit={handleSaveBankSettings}
                  className="p-5 sm:p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-black dark:text-white">
                      <Landmark className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                      <div>
                        <h2 className="font-display text-lg font-semibold">
                          Receiving Bank Account Setup
                        </h2>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          Configure where gift payments and settlement payouts are deposited.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBankTransferEnabled((v) => !v)}
                      className={`min-h-[34px] px-3 rounded-xl text-xs font-medium border transition-colors shrink-0 ${
                        bankTransferEnabled
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                      }`}
                    >
                      {bankTransferEnabled ? 'Checkout Transfer ON' : 'Checkout Transfer OFF'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <label htmlFor="admin-bank-name" className="font-medium text-neutral-700 dark:text-neutral-300 block">
                        Bank Name
                      </label>
                      <input
                        id="admin-bank-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        placeholder="e.g. Zenith Bank, GTBank, Access Bank"
                        className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-black dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="admin-acct-holder" className="font-medium text-neutral-700 dark:text-neutral-300 block">
                        Account Holder Name
                      </label>
                      <input
                        id="admin-acct-holder"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={accountHolderName}
                        onChange={(e) => setAccountHolderName(e.target.value)}
                        placeholder="Sanaish gifts Ltd / Owner Name"
                        className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-black dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="admin-acct-number" className="font-medium text-neutral-700 dark:text-neutral-300 block">
                        Account Number / IBAN
                      </label>
                      <input
                        id="admin-acct-number"
                        type="text"
                        required
                        minLength={6}
                        maxLength={34}
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        placeholder="Enter 10+ digit account number"
                        className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 font-mono-tabular text-black dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="admin-routing-swift" className="font-medium text-neutral-700 dark:text-neutral-300 block">
                        Sort Code / Routing / SWIFT (Optional)
                      </label>
                      <input
                        id="admin-routing-swift"
                        type="text"
                        maxLength={32}
                        value={routingOrSwift}
                        onChange={(e) => setRoutingOrSwift(e.target.value)}
                        placeholder="Optional SWIFT or Sort Code"
                        className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 font-mono-tabular text-black dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="admin-payout-currency" className="font-medium text-neutral-700 dark:text-neutral-300 block">
                        Preferred Payout Currency
                      </label>
                      <select
                        id="admin-payout-currency"
                        value={payoutCurrency}
                        onChange={(e) => setPayoutCurrency(e.target.value as CurrencyCode)}
                        className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-black dark:text-white"
                      >
                        <option value="NGN">NGN (₦ Naira)</option>
                        <option value="USD">USD ($ Dollar)</option>
                        <option value="GBP">GBP (£ Pound)</option>
                        <option value="EUR">EUR (€ Euro)</option>
                        <option value="AED">AED (Dirham)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="admin-settlement-sched" className="font-medium text-neutral-700 dark:text-neutral-300 block">
                        Settlement Schedule
                      </label>
                      <select
                        id="admin-settlement-sched"
                        value={settlementSchedule}
                        onChange={(e) => setSettlementSchedule(e.target.value as BankPayoutSchedule)}
                        className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-black dark:text-white"
                      >
                        <option value="instant_daily">Daily Automatic Settlement</option>
                        <option value="weekly">Weekly Settlement</option>
                        <option value="manual">Manual Payout Trigger</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs">
                    <label htmlFor="admin-transfer-notes" className="font-medium text-neutral-700 dark:text-neutral-300 block">
                      Customer Bank Transfer Instructions
                    </label>
                    <textarea
                      id="admin-transfer-notes"
                      rows={2}
                      maxLength={400}
                      value={transferInstructions}
                      onChange={(e) => setTransferInstructions(e.target.value)}
                      placeholder="Guidance shown to customers selecting Direct Bank Transfer at checkout..."
                      className="w-full p-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-black dark:text-white resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingBankAccount}
                    className="w-full min-h-[44px] rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium hover:bg-pink-600 hover:text-white transition-colors disabled:opacity-40"
                  >
                    {savingBankAccount ? 'Saving Bank Details...' : 'Save Receiving Bank Account'}
                  </button>
                </form>

                {/* Transfer Revenue to Bank / Record Payout Batch */}
                <form
                  onSubmit={handleSubmitPayoutBatch}
                  className="p-5 sm:p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-4"
                >
                  <div>
                    <h2 className="font-display text-lg font-semibold text-black dark:text-white">
                      Transfer Gift Revenue to Bank
                    </h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Record a settlement batch transferring cleared gift revenue directly into your saved bank account.
                    </p>
                  </div>

                  {payoutAccount && payoutAccount.accountNumber.length >= 6 ? (
                    <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-xs space-y-1">
                      <p className="font-semibold text-black dark:text-white">
                        Destination: {payoutAccount.bankName} · ••••{payoutAccount.accountNumber.slice(-4)}
                      </p>
                      <p className="text-neutral-600 dark:text-neutral-400">
                        {payoutAccount.accountHolderName} · Schedule: {payoutAccount.settlementSchedule.replace('_', ' ')} ({payoutAccount.payoutCurrency})
                      </p>
                      <p className="text-[11px] text-pink-600 dark:text-pink-400 font-mono-tabular">
                        Including {unsettledBatchOrders.length} active orders ({formatPrice(availableBalanceUsd, currency)} available)
                      </p>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl border border-amber-400/60 bg-amber-50/70 dark:bg-amber-950/20 text-xs text-amber-800 dark:text-amber-300">
                      Save your receiving bank account on the left before initiating a revenue transfer.
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <label htmlFor="payout-amount-input" className="font-medium text-neutral-700 dark:text-neutral-300 block">
                        Transfer Amount ({currencySymbol})
                      </label>
                      <input
                        id="payout-amount-input"
                        type="number"
                        min={1}
                        step="any"
                        value={payoutAmountInput}
                        onChange={(e) => setPayoutAmountInput(e.target.value)}
                        placeholder={String(toDisplayAmount(availableBalanceUsd, currency) || '')}
                        className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 font-mono-tabular text-black dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="payout-ref-input" className="font-medium text-neutral-700 dark:text-neutral-300 block">
                        Bank Settlement Reference
                      </label>
                      <input
                        id="payout-ref-input"
                        type="text"
                        maxLength={64}
                        value={payoutRefInput}
                        onChange={(e) => setPayoutRefInput(e.target.value)}
                        placeholder="Auto-generated if blank"
                        className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 font-mono-tabular text-black dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 text-xs">
                    <label htmlFor="payout-notes-input" className="font-medium text-neutral-700 dark:text-neutral-300 block">
                      Batch Notes (Optional)
                    </label>
                    <input
                      id="payout-notes-input"
                      type="text"
                      maxLength={400}
                      value={payoutNotesInput}
                      onChange={(e) => setPayoutNotesInput(e.target.value)}
                      placeholder="e.g. Weekly gift sales transfer to business account"
                      className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-black dark:text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={
                      recordingPayout ||
                      !payoutAccount ||
                      payoutAccount.accountNumber.length < 6 ||
                      unsettledBatchOrders.length === 0
                    }
                    className="w-full min-h-[44px] rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium hover:bg-pink-600 hover:text-white transition-colors disabled:opacity-40"
                  >
                    {recordingPayout ? 'Initiating Bank Payout...' : 'Initiate Payout to Bank Account'}
                  </button>
                </form>
              </div>

              {/* Bank Payout History Table */}
              <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black overflow-hidden">
                <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-black dark:text-white">
                      Bank Payout History ({payouts.length})
                    </h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Track direct bank transfers and settlement completion for gift sales.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportPayoutsCsv}
                    className="min-h-[36px] px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-black dark:text-white inline-flex items-center gap-1.5 hover:border-black dark:hover:border-white"
                  >
                    <Download className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />
                    <span>Export Payouts CSV</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
                        <th className="py-3 px-4 font-medium">Reference</th>
                        <th className="py-3 px-4 font-medium">Destination Bank</th>
                        <th className="py-3 px-4 font-medium text-right">Orders</th>
                        <th className="py-3 px-4 font-medium text-right">Amount</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900 text-xs">
                      {payouts.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-10 text-center text-neutral-500">
                            No bank payouts recorded yet. Save your bank account and initiate a transfer above.
                          </td>
                        </tr>
                      ) : (
                        payouts.map((p) => (
                          <tr key={p.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-900/50">
                            <td className="py-3 px-4">
                              <p className="font-mono-tabular font-semibold text-black dark:text-white">
                                {p.referenceNumber}
                              </p>
                              {p.notes && (
                                <p className="text-[11px] text-neutral-500 truncate max-w-xs">
                                  {p.notes}
                                </p>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-medium text-black dark:text-white">{p.bankName}</p>
                              <p className="text-[11px] text-neutral-500 font-mono-tabular">
                                {p.accountHolderName} · {p.accountNumberMasked}
                              </p>
                            </td>
                            <td className="py-3 px-4 text-right font-mono-tabular text-neutral-700 dark:text-neutral-300">
                              {p.orderCount}
                            </td>
                            <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-black dark:text-white">
                              {formatPrice(p.amountUsd, currency)}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`font-semibold uppercase text-[11px] ${
                                  p.status === 'settled'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-pink-600 dark:text-pink-400'
                                }`}
                              >
                                {p.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              {p.status === 'processing' ? (
                                <button
                                  type="button"
                                  onClick={() => void onUpdatePayoutStatus(p, 'settled')}
                                  className="px-3 h-8 rounded-lg bg-black dark:bg-white text-white dark:text-black text-[11px] font-medium hover:bg-emerald-600 hover:text-white transition-colors"
                                >
                                  Mark Settled
                                </button>
                              ) : (
                                <span className="text-[11px] text-neutral-400">Completed</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* MODULE 4: Customer Feedback Summary View */}
          {adminTab === 'feedback' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-4 h-fit">
                <div className="flex items-center gap-2 text-black dark:text-white">
                  <MessageSquareHeart className="w-5 h-5 text-pink-500" />
                  <h2 className="font-display text-lg font-semibold">Rating Distribution</h2>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="font-mono-tabular text-3xl font-semibold text-black dark:text-white">
                    {averageRating.toFixed(1)}
                  </span>
                  <span className="text-xs text-neutral-500">
                    / 5.0 average ({totalReviews} reviews)
                  </span>
                </div>

                <div className="space-y-2">
                  {ratingHistogram.map((row) => (
                    <div key={row.stars} className="flex items-center gap-3 text-xs">
                      <span className="w-10 font-mono-tabular text-neutral-700 dark:text-neutral-300">
                        {row.stars} ★
                      </span>
                      <div className="flex-1 h-2 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                        <div
                          className="h-full bg-pink-600 dark:bg-pink-400 rounded-full"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span className="w-16 text-right font-mono-tabular text-neutral-500">
                        {row.count} ({row.pct}%)
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-1 text-xs text-neutral-600 dark:text-neutral-400 tabular-nums">
                  <p>
                    Verified Buyers: {verifiedReviewsCount} ({verifiedShare}%)
                  </p>
                  <p>
                    Open Gift Requests: {giftRequests.filter((r) => r.status === 'pending').length}
                  </p>
                  <p>Open Support Tickets: {tickets.filter((t) => t.status === 'open').length}</p>
                </div>
              </div>

              <div className="lg:col-span-2 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="relative flex-1 max-w-xs">
                    <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={feedbackSearch}
                      onChange={(e) => setFeedbackSearch(e.target.value)}
                      placeholder="Search product, buyer, or keyword..."
                      className="w-full h-9 pl-8 pr-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: `All (${reviews.length})` },
                        { id: '5star', label: '5 Stars' },
                        { id: 'critical', label: '≤ 3 Stars' },
                      ] as const
                    ).map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => setFeedbackFilter(btn.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                          feedbackFilter === btn.id
                            ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                            : 'bg-white dark:bg-neutral-950 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800'
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredReviews.length === 0 ? (
                  <div className="p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black text-center text-sm text-neutral-500">
                    No customer feedback entries match this filter.
                  </div>
                ) : (
                  filteredReviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-black dark:text-white">
                            <Star className="w-3.5 h-3.5 fill-pink-500 text-pink-500" />
                            {rev.rating.toFixed(1)}
                          </span>
                          <span className="text-neutral-400">·</span>
                          <span className="font-medium text-black dark:text-white">
                            {rev.productName}
                          </span>
                        </div>
                        <span className="text-neutral-500 dark:text-neutral-400 inline-flex items-center gap-1">
                          {rev.verifiedPurchase && (
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          )}
                          <span>
                            {rev.authorName} · {rev.verifiedPurchase ? 'Verified Buyer' : 'Community Review'}
                          </span>
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-black dark:text-white">{rev.title}</h3>
                      <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                        {rev.comment}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </div>
          )}

          {/* MODULE 5: Concierge Requests, Broadcast & Support */}
          {adminTab === 'requests' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-black dark:text-white">
                    Custom Gift Requests ({giftRequests.length})
                  </h2>
                  <span className="text-xs text-neutral-500 dark:text-neutral-400 font-mono-tabular">
                    {giftRequests.filter((r) => r.status === 'pending').length} pending quotes
                  </span>
                </div>
                {giftRequests.length === 0 ? (
                  <div className="p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black text-center text-sm text-neutral-500">
                    No custom gift requests submitted yet.
                  </div>
                ) : (
                  giftRequests.map((req) => {
                    const draft = requestEdits[req.id] || {
                      status: req.status,
                      quotedPrice: req.quotedPrice,
                      adminResponse: req.adminResponse,
                    };
                    return (
                      <div
                        key={req.id}
                        className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2 text-xs font-semibold text-black dark:text-white">
                              <Gift className="w-4 h-4 text-pink-500" />
                              <span>
                                {req.giftType} · {req.occasion} (Qty {req.quantity})
                              </span>
                            </div>
                            <p className="text-xs text-neutral-600 dark:text-neutral-400">
                              Customer: {req.customerName} ({req.customerEmail}) · Recipient:{' '}
                              {req.recipientDetails}
                            </p>
                          </div>
                          <span className="font-mono-tabular text-xs font-medium text-pink-600 dark:text-pink-400">
                            Budget: {formatPrice(req.budgetMin, currency)} –{' '}
                            {formatPrice(req.budgetMax, currency)}
                          </span>
                        </div>

                        <p className="text-xs text-neutral-700 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-900 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800">
                          {req.customNotes}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                          <select
                            value={draft.status}
                            onChange={(e) =>
                              setRequestEdits((prev) => ({
                                ...prev,
                                [req.id]: { ...draft, status: e.target.value as GiftRequestStatus },
                              }))
                            }
                            aria-label={`Status for ${req.giftType}`}
                            className="sm:col-span-3 h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-black dark:text-white capitalize"
                          >
                            {GIFT_REQUEST_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>

                          <input
                            type="number"
                            min={0}
                            max={toDisplayAmount(100000, currency)}
                            value={toDisplayAmount(draft.quotedPrice, currency)}
                            onChange={(e) =>
                              setRequestEdits((prev) => ({
                                ...prev,
                                [req.id]: {
                                  ...draft,
                                  quotedPrice: fromDisplayAmount(
                                    Number(e.target.value) || 0,
                                    currency
                                  ),
                                },
                              }))
                            }
                            placeholder={`Quoted (${currencySymbol})`}
                            className="sm:col-span-2 h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs font-mono-tabular text-black dark:text-white"
                          />

                          <input
                            type="text"
                            maxLength={1000}
                            value={draft.adminResponse}
                            onChange={(e) =>
                              setRequestEdits((prev) => ({
                                ...prev,
                                [req.id]: { ...draft, adminResponse: e.target.value },
                              }))
                            }
                            placeholder="Write sourcing update or quote note..."
                            className="sm:col-span-5 h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-black dark:text-white"
                          />

                          <button
                            type="button"
                            onClick={() => void onUpdateGiftRequest(req, draft)}
                            className="sm:col-span-2 h-10 px-3 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium hover:bg-pink-600 hover:text-white transition-colors"
                          >
                            Save Update
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-4 h-fit">
                  <h2 className="font-display text-lg font-semibold text-black dark:text-white">
                    Send Seasonal Gift Alert
                  </h2>
                  <input
                    type="text"
                    maxLength={120}
                    value={promoTitle}
                    onChange={(e) => setPromoTitle(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-black dark:text-white"
                  />
                  <textarea
                    rows={3}
                    maxLength={400}
                    value={promoMsg}
                    onChange={(e) => setPromoMsg(e.target.value)}
                    className="w-full p-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-black dark:text-white resize-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      void onBroadcastSeasonalOffer(promoTitle, promoMsg);
                      setStatusMessage('Seasonal gift alert dispatched.');
                    }}
                    className="min-h-[44px] px-4 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium inline-flex items-center gap-2 hover:bg-pink-600 hover:text-white transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Dispatch Alert</span>
                  </button>
                </div>

                <div className="space-y-3">
                  <h2 className="font-display text-lg font-semibold text-black dark:text-white">
                    Customer Support Tickets ({tickets.length})
                  </h2>
                  {tickets.length === 0 ? (
                    <div className="p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black text-center text-sm text-neutral-500">
                      No customer support tickets open.
                    </div>
                  ) : (
                    tickets.map((ticket) => (
                      <div
                        key={ticket.id}
                        className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-2.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-black dark:text-white">
                            {ticket.subject} · {ticket.customerName}
                          </span>
                          <span
                            className={`uppercase font-semibold ${
                              ticket.status === 'resolved'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-pink-600 dark:text-pink-400'
                            }`}
                          >
                            {ticket.status}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-600 dark:text-neutral-300">
                          {ticket.message}
                        </p>
                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            value={replyDrafts[ticket.id] ?? ticket.adminReply}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({
                                ...prev,
                                [ticket.id]: e.target.value,
                              }))
                            }
                            placeholder="Write support response..."
                            className="flex-1 h-9 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-black dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              void onReplySupportTicket(
                                ticket.id,
                                (replyDrafts[ticket.id] ?? ticket.adminReply).trim()
                              )
                            }
                            className="px-3.5 h-9 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium inline-flex items-center gap-1.5 hover:bg-pink-600 dark:hover:bg-pink-500 dark:hover:text-white transition-colors"
                          >
                            <ClipboardCheck className="w-3.5 h-3.5" />
                            <span>Resolve</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* MODULE 6: Architectural Plan & Data Flow */}
          {adminTab === 'architecture' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-4">
                <div className="flex items-center gap-2 text-black dark:text-white">
                  <Layers className="w-5 h-5 text-pink-500" />
                  <h2 className="font-display text-lg font-semibold">
                    Sanaish gifts Admin Console Architecture &amp; Real-Time Data Flow
                  </h2>
                </div>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-3xl">
                  Built as a real-time operations console: Firestore collections stream via bounded authenticated snapshot listeners through verified Admin RBAC guards into four modular UI pillars with automatic Naira (₦) normalization, CSV reporting exports, and batch fulfillment workflows.
                </p>
                <div className="overflow-x-auto">
                  <AdminArchitectureDiagram className="w-full min-w-[680px] max-w-4xl" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[
                  {
                    title: '01. Real-Time Sales Trends Analytics',
                    source: 'Firestore /orders + /products',
                    detail:
                      'Aggregates active orders in real time across 7-day, 30-day, and all-time windows with daily revenue vs. order velocity charts, top-selling gift rankings, payment mix, and CSV exports.',
                  },
                  {
                    title: '02. Inventory Status Monitoring',
                    source: 'Firestore /products stock threshold watchdog',
                    detail:
                      'Monitors catalog health ratios (Healthy / Low / Out of stock), configurable stock thresholds (≤5 to ≤25), inline pricing/stock editing, 1-click restocking, and studio media catalog publishing.',
                  },
                  {
                    title: '03. Customer Order Tracking & Fulfillment',
                    source: 'Firestore /orders + atomic /notifications batch',
                    detail:
                      'Tracks orders across 6 fulfillment stages with a live inspector drawer, visual milestone progress, batch status updates, and automatic customer delivery alerts.',
                  },
                  {
                    title: '04. Customer Feedback & Concierge Operations',
                    source: 'Firestore /reviews + /gift_requests + /support_tickets',
                    detail:
                      'Computes 5★–1★ distribution histograms, verified-buyer share, bespoke gift quote workflows, and support resolution in one unified console.',
                  },
                ].map((spec) => (
                  <div
                    key={spec.title}
                    className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black space-y-2"
                  >
                    <h3 className="font-display text-base font-semibold text-black dark:text-white">
                      {spec.title}
                    </h3>
                    <p className="text-[11px] font-mono-tabular text-pink-600 dark:text-pink-400">
                      {spec.source}
                    </p>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      {spec.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
