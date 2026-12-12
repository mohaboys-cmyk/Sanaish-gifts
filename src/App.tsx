import { useEffect, useMemo, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { CheckCircle2, X } from 'lucide-react';
import { AccountSettingsView } from './components/AccountSettingsView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GiftRequestsView } from './components/GiftRequestsView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OrdersTrackingView } from './components/OrdersTrackingView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ReviewsPortalView } from './components/ReviewsPortalView';
import { StorefrontView } from './components/StorefrontView';
import { StorefrontBackdropGraphics } from './components/AtelierGraphics';
import { TopBar } from './components/TopBar';
import { UtilityBar } from './components/UtilityBar';
import {
  computeLoyaltyTier,
  formatPrice,
  GLOBAL_COUNTRIES,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  REMOVED_PRODUCT_IDS,
} from './data/catalog';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './lib/firebase';
import {
  type AppView,
  type BankPayoutSchedule,
  type CartItem,
  type CurrencyCode,
  type GiftOccasion,
  type GiftRequest,
  type GiftRequestStatus,
  type GiftRequestType,
  type NotificationItem,
  type Order,
  type OrderStatus,
  type PaymentMethod,
  type PayoutRecord,
  type Product,
  type ProductCategory,
  type Review,
  type SeasonOffer,
  type ShippingMethod,
  type StorePayoutAccount,
  type SupportTicket,
  type UserProfile,
  MAX_LENGTHS,
} from './types/sanaish';

const ADMIN_EMAIL = 'mohaboys@gmail.com';

function createSafeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function sendBrowserNotification(title: string, body: string) {
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, { body });
    } catch {
      // Ignore environments where Notification constructor is restricted
    }
  }
}

function readInitialUrlParams(): {
  view: AppView;
  season: SeasonOffer | 'all';
  productId: string | null;
} {
  if (typeof window === 'undefined') {
    return { view: 'shop', season: 'all', productId: null };
  }
  const params = new URLSearchParams(window.location.search);
  const rawView = params.get('view') as AppView | null;
  const validViews: AppView[] = ['shop', 'offers', 'requests', 'orders', 'reviews', 'account', 'admin'];
  const view: AppView = rawView && validViews.includes(rawView) ? rawView : 'shop';

  const rawSeason = params.get('season') as SeasonOffer | 'all' | null;
  const validSeasons: (SeasonOffer | 'all')[] = ['all', 'eid', 'christmas', 'valentine'];
  const season: SeasonOffer | 'all' =
    rawSeason && validSeasons.includes(rawSeason) ? rawSeason : 'all';

  const productId = params.get('product');
  return { view, season, productId };
}

function SanaishGiftApp() {
  const initialUrl = useMemo(() => readInitialUrlParams(), []);
  const [activeView, setActiveView] = useState<AppView>(initialUrl.view);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [currency, setCurrency] = useState<CurrencyCode>('NGN');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeason, setSelectedSeason] = useState<SeasonOffer | 'all'>(initialUrl.season);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [pendingProductLinkId, setPendingProductLinkId] = useState<string | null>(initialUrl.productId);

  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [hasAdminDoc, setHasAdminDoc] = useState(false);

  const [cloudProducts, setCloudProducts] = useState<Product[]>([]);
  const [cloudReviews, setCloudReviews] = useState<Review[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [giftRequests, setGiftRequests] = useState<GiftRequest[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [payoutAccount, setPayoutAccount] = useState<StorePayoutAccount | null>(null);
  const [payouts, setPayouts] = useState<PayoutRecord[]>([]);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [activeProductModal, setActiveProductModal] = useState<Product | null>(null);
  const [reviewPreselectId, setReviewPreselectId] = useState<string | undefined>(undefined);
  const [lastCompletedOrderId, setLastCompletedOrderId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isAdmin = Boolean(
    currentUser &&
      currentUser.emailVerified &&
      (currentUser.email === ADMIN_EMAIL || hasAdminDoc)
  );

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  useEffect(() => {
    void getRedirectResult(auth).catch(() => {
      // Ignore empty or cancelled redirect state on initial load
    });
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (!user) {
        setUserProfile(null);
        setHasAdminDoc(false);
        setOrders([]);
        setGiftRequests([]);
        setNotifications([]);
        setTickets([]);
        setPayoutAccount(null);
        setPayouts([]);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady || !currentUser) return;

    let cancelled = false;
    const userRef = doc(db, 'users', currentUser.uid);
    const ensureProfile = async () => {
      try {
        const snap = await getDoc(userRef);
        if (!snap.exists() && !cancelled) {
          const initialProfile: UserProfile = {
            uid: currentUser.uid,
            displayName: (currentUser.displayName || 'Sanaish gifts Member').slice(0, MAX_LENGTHS.displayName),
            email: (currentUser.email || 'member@sanaishgifts.com').slice(0, MAX_LENGTHS.email),
            phone: '',
            shippingAddress: '',
            city: '',
            country: GLOBAL_COUNTRIES[0].name,
            postalCode: '',
            loyaltyPoints: 0,
            loyaltyTier: 'Bronze',
            darkMode,
            pushNotificationsEnabled: true,
            preferredCurrency: currency,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, initialProfile);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${currentUser.uid}`);
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        if (!cancelled) {
          setHasAdminDoc(adminSnap.exists());
        }
      } catch {
        if (!cancelled) setHasAdminDoc(false);
      }
    };

    void ensureProfile();

    const unsubProfile = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setUserProfile(data);
          if (data.preferredCurrency) {
            const migrated =
              typeof window !== 'undefined' &&
              window.localStorage.getItem('sanaish_ngn_default_v1') === '1';
            if (!migrated && data.preferredCurrency !== 'NGN') {
              try {
                window.localStorage.setItem('sanaish_ngn_default_v1', '1');
              } catch {
                // Ignore storage restrictions
              }
              setCurrency('NGN');
              void updateDoc(userRef, {
                preferredCurrency: 'NGN',
                updatedAt: serverTimestamp(),
              }).catch(() => {
                // Ignore migration write failure
              });
            } else {
              setCurrency(data.preferredCurrency);
            }
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}`);
      }
    );

    return () => {
      cancelled = true;
      unsubProfile();
    };
  }, [authReady, currentUser]);

  useEffect(() => {
    const q = query(collection(db, 'products'), limit(100));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => d.data() as Product);
        setCloudProducts(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(150));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Review, 'id'>),
        }));
        setCloudReviews(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'reviews');
      }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !currentUser) return;

    const toMillis = (ts: unknown): number => {
      if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as { toMillis: () => number }).toMillis === 'function') {
        return (ts as { toMillis: () => number }).toMillis();
      }
      if (typeof ts === 'string') return Date.parse(ts) || 0;
      return 0;
    };

    const ordersQuery = isAdmin
      ? query(collection(db, 'orders'), limit(250))
      : query(collection(db, 'orders'), where('userId', '==', currentUser.uid), limit(100));

    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    const requestsQuery = isAdmin
      ? query(collection(db, 'gift_requests'), limit(150))
      : query(collection(db, 'gift_requests'), where('userId', '==', currentUser.uid), limit(100));

    const unsubRequests = onSnapshot(
      requestsQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<GiftRequest, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setGiftRequests(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'gift_requests');
      }
    );

    const notifQuery = isAdmin
      ? query(collection(db, 'notifications'), limit(150))
      : query(collection(db, 'notifications'), where('userId', '==', currentUser.uid), limit(100));

    const unsubNotifs = onSnapshot(
      notifQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<NotificationItem, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setNotifications(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'notifications');
      }
    );

    const ticketQuery = isAdmin
      ? query(collection(db, 'support_tickets'), limit(150))
      : query(collection(db, 'support_tickets'), where('userId', '==', currentUser.uid), limit(100));

    const unsubTickets = onSnapshot(
      ticketQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SupportTicket, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setTickets(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'support_tickets');
      }
    );

    return () => {
      unsubOrders();
      unsubRequests();
      unsubNotifs();
      unsubTickets();
    };
  }, [authReady, currentUser, isAdmin]);

  useEffect(() => {
    if (!authReady || !currentUser || !currentUser.emailVerified) {
      setPayoutAccount(null);
      return;
    }

    const payoutSettingRef = doc(db, 'store_settings', 'payout_account');
    const unsubPayoutSetting = onSnapshot(
      payoutSettingRef,
      (snap) => {
        if (snap.exists()) {
          setPayoutAccount(snap.data() as StorePayoutAccount);
        } else {
          setPayoutAccount(null);
        }
      },
      () => {
        setPayoutAccount(null);
      }
    );

    return () => unsubPayoutSetting();
  }, [authReady, currentUser]);

  useEffect(() => {
    if (!authReady || !currentUser || !isAdmin) {
      setPayouts([]);
      return;
    }

    const toMillis = (ts: unknown): number => {
      if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as { toMillis: () => number }).toMillis === 'function') {
        return (ts as { toMillis: () => number }).toMillis();
      }
      if (typeof ts === 'string') return Date.parse(ts) || 0;
      return 0;
    };

    const payoutsQuery = query(collection(db, 'payouts'), limit(100));
    const unsubPayouts = onSnapshot(
      payoutsQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PayoutRecord, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setPayouts(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'payouts');
      }
    );

    return () => unsubPayouts();
  }, [authReady, currentUser, isAdmin]);

  const products = useMemo(() => {
    if (cloudProducts.length === 0) return INITIAL_PRODUCTS;
    const map = new Map<string, Product>();
    for (const p of INITIAL_PRODUCTS) map.set(p.id, p);
    for (const p of cloudProducts) {
      if (REMOVED_PRODUCT_IDS.has(p.id)) continue;
      const seed = map.get(p.id);
      const isLegacyMedia =
        p.imageKey.startsWith('svg:') ||
        /\.(mov)(\?.*)?$/i.test(p.imageKey) ||
        p.imageKey.includes('ReactNativeBlobUtilTmp_d5e4yg2ocf0f6w9ctsn7j5_e7da7071') ||
        /^\/src\/assets\/images\/product_(eid|valentine|christmas)_/.test(p.imageKey);
      if (seed && isLegacyMedia) {
        map.set(p.id, {
          ...seed,
          stock: p.stock,
          rating: p.rating,
          reviewCount: p.reviewCount,
        });
      } else {
        map.set(p.id, p);
      }
    }
    return Array.from(map.values());
  }, [cloudProducts]);

  useEffect(() => {
    if (!pendingProductLinkId || products.length === 0) return;
    const matched = products.find((p) => p.id === pendingProductLinkId);
    if (matched) {
      setActiveProductModal(matched);
      setPendingProductLinkId(null);
    }
  }, [pendingProductLinkId, products]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (activeView !== 'shop') params.set('view', activeView);
    if (selectedSeason !== 'all') params.set('season', selectedSeason);
    if (activeProductModal) params.set('product', activeProductModal.id);
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  }, [activeView, selectedSeason, activeProductModal]);

  const reviews = useMemo(() => {
    return [...cloudReviews, ...INITIAL_REVIEWS];
  }, [cloudReviews]);

  const handleSignIn = async () => {
    const isStandalonePWA =
      typeof window !== 'undefined' &&
      ((window.navigator as unknown as { standalone?: boolean }).standalone === true ||
        window.matchMedia('(display-mode: standalone)').matches);

    if (isStandalonePWA) {
      try {
        await signInWithRedirect(auth, googleProvider);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Sign-in could not start.';
        showToast(message);
      }
      return;
    }

    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in securely to Sanaish gifts.');
    } catch (error) {
      const code =
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectError) {
          const msg =
            redirectError instanceof Error ? redirectError.message : 'Sign-in cancelled.';
          showToast(msg);
          return;
        }
      }
      const message = error instanceof Error ? error.message : 'Sign-in cancelled.';
      showToast(message);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Signed out of Sanaish gifts.');
  };

  const handleToggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (currentUser && userProfile) {
      void updateDoc(doc(db, 'users', currentUser.uid), {
        darkMode: next,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`));
    }
  };

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    setCurrency(nextCurrency);
    try {
      window.localStorage.setItem('sanaish_ngn_default_v1', '1');
    } catch {
      // Ignore storage restrictions
    }
    if (currentUser && userProfile) {
      void updateDoc(doc(db, 'users', currentUser.uid), {
        preferredCurrency: nextCurrency,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`));
    }
  };

  const handleAddToCart = (product: Product, variant: string, quantity: number) => {
    setCartItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id && i.variant === variant);
      if (idx !== -1) {
        return prev.map((item, i) =>
          i === idx
            ? { ...item, quantity: item.quantity + quantity, selectedForCheckout: true }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          discountPercent: product.discountPercent,
          variant,
          quantity,
          imageKey: product.imageKey,
          seasonOffer: product.seasonOffer,
          selectedForCheckout: true,
        },
      ];
    });
    showToast(`Added ${product.name} to your gift bag.`);
  };

  const handleToggleProductSelection = (productId: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleAddSelectedToCart = () => {
    const chosen = products.filter((p) => selectedProductIds.includes(p.id) && p.stock > 0);
    if (chosen.length === 0) return;

    setCartItems((prev) => {
      const next = [...prev];
      for (const product of chosen) {
        const variant = product.variants[0] || 'Standard';
        const idx = next.findIndex((i) => i.productId === product.id && i.variant === variant);
        if (idx !== -1) {
          next[idx] = {
            ...next[idx],
            quantity: next[idx].quantity + 1,
            selectedForCheckout: true,
          };
        } else {
          next.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            discountPercent: product.discountPercent,
            variant,
            quantity: 1,
            imageKey: product.imageKey,
            seasonOffer: product.seasonOffer,
            selectedForCheckout: true,
          });
        }
      }
      return next;
    });

    showToast(`Added ${chosen.length} selected gifts to your bag.`);
    setSelectedProductIds([]);
    setMultiSelectMode(false);
    setBagOpen(true);
  };

  const handlePlaceOrder = async (payload: {
    selectedItems: CartItem[];
    customerName: string;
    recipientName: string;
    shippingAddress: string;
    shippingCountry: string;
    shippingMethod: ShippingMethod;
    deliveryServiceLabel: string;
    estimatedDelivery: string;
    shippingCost: number;
    giftWrap: boolean;
    giftMessage: string;
    paymentMethod: PaymentMethod;
    cardLast4: string;
    paymentReference?: string;
    subtotal: number;
    discountAmount: number;
    pointsRedeemed: number;
    pointsEarned: number;
    total: number;
    seasonPromoUsed: string;
  }): Promise<string> => {
    if (!currentUser) throw new Error('Please sign in first.');

    const orderId = createSafeId('ord');
    const codeSuffix = Math.random().toString(36).slice(2, 8).toUpperCase();
    const trackingCode = `SNH-${codeSuffix}`;
    const receiptNumber = `RCP-${codeSuffix}`;
    const safePointsEarned = Math.min(
      10000,
      Math.max(0, Math.round(Number.isFinite(payload.pointsEarned) ? payload.pointsEarned : 0))
    );
    const safePointsRedeemed = Math.min(
      1000000,
      Math.max(0, Math.round(Number.isFinite(payload.pointsRedeemed) ? payload.pointsRedeemed : 0))
    );
    const safeShippingCost = Math.min(
      500,
      Math.max(0, Number.isFinite(payload.shippingCost) ? payload.shippingCost : 0)
    );
    const safeSubtotal = Math.min(
      500000,
      Math.max(0.01, Number.isFinite(payload.subtotal) ? payload.subtotal : 0.01)
    );
    const safeDiscountAmount = Math.min(
      500000,
      Math.max(0, Number.isFinite(payload.discountAmount) ? payload.discountAmount : 0)
    );
    const safeTotal = Math.min(
      500000,
      Math.max(0, Number.isFinite(payload.total) ? payload.total : 0)
    );
    const userRef = doc(db, 'users', currentUser.uid);

    let existingPoints = userProfile?.loyaltyPoints || 0;
    try {
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        const initialProfile: UserProfile = {
          uid: currentUser.uid,
          displayName: (payload.customerName || currentUser.displayName || 'Sanaish gifts Member').slice(
            0,
            MAX_LENGTHS.displayName
          ),
          email: (currentUser.email || 'member@sanaishgifts.com').slice(0, MAX_LENGTHS.email),
          phone: '',
          shippingAddress: payload.shippingAddress.slice(0, MAX_LENGTHS.shippingAddress),
          city: '',
          country: payload.shippingCountry.slice(0, MAX_LENGTHS.country),
          postalCode: '',
          loyaltyPoints: 0,
          loyaltyTier: 'Bronze',
          darkMode,
          pushNotificationsEnabled: true,
          preferredCurrency: currency,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, initialProfile);
        existingPoints = 0;
      } else {
        const data = userSnap.data() as Partial<UserProfile>;
        if (typeof data.loyaltyPoints === 'number' && Number.isFinite(data.loyaltyPoints)) {
          existingPoints = data.loyaltyPoints;
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${currentUser.uid}`);
    }

    const nextPoints = Math.min(
      10000000,
      Math.max(0, existingPoints - safePointsRedeemed + safePointsEarned)
    );
    const nextTier = computeLoyaltyTier(nextPoints);

    const batch = writeBatch(db);

    batch.set(doc(db, 'orders', orderId), {
      userId: currentUser.uid,
      customerName: (payload.customerName || 'Valued Guest').slice(0, 100),
      customerEmail: (currentUser.email || 'member@sanaishgifts.com').slice(0, 120),
      recipientName: (payload.recipientName || payload.customerName || 'Recipient').slice(0, 100),
      shippingAddress: payload.shippingAddress.slice(0, 300),
      shippingCountry: payload.shippingCountry.slice(0, 80),
      shippingMethod: payload.shippingMethod,
      deliveryServiceLabel: payload.deliveryServiceLabel.slice(0, 80),
      estimatedDelivery: payload.estimatedDelivery.slice(0, 60),
      shippingCost: safeShippingCost,
      giftWrap: payload.giftWrap,
      giftMessage: payload.giftMessage.slice(0, MAX_LENGTHS.giftMessage),
      paymentMethod: payload.paymentMethod,
      cardLast4: payload.cardLast4.slice(0, 4),
      paymentReference: (payload.paymentReference || '').trim().slice(0, MAX_LENGTHS.paymentReference),
      receiptNumber,
      items: payload.selectedItems.slice(0, 30).map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        variant: item.variant,
      })),
      subtotal: safeSubtotal,
      discountAmount: safeDiscountAmount,
      pointsRedeemed: safePointsRedeemed,
      pointsEarned: safePointsEarned,
      total: safeTotal,
      status: 'confirmed',
      trackingCode,
      seasonPromoUsed: payload.seasonPromoUsed.slice(0, 40),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.update(userRef, {
      loyaltyPoints: nextPoints,
      loyaltyTier: nextTier,
      updatedAt: serverTimestamp(),
    });

    const notifId = createSafeId('ntf');
    batch.set(doc(db, 'notifications', notifId), {
      userId: currentUser.uid,
      type: 'order_update',
      title: `Gift Order ${trackingCode} Confirmed`,
      message: `Receipt ${receiptNumber} issued. ${payload.deliveryServiceLabel} scheduled for ${payload.shippingCountry}. Earned +${safePointsEarned} pts.`,
      orderId,
      read: false,
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
    }

    setCartItems((prev) => prev.filter((item) => !item.selectedForCheckout));

    if (userProfile?.pushNotificationsEnabled) {
      sendBrowserNotification(
        `Sanaish gifts Order ${trackingCode} Confirmed`,
        `Receipt ${receiptNumber} ready · ${payload.deliveryServiceLabel} to ${payload.shippingCountry}.`
      );
    }

    return orderId;
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      showToast('Gift order cancelled.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleSubmitGiftRequest = async (payload: {
    giftType: GiftRequestType;
    occasion: GiftOccasion;
    recipientDetails: string;
    budgetMin: number;
    budgetMax: number;
    quantity: number;
    preferredDeliveryDate: string;
    customNotes: string;
  }) => {
    if (!currentUser) return;
    const requestId = createSafeId('req');
    try {
      await setDoc(doc(db, 'gift_requests', requestId), {
        userId: currentUser.uid,
        customerName: (userProfile?.displayName || currentUser.displayName || 'Customer').slice(
          0,
          MAX_LENGTHS.displayName
        ),
        customerEmail: (currentUser.email || 'member@sanaishgifts.com').slice(0, MAX_LENGTHS.email),
        giftType: payload.giftType,
        occasion: payload.occasion,
        recipientDetails: payload.recipientDetails.slice(0, MAX_LENGTHS.recipientDetails),
        budgetMin: payload.budgetMin,
        budgetMax: payload.budgetMax,
        quantity: payload.quantity,
        preferredDeliveryDate: payload.preferredDeliveryDate.slice(0, 32),
        customNotes: payload.customNotes.slice(0, MAX_LENGTHS.giftRequestNotes),
        status: 'pending',
        quotedPrice: 0,
        adminResponse: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Custom gift request submitted to Sanaish gifts.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `gift_requests/${requestId}`);
    }
  };

  const handleWithdrawGiftRequest = async (requestId: string) => {
    try {
      await updateDoc(doc(db, 'gift_requests', requestId), {
        status: 'declined',
        updatedAt: serverTimestamp(),
      });
      showToast('Gift request withdrawn.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `gift_requests/${requestId}`);
    }
  };

  const handleUpdateGiftRequest = async (
    request: GiftRequest,
    updates: {
      status: GiftRequestStatus;
      quotedPrice: number;
      adminResponse: string;
    }
  ) => {
    const batch = writeBatch(db);
    batch.update(doc(db, 'gift_requests', request.id), {
      status: updates.status,
      quotedPrice: Math.max(0, Number(updates.quotedPrice) || 0),
      adminResponse: updates.adminResponse.slice(0, MAX_LENGTHS.giftRequestNotes),
      updatedAt: serverTimestamp(),
    });
    const notifId = createSafeId('ntf');
    batch.set(doc(db, 'notifications', notifId), {
      userId: request.userId,
      type: 'gift_request_update',
      title: `Gift Request Update · ${request.giftType}`,
      message: `Status changed to ${updates.status}.${updates.quotedPrice > 0 ? ` Quoted ${formatPrice(updates.quotedPrice, currency)}.` : ''} ${updates.adminResponse}`.slice(0, MAX_LENGTHS.notificationMessage),
      orderId: '',
      read: false,
      createdAt: serverTimestamp(),
    });
    try {
      await batch.commit();
      showToast(`Gift request updated to ${updates.status}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `gift_requests/${request.id}`);
    }
  };

  const handleSubmitReview = async (payload: {
    productId: string;
    productName: string;
    rating: number;
    title: string;
    comment: string;
  }) => {
    if (!currentUser) return;
    const reviewId = createSafeId('rev');
    const hasOrdered = orders.some((o) =>
      o.items.some((item) => item.productId === payload.productId)
    );

    try {
      await setDoc(doc(db, 'reviews', reviewId), {
        productId: payload.productId,
        productName: payload.productName.slice(0, MAX_LENGTHS.productName),
        userId: currentUser.uid,
        authorName: (userProfile?.displayName || currentUser.displayName || 'Customer').slice(
          0,
          MAX_LENGTHS.displayName
        ),
        rating: payload.rating,
        title: payload.title.slice(0, MAX_LENGTHS.reviewTitle),
        comment: payload.comment.slice(0, MAX_LENGTHS.reviewComment),
        verifiedPurchase: hasOrdered,
        createdAt: serverTimestamp(),
      });
      showToast('Review published.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reviews/${reviewId}`);
    }
  };

  const handleSaveProfile = async (updates: {
    displayName: string;
    phone: string;
    shippingAddress: string;
    city: string;
    country: string;
    postalCode: string;
    darkMode: boolean;
    pushNotificationsEnabled: boolean;
    preferredCurrency: CurrencyCode;
  }) => {
    if (!currentUser) return;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        displayName: updates.displayName.slice(0, MAX_LENGTHS.displayName),
        phone: updates.phone.slice(0, MAX_LENGTHS.phone),
        shippingAddress: updates.shippingAddress.slice(0, MAX_LENGTHS.shippingAddress),
        city: updates.city.slice(0, MAX_LENGTHS.city),
        country: updates.country.slice(0, MAX_LENGTHS.country),
        postalCode: updates.postalCode.slice(0, MAX_LENGTHS.postalCode),
        darkMode: updates.darkMode,
        pushNotificationsEnabled: updates.pushNotificationsEnabled,
        preferredCurrency: updates.preferredCurrency,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${currentUser.uid}`);
    }
  };

  const handleRequestPushPermission = async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    const perm = await Notification.requestPermission();
    return perm === 'granted';
  };

  const handleTriggerSeasonalAlert = async () => {
    if (!currentUser) {
      await handleSignIn();
      return;
    }
    const notifId = createSafeId('ntf');
    const title = 'Seasonal Eid, Christmas & Valentine Gift Perk';
    const message =
      'Use code EID20, WINTER15, or ROSE25 at checkout for an extra 5% seasonal gifting discount plus double loyalty points.';
    try {
      await setDoc(doc(db, 'notifications', notifId), {
        userId: currentUser.uid,
        type: 'seasonal_offer',
        title,
        message,
        orderId: '',
        read: false,
        createdAt: serverTimestamp(),
      });
      sendBrowserNotification(title, message);
      showToast('Seasonal gift alert delivered.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `notifications/${notifId}`);
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `notifications/${id}`);
    }
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;
    const batch = writeBatch(db);
    for (const n of unread) {
      batch.update(doc(db, 'notifications', n.id), { read: true });
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'notifications');
    }
  };

  const handleSubmitSupportTicket = async (subject: string, message: string) => {
    if (!currentUser) return;
    const ticketId = createSafeId('tkt');
    try {
      await setDoc(doc(db, 'support_tickets', ticketId), {
        userId: currentUser.uid,
        customerName: (userProfile?.displayName || currentUser.displayName || 'Customer').slice(
          0,
          MAX_LENGTHS.displayName
        ),
        subject: subject.slice(0, MAX_LENGTHS.ticketSubject),
        message: message.slice(0, MAX_LENGTHS.ticketMessage),
        status: 'open',
        adminReply: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `support_tickets/${ticketId}`);
    }
  };

  const handleSyncCatalogToFirestore = async () => {
    try {
      const snaps = await Promise.all(
        INITIAL_PRODUCTS.map((prod) => getDoc(doc(db, 'products', prod.id)))
      );
      const batch = writeBatch(db);
      INITIAL_PRODUCTS.forEach((prod, idx) => {
        const snap = snaps[idx];
        const ref = doc(db, 'products', prod.id);
        if (snap.exists()) {
          const existingData = snap.data() as Partial<Product>;
          const existingStock =
            typeof existingData.stock === 'number' && Number.isInteger(existingData.stock)
              ? existingData.stock
              : prod.stock;
          batch.set(ref, {
            ...prod,
            stock: existingStock,
            createdAt: existingData.createdAt || serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(ref, {
            ...prod,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      });
      for (const removedId of REMOVED_PRODUCT_IDS) {
        batch.delete(doc(db, 'products', removedId));
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  };

  const handleUpdateProductStock = async (product: Product, newStock: number) => {
    const safeNum = Number.isFinite(newStock) ? newStock : product.stock;
    const safeStock = Math.min(100000, Math.max(0, Math.round(safeNum)));
    try {
      const ref = doc(db, 'products', product.id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          stock: safeStock,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ...product,
          stock: safeStock,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${product.id}`);
    }
  };

  const handleUpdateProduct = async (
    product: Product,
    updates: {
      stock?: number;
      price?: number;
      discountPercent?: number;
      seasonOffer?: SeasonOffer;
    }
  ) => {
    const rawStock =
      updates.stock !== undefined && Number.isFinite(updates.stock) ? updates.stock : product.stock;
    const rawPrice =
      updates.price !== undefined && Number.isFinite(updates.price) ? updates.price : product.price;
    const rawDiscount =
      updates.discountPercent !== undefined && Number.isFinite(updates.discountPercent)
        ? updates.discountPercent
        : product.discountPercent;

    const safeStock = Math.min(100000, Math.max(0, Math.round(rawStock)));
    const safePrice = Math.min(100000, Math.max(0.01, Number(rawPrice)));
    const safeDiscount = Math.min(80, Math.max(0, Math.round(rawDiscount)));
    const safeSeason = updates.seasonOffer ?? product.seasonOffer;

    try {
      const ref = doc(db, 'products', product.id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          stock: safeStock,
          price: safePrice,
          discountPercent: safeDiscount,
          seasonOffer: safeSeason,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ...product,
          stock: safeStock,
          price: safePrice,
          discountPercent: safeDiscount,
          seasonOffer: safeSeason,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      showToast(`Updated ${product.name}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${product.id}`);
    }
  };

  const handleAddProduct = async (payload: {
    name: string;
    category: ProductCategory;
    seasonOffer: SeasonOffer;
    discountPercent: number;
    price: number;
    stock: number;
    description: string;
    variants: string[];
    imageKey?: string;
  }): Promise<string> => {
    const id = createSafeId('prod');
    const safeImageKey = (payload.imageKey || '/assets/aistudio/IMG_6057_48312fed.jpg').slice(0, 200);
    const safeDiscount = Math.min(
      80,
      Math.max(0, Math.round(Number.isFinite(payload.discountPercent) ? payload.discountPercent : 0))
    );
    const safePrice = Math.min(
      100000,
      Math.max(0.01, Number.isFinite(payload.price) ? Number(payload.price) : 1)
    );
    const safeStock = Math.min(
      100000,
      Math.max(0, Math.round(Number.isFinite(payload.stock) ? payload.stock : 0))
    );
    try {
      await setDoc(doc(db, 'products', id), {
        id,
        name: payload.name.slice(0, MAX_LENGTHS.productName),
        category: payload.category,
        seasonOffer: payload.seasonOffer,
        discountPercent: safeDiscount,
        price: safePrice,
        stock: safeStock,
        rating: 5.0,
        reviewCount: 0,
        description: payload.description.slice(0, MAX_LENGTHS.productDescription),
        imageKey: safeImageKey,
        variants: payload.variants,
        shipsGlobally: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `products/${id}`);
      throw error;
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      showToast('Gift removed from live catalog.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
    }
  };

  const handleUpdateOrderStatus = async (order: Order, nextStatus: OrderStatus) => {
    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', order.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    const notifId = createSafeId('ntf');
    batch.set(doc(db, 'notifications', notifId), {
      userId: order.userId,
      type: 'order_update',
      title: `Order ${order.trackingCode} · ${nextStatus.replace('_', ' ')}`,
      message: `Your Sanaish gifts delivery to ${order.shippingCountry} is now ${nextStatus.replace('_', ' ')}.`.slice(
        0,
        MAX_LENGTHS.notificationMessage
      ),
      orderId: order.id,
      read: false,
      createdAt: serverTimestamp(),
    });
    try {
      await batch.commit();
      showToast(`Order ${order.trackingCode} updated to ${nextStatus.replace('_', ' ')}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const handleBatchUpdateOrderStatus = async (selectedOrders: Order[], nextStatus: OrderStatus) => {
    if (selectedOrders.length === 0) return;
    const targets = selectedOrders.filter((o) => o.status !== nextStatus);
    if (targets.length === 0) return;
    const chunkSize = 150;
    try {
      for (let i = 0; i < targets.length; i += chunkSize) {
        const slice = targets.slice(i, i + chunkSize);
        const batch = writeBatch(db);
        for (const order of slice) {
          batch.update(doc(db, 'orders', order.id), {
            status: nextStatus,
            updatedAt: serverTimestamp(),
          });
          const notifId = createSafeId('ntf');
          batch.set(doc(db, 'notifications', notifId), {
            userId: order.userId,
            type: 'order_update',
            title: `Order ${order.trackingCode} · ${nextStatus.replace('_', ' ')}`,
            message: `Your Sanaish gifts delivery to ${order.shippingCountry} is now ${nextStatus.replace('_', ' ')}.`.slice(
              0,
              MAX_LENGTHS.notificationMessage
            ),
            orderId: order.id,
            read: false,
            createdAt: serverTimestamp(),
          });
        }
        await batch.commit();
      }
      showToast(`${targets.length} gift orders updated to ${nextStatus.replace('_', ' ')}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'orders');
    }
  };

  const handleReplySupportTicket = async (ticketId: string, reply: string) => {
    if (!reply) return;
    try {
      await updateDoc(doc(db, 'support_tickets', ticketId), {
        adminReply: reply.slice(0, MAX_LENGTHS.ticketMessage),
        status: 'resolved',
        updatedAt: serverTimestamp(),
      });
      showToast('Support reply published.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `support_tickets/${ticketId}`);
    }
  };

  const handleBroadcastSeasonalOffer = async (title: string, message: string) => {
    if (!currentUser) return;
    const notifId = createSafeId('ntf');
    try {
      await setDoc(doc(db, 'notifications', notifId), {
        userId: currentUser.uid,
        type: 'seasonal_offer',
        title: title.slice(0, MAX_LENGTHS.notificationTitle),
        message: message.slice(0, MAX_LENGTHS.notificationMessage),
        orderId: '',
        read: false,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `notifications/${notifId}`);
    }
  };

  const handleSavePayoutAccount = async (payload: {
    bankName: string;
    accountHolderName: string;
    accountNumber: string;
    routingOrSwift: string;
    payoutCurrency: CurrencyCode;
    settlementSchedule: BankPayoutSchedule;
    bankTransferEnabled: boolean;
    transferInstructions: string;
  }) => {
    if (!currentUser || !isAdmin) throw new Error('Verified administrator sign-in required.');
    const safeBankName = payload.bankName.trim().slice(0, MAX_LENGTHS.bankName);
    const safeHolder = payload.accountHolderName.trim().slice(0, MAX_LENGTHS.accountHolderName);
    const safeNumber = payload.accountNumber.replace(/\s+/g, '').slice(0, MAX_LENGTHS.accountNumber);
    if (safeBankName.length < 2) throw new Error('Enter a valid bank name (minimum 2 characters).');
    if (safeHolder.length < 2) throw new Error('Enter the bank account holder name.');
    if (safeNumber.length < 6) throw new Error('Enter a valid account number / IBAN (minimum 6 characters).');

    const ref = doc(db, 'store_settings', 'payout_account');
    try {
      const snap = await getDoc(ref);
      const existingCreatedAt = snap.exists() ? snap.data()?.createdAt || serverTimestamp() : serverTimestamp();
      await setDoc(ref, {
        id: 'payout_account',
        bankName: safeBankName,
        accountHolderName: safeHolder,
        accountNumber: safeNumber,
        routingOrSwift: payload.routingOrSwift.trim().slice(0, MAX_LENGTHS.routingOrSwift),
        payoutCurrency: payload.payoutCurrency,
        settlementSchedule: payload.settlementSchedule,
        bankTransferEnabled: Boolean(payload.bankTransferEnabled),
        transferInstructions: payload.transferInstructions.trim().slice(0, MAX_LENGTHS.transferInstructions),
        updatedByEmail: (currentUser.email || ADMIN_EMAIL).slice(0, MAX_LENGTHS.email),
        createdAt: existingCreatedAt,
        updatedAt: serverTimestamp(),
      });
      showToast('Store payout bank account saved.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'store_settings/payout_account');
      throw error;
    }
  };

  const handleRecordBankPayout = async (payload: {
    amountUsd: number;
    currency: CurrencyCode;
    orderIds: string[];
    referenceNumber: string;
    notes: string;
  }) => {
    if (!currentUser || !isAdmin) throw new Error('Verified administrator sign-in required.');
    if (!payoutAccount || payoutAccount.accountNumber.length < 6) {
      throw new Error('Save your receiving bank account details before recording a payout.');
    }
    const safeAmount = Number(payload.amountUsd);
    if (!Number.isFinite(safeAmount) || safeAmount <= 0) {
      throw new Error('Enter a valid payout amount greater than zero.');
    }
    const safeOrderIds = payload.orderIds.slice(0, 50);
    if (safeOrderIds.length === 0) {
      throw new Error('At least one active gift order is required to record a bank payout.');
    }

    const payoutId = createSafeId('pay');
    const masked = `••••${payoutAccount.accountNumber.slice(-4)}`;
    const safeRef = (payload.referenceNumber.trim() || `BNK-${Date.now().toString(36).toUpperCase()}`).slice(
      0,
      MAX_LENGTHS.paymentReference
    );

    try {
      await setDoc(doc(db, 'payouts', payoutId), {
        id: payoutId,
        amountUsd: Number(safeAmount.toFixed(2)),
        currency: payload.currency,
        orderCount: safeOrderIds.length,
        orderIds: safeOrderIds,
        bankName: payoutAccount.bankName.slice(0, MAX_LENGTHS.bankName),
        accountHolderName: payoutAccount.accountHolderName.slice(0, MAX_LENGTHS.accountHolderName),
        accountNumberMasked: masked,
        referenceNumber: safeRef,
        status: 'processing',
        notes: payload.notes.trim().slice(0, MAX_LENGTHS.payoutNotes),
        createdBy: currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast(`Payout ${safeRef} initiated to ${payoutAccount.bankName} (${masked}).`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `payouts/${payoutId}`);
      throw error;
    }
  };

  const handleUpdatePayoutStatus = async (
    payout: PayoutRecord,
    nextStatus: 'processing' | 'settled',
    notes?: string
  ) => {
    if (!currentUser || !isAdmin) return;
    try {
      await updateDoc(doc(db, 'payouts', payout.id), {
        status: nextStatus,
        notes: (notes !== undefined ? notes : payout.notes).trim().slice(0, MAX_LENGTHS.payoutNotes),
        updatedAt: serverTimestamp(),
      });
      showToast(`Payout ${payout.referenceNumber} marked as ${nextStatus}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `payouts/${payout.id}`);
    }
  };

  const totalBagCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-pink-50/80 via-white to-pink-50/65 text-black dark:bg-none dark:bg-black dark:text-white">
      <StorefrontBackdropGraphics />

      <TopBar
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          if (view === 'offers' && selectedSeason === 'all') {
            setSelectedSeason('eid');
          } else if (view === 'shop' && activeView === 'offers') {
            setSelectedSeason('all');
          }
        }}
        cartCount={totalBagCount}
        onOpenBag={() => setBagOpen(true)}
        isAdmin={isAdmin}
      />

      <UtilityBar
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (q && activeView !== 'shop' && activeView !== 'offers') {
            setActiveView('shop');
          }
        }}
        currency={currency}
        onCurrencyChange={handleCurrencyChange}
        darkMode={darkMode}
        onToggleDarkMode={handleToggleDarkMode}
        unreadNotifications={unreadNotifs}
        onOpenNotifications={() => setAlertsOpen(true)}
        onNavigate={setActiveView}
        isSignedIn={Boolean(currentUser)}
        userName={userProfile?.displayName || currentUser?.displayName || undefined}
      />

      <main className="flex-1 relative z-10">
        {(activeView === 'shop' || activeView === 'offers') && (
          <StorefrontView
            products={products}
            currency={currency}
            searchQuery={searchQuery}
            selectedSeason={selectedSeason}
            onSelectSeason={setSelectedSeason}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            multiSelectMode={multiSelectMode}
            onToggleMultiSelectMode={() => {
              setMultiSelectMode((m) => !m);
              if (multiSelectMode) setSelectedProductIds([]);
            }}
            selectedProductIds={selectedProductIds}
            onToggleProductSelection={handleToggleProductSelection}
            onAddSelectedToCart={handleAddSelectedToCart}
            onAddToCart={handleAddToCart}
            onOpenProduct={setActiveProductModal}
            onOpenGiftRequests={() => setActiveView('requests')}
            showOffersSpotlight={activeView === 'offers'}
          />
        )}

        {activeView === 'requests' && (
          <GiftRequestsView
            requests={
              isAdmin
                ? giftRequests.filter((r) => r.userId === currentUser?.uid)
                : giftRequests
            }
            currency={currency}
            isSignedIn={Boolean(currentUser)}
            onSignIn={handleSignIn}
            onSubmitGiftRequest={handleSubmitGiftRequest}
            onWithdrawGiftRequest={handleWithdrawGiftRequest}
          />
        )}

        {activeView === 'orders' && (
          <OrdersTrackingView
            orders={isAdmin ? orders.filter((o) => o.userId === currentUser?.uid) : orders}
            currency={currency}
            isSignedIn={Boolean(currentUser)}
            initialReceiptOrderId={lastCompletedOrderId}
            onClearInitialReceipt={() => setLastCompletedOrderId(null)}
            onSignIn={handleSignIn}
            onCancelOrder={handleCancelOrder}
            onBrowseShop={() => setActiveView('shop')}
          />
        )}

        {activeView === 'reviews' && (
          <ReviewsPortalView
            products={products}
            reviews={reviews}
            isSignedIn={Boolean(currentUser)}
            preselectedProductId={reviewPreselectId}
            onSignIn={handleSignIn}
            onSubmitReview={handleSubmitReview}
          />
        )}

        {activeView === 'account' && (
          <AccountSettingsView
            isSignedIn={Boolean(currentUser)}
            isAdmin={isAdmin}
            userProfile={userProfile}
            darkMode={darkMode}
            currency={currency}
            tickets={isAdmin ? tickets.filter((t) => t.userId === currentUser?.uid) : tickets}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onSaveProfile={handleSaveProfile}
            onToggleDarkMode={handleToggleDarkMode}
            onCurrencyChange={handleCurrencyChange}
            onRequestPushPermission={handleRequestPushPermission}
            onSubmitSupportTicket={handleSubmitSupportTicket}
            onOpenAdmin={() => setActiveView('admin')}
          />
        )}

        {activeView === 'admin' && (
          <AdminDashboardView
            isAdmin={isAdmin}
            isSignedIn={Boolean(currentUser)}
            onSignIn={handleSignIn}
            products={products}
            orders={orders}
            reviews={reviews}
            giftRequests={giftRequests}
            tickets={tickets}
            payoutAccount={payoutAccount}
            payouts={payouts}
            currency={currency}
            onSyncCatalogToFirestore={handleSyncCatalogToFirestore}
            onUpdateProductStock={handleUpdateProductStock}
            onUpdateProduct={handleUpdateProduct}
            onAddProduct={handleAddProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onBatchUpdateOrderStatus={handleBatchUpdateOrderStatus}
            onUpdateGiftRequest={handleUpdateGiftRequest}
            onReplySupportTicket={handleReplySupportTicket}
            onBroadcastSeasonalOffer={handleBroadcastSeasonalOffer}
            onSavePayoutAccount={handleSavePayoutAccount}
            onRecordBankPayout={handleRecordBankPayout}
            onUpdatePayoutStatus={handleUpdatePayoutStatus}
          />
        )}
      </main>

      <footer className="hidden md:block relative z-10 bg-black text-neutral-300 border-t border-black py-8 px-6 text-xs no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <p className="text-neutral-300">
            © 2026 <span className="text-white font-semibold">Sanaish gifts</span> ·{' '}
            <span className="text-pink-400">Curated Global Gifting</span> &amp; Insured Delivery.
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveView('requests')}
              className="hover:text-white transition-colors"
            >
              Request a Gift
            </button>
            <button
              type="button"
              onClick={() => setActiveView('orders')}
              className="hover:text-white transition-colors"
            >
              Track Order &amp; Receipts
            </button>
            <button
              type="button"
              onClick={() => setActiveView('reviews')}
              className="hover:text-white transition-colors"
            >
              Gift Reviews
            </button>
            <button
              type="button"
              onClick={() => setActiveView('account')}
              className="hover:text-white transition-colors"
            >
              Support &amp; Loyalty
            </button>
          </div>
        </div>
      </footer>

      <MobileBottomNav
        activeView={activeView}
        onNavigate={setActiveView}
        isAdmin={isAdmin}
      />

      {activeProductModal && (
        <ProductDetailModal
          product={activeProductModal}
          currency={currency}
          reviews={reviews}
          onClose={() => setActiveProductModal(null)}
          onAddToCart={handleAddToCart}
          onWriteReview={(prodId) => {
            setActiveProductModal(null);
            setReviewPreselectId(prodId);
            setActiveView('reviews');
          }}
        />
      )}

      <CartCheckoutDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={cartItems}
        currency={currency}
        userProfile={userProfile}
        payoutAccount={payoutAccount}
        isSignedIn={Boolean(currentUser)}
        onSignIn={handleSignIn}
        onToggleSelectItem={(productId, variant) => {
          setCartItems((prev) =>
            prev.map((item) =>
              item.productId === productId && item.variant === variant
                ? { ...item, selectedForCheckout: !item.selectedForCheckout }
                : item
            )
          );
        }}
        onUpdateQty={(productId, variant, delta) => {
          setCartItems((prev) =>
            prev
              .map((item) =>
                item.productId === productId && item.variant === variant
                  ? { ...item, quantity: item.quantity + delta }
                  : item
              )
              .filter((item) => item.quantity > 0)
          );
        }}
        onRemoveItem={(productId, variant) => {
          setCartItems((prev) =>
            prev.filter((item) => !(item.productId === productId && item.variant === variant))
          );
        }}
        onPlaceOrder={handlePlaceOrder}
        onOrderSuccess={(orderId) => {
          setBagOpen(false);
          setLastCompletedOrderId(orderId);
          setActiveView('orders');
          showToast('Order confirmed — purchase receipt & live tracking ready.');
        }}
      />

      <NotificationsDrawer
        open={alertsOpen}
        onClose={() => setAlertsOpen(false)}
        notifications={notifications}
        onMarkRead={handleMarkNotificationRead}
        onMarkAllRead={handleMarkAllRead}
        onViewOrders={() => setActiveView('orders')}
        onTriggerSeasonalAlert={handleTriggerSeasonalAlert}
        isSignedIn={Boolean(currentUser)}
      />

      <OfflineIndicator />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 max-w-sm px-4 py-3 rounded-xl bg-white dark:bg-black text-black dark:text-white text-xs font-medium shadow-xl flex items-center gap-2.5 border border-black dark:border-white/30 no-print"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-pink-600 dark:text-pink-400" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="opacity-70 hover:opacity-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SanaishGiftApp />
    </ErrorBoundary>
  );
}
