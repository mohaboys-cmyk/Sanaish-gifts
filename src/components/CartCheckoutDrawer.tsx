import { useState } from 'react';
import {
  Check,
  Copy,
  CreditCard,
  Gift,
  Globe,
  Landmark,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  calculateShippingCost,
  formatPrice,
  getDeliveryServiceMeta,
  getDiscountedPrice,
  GLOBAL_COUNTRIES,
  SHIPPING_METHODS,
} from '../data/catalog';
import type {
  CartItem,
  CurrencyCode,
  PaymentMethod,
  ShippingMethod,
  StorePayoutAccount,
  UserProfile,
} from '../types/sanaish';
import { WaxSealEmblem } from './AtelierGraphics';
import { ProductArtwork } from './ProductArtwork';

interface CartCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  currency: CurrencyCode;
  userProfile: UserProfile | null;
  payoutAccount: StorePayoutAccount | null;
  isSignedIn: boolean;
  onSignIn: () => Promise<void>;
  onToggleSelectItem: (productId: string, variant: string) => void;
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onPlaceOrder: (payload: {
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
  }) => Promise<string>;
  onOrderSuccess: (orderId: string) => void;
}

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; sublabel: string }[] = [
  { id: 'mastercard', label: 'Mastercard', sublabel: 'Global Credit' },
  { id: 'visa', label: 'Visa', sublabel: 'Global Credit' },
  { id: 'debit', label: 'Debit Card', sublabel: 'Instant Card' },
  { id: 'bank_transfer', label: 'Direct Bank Transfer', sublabel: 'Pay into store bank' },
  { id: 'wallet', label: 'Digital Wallet', sublabel: 'Apple / Google Pay' },
  { id: 'cod', label: 'Cash on Delivery', sublabel: 'Pay on arrival' },
];

export function CartCheckoutDrawer({
  open,
  onClose,
  items,
  currency,
  userProfile,
  payoutAccount,
  isSignedIn,
  onSignIn,
  onToggleSelectItem,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onOrderSuccess,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout'>('bag');
  const [customerName, setCustomerName] = useState(userProfile?.displayName || '');
  const [recipientName, setRecipientName] = useState('');
  const [shippingAddress, setShippingAddress] = useState(
    userProfile?.shippingAddress
      ? `${userProfile.shippingAddress}, ${userProfile.city || ''}`.trim()
      : ''
  );
  const [shippingCountry, setShippingCountry] = useState(
    userProfile?.country || GLOBAL_COUNTRIES[0].name
  );
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('standard_global');
  const [giftWrap, setGiftWrap] = useState(true);
  const [giftMessage, setGiftMessage] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mastercard');
  const [cardholderName, setCardholderName] = useState(userProfile?.displayName || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [redeemPoints, setRedeemPoints] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const selectedItems = items.filter((item) => item.selectedForCheckout);

  const rawSubtotal = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemDiscountSavings = selectedItems.reduce((sum, item) => {
    const discounted = getDiscountedPrice(item.price, item.discountPercent);
    return sum + (item.price - discounted) * item.quantity;
  }, 0);

  const afterItemDiscount = rawSubtotal - itemDiscountSavings;

  const extraPromoRate =
    appliedPromo === 'EID20' || appliedPromo === 'WINTER15' || appliedPromo === 'ROSE25'
      ? 0.05
      : 0;
  const promoSavings = Number((afterItemDiscount * extraPromoRate).toFixed(2));

  const availablePoints = userProfile?.loyaltyPoints || 0;
  const maxRedeemableDollars = Math.min(
    Math.floor(availablePoints / 100),
    Math.floor((afterItemDiscount - promoSavings) * 0.5)
  );
  const pointsRedeemed = redeemPoints && maxRedeemableDollars > 0 ? maxRedeemableDollars * 100 : 0;
  const pointsDiscount = pointsRedeemed / 100;

  const totalDiscount = Number((itemDiscountSavings + promoSavings + pointsDiscount).toFixed(2));
  const netMerchandise = Math.max(0, Number((rawSubtotal - totalDiscount).toFixed(2)));
  const shippingCost =
    selectedItems.length > 0
      ? calculateShippingCost(shippingCountry, shippingMethod, netMerchandise)
      : 0;
  const finalTotal = Number((netMerchandise + shippingCost).toFixed(2));
  const pointsEarned = Math.round(netMerchandise * 10);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (['EID20', 'WINTER15', 'ROSE25'].includes(code)) {
      setAppliedPromo(code);
      setErrorMsg('');
    } else {
      setErrorMsg('Use EID20, WINTER15, or ROSE25 for an extra 5% seasonal gifting bonus.');
    }
  };

  const requiresCardFields =
    paymentMethod === 'mastercard' || paymentMethod === 'visa' || paymentMethod === 'debit';
  const bankTransferReady = Boolean(
    payoutAccount?.bankTransferEnabled && payoutAccount.accountNumber
  );

  const handleCopyAccountNumber = async () => {
    if (!payoutAccount?.accountNumber) return;
    try {
      await navigator.clipboard.writeText(payoutAccount.accountNumber);
      setCopiedAccount(true);
      window.setTimeout(() => setCopiedAccount(false), 2200);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const formatCardNumber = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isSignedIn) {
      await onSignIn();
      return;
    }
    if (selectedItems.length === 0) {
      setErrorMsg('Select at least one gift in your bag to check out.');
      return;
    }

    const nameToUse = (customerName || userProfile?.displayName || '').trim();
    const recipientToUse = (recipientName || nameToUse).trim();
    const addrToUse = (shippingAddress || userProfile?.shippingAddress || '').trim();
    if (nameToUse.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (addrToUse.length < 5) {
      setErrorMsg('Please enter a complete delivery address.');
      return;
    }

    let last4 = '';
    let safePaymentRef = '';
    if (requiresCardFields) {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12) {
        setErrorMsg('Please enter a valid 12–16 digit card number.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        setErrorMsg('Enter card expiry as MM/YY.');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setErrorMsg('Enter a 3 or 4 digit security code.');
        return;
      }
      last4 = digits.slice(-4);
    } else if (paymentMethod === 'bank_transfer') {
      if (!bankTransferReady || !payoutAccount) {
        setErrorMsg(
          'Direct bank transfer is not currently configured by the store administrator. Please select Card, Digital Wallet, or Cash on Delivery.'
        );
        return;
      }
      const trimmedRef = paymentReference.trim().slice(0, 64);
      if (trimmedRef.length < 3) {
        setErrorMsg(
          'Please enter the sender name or bank transfer reference for verification.'
        );
        return;
      }
      safePaymentRef = trimmedRef;
      last4 = payoutAccount.accountNumber.slice(-4);
    }

    const serviceMeta = getDeliveryServiceMeta(shippingMethod);

    setSubmitting(true);
    try {
      const orderId = await onPlaceOrder({
        selectedItems,
        customerName: nameToUse,
        recipientName: recipientToUse,
        shippingAddress: addrToUse,
        shippingCountry,
        shippingMethod,
        deliveryServiceLabel: serviceMeta.label,
        estimatedDelivery: serviceMeta.eta,
        shippingCost,
        giftWrap,
        giftMessage: giftMessage.trim().slice(0, 300),
        paymentMethod,
        cardLast4: last4,
        paymentReference: safePaymentRef,
        subtotal: Number(rawSubtotal.toFixed(2)),
        discountAmount: totalDiscount,
        pointsRedeemed,
        pointsEarned,
        total: finalTotal,
        seasonPromoUsed: appliedPromo || '',
      });
      setStep('bag');
      setCardNumber('');
      setCardCvv('');
      setCardExpiry('');
      setPaymentReference('');
      setGiftMessage('');
      onOrderSuccess(orderId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to complete checkout. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
    >
      <div className="w-full max-w-lg h-full bg-white dark:bg-black border-l border-neutral-200 dark:border-pink-500/25 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h2
              id="bag-drawer-title"
              className="font-display text-lg font-semibold text-black dark:text-white"
            >
              {step === 'bag' ? 'Gift Bag' : 'Delivery Service & Checkout'}
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
              {selectedItems.length} of {items.length} gifts selected · Official receipt included
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-black dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-medium text-black dark:text-white">
                Your gift bag is empty.
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Add gifts individually or use Select Multiple Gifts in the catalog.
              </p>
            </div>
          ) : step === 'bag' ? (
            <>
              <div className="space-y-3">
                {items.map((item) => {
                  const unitFinal = getDiscountedPrice(item.price, item.discountPercent);
                  return (
                    <div
                      key={`${item.productId}-${item.variant}`}
                      className={`p-3.5 rounded-2xl border flex gap-3.5 transition-colors ${
                        item.selectedForCheckout
                          ? 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950'
                          : 'border-neutral-200 dark:border-neutral-800 opacity-60'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleSelectItem(item.productId, item.variant)}
                        aria-label={
                          item.selectedForCheckout
                            ? `Exclude ${item.name} from checkout`
                            : `Include ${item.name} in checkout`
                        }
                        className={`self-center min-w-[28px] min-h-[28px] w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${
                          item.selectedForCheckout
                            ? 'bg-black dark:bg-white border-black dark:border-white text-white dark:text-black'
                            : 'border-neutral-400 dark:border-neutral-600'
                        }`}
                      >
                        {item.selectedForCheckout && <Check className="w-4 h-4" />}
                      </button>

                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 shrink-0">
                        <ProductArtwork imageKey={item.imageKey} alt={item.name} mode="thumb" />
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-medium text-black dark:text-white truncate">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.productId, item.variant)}
                            aria-label={`Remove ${item.name}`}
                            className="text-neutral-400 hover:text-red-500 p-1 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          {item.variant}
                          {item.discountPercent > 0 ? ` · ${item.discountPercent}% off` : ''}
                        </p>

                        <div className="flex items-center justify-between pt-1">
                          <div className="inline-flex items-center border border-neutral-300 dark:border-neutral-700 rounded-lg bg-white dark:bg-black">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.productId, item.variant, -1)}
                              aria-label="Decrease quantity"
                              className="w-8 h-8 flex items-center justify-center text-black dark:text-white"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-medium tabular-nums text-black dark:text-white">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.productId, item.variant, 1)}
                              aria-label="Increase quantity"
                              className="w-8 h-8 flex items-center justify-center text-black dark:text-white"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="font-mono-tabular text-sm font-semibold text-black dark:text-white">
                            {formatPrice(unitFinal * item.quantity, currency)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 space-y-2.5">
                <label
                  htmlFor="promo-code-input"
                  className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block"
                >
                  Seasonal Gift Code (EID20, WINTER15, ROSE25)
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-code-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter code for +5% bonus"
                    className="flex-1 h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-black dark:text-white uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-4 h-10 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium whitespace-nowrap hover:bg-pink-600 dark:hover:bg-pink-500 dark:hover:text-white transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {appliedPromo && (
                  <p className="text-xs font-medium text-pink-600 dark:text-pink-400">
                    Code {appliedPromo} active · Extra 5% seasonal discount applied.
                  </p>
                )}
              </div>

              {isSignedIn && availablePoints >= 100 && (
                <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-black dark:text-white">
                      Redeem Loyalty Points ({availablePoints.toLocaleString()} pts available)
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Save up to {formatPrice(maxRedeemableDollars, currency)} on this gift order
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRedeemPoints((r) => !r)}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium border transition-colors ${
                      redeemPoints
                        ? 'bg-pink-600 text-white border-pink-500'
                        : 'border-neutral-300 dark:border-neutral-700 text-black dark:text-white hover:border-pink-500'
                    }`}
                  >
                    {redeemPoints ? 'Applied' : 'Redeem'}
                  </button>
                </div>
              )}
            </>
          ) : (
            <form id="checkout-form" onSubmit={handleConfirmOrder} className="space-y-5">
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="text-xs font-medium text-pink-600 dark:text-pink-400 underline underline-offset-4"
              >
                Edit gifts in bag ({selectedItems.length})
              </button>

              {!isSignedIn && (
                <div className="p-4 rounded-2xl border border-black dark:border-white bg-neutral-50 dark:bg-neutral-950 space-y-2.5">
                  <p className="text-xs font-medium text-black dark:text-white">
                    Sign in to place your gift order, generate your official receipt, and enable live tracking.
                  </p>
                  <button
                    type="button"
                    onClick={() => void onSignIn()}
                    className="min-h-[44px] w-full rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium hover:bg-pink-600 hover:text-white transition-colors"
                  >
                    Continue with Google Account
                  </button>
                </div>
              )}

              {/* Gift Presentation Options */}
              <div className="space-y-3 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950">
                <h3 className="text-sm font-semibold text-black dark:text-white flex items-center gap-2">
                  <Gift className="w-4 h-4 text-pink-600 dark:text-pink-400" />
                  <span>Gift Packaging &amp; Recipient Note</span>
                </h3>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <WaxSealEmblem className="w-8 h-8 shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-black dark:text-white">
                        Signature Monochrome Gift Box &amp; Ribbon
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                        Complimentary archival wrapping with wax-sealed gift card
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGiftWrap((w) => !w)}
                    className={`min-h-[36px] px-3 rounded-xl text-xs font-medium border transition-colors ${
                      giftWrap
                        ? 'bg-pink-600 text-white border-pink-600'
                        : 'border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    {giftWrap ? 'Included' : 'Standard'}
                  </button>
                </div>

                <input
                  type="text"
                  maxLength={100}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Recipient Full Name (if sending as a gift)"
                  className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black text-xs text-black dark:text-white"
                />
                <textarea
                  rows={2}
                  maxLength={300}
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  placeholder="Optional handwritten gift card message..."
                  className="w-full p-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black text-xs text-black dark:text-white resize-none"
                />
              </div>

              {/* Delivery Service & Destination */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-black dark:text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-pink-500" />
                  <span>Delivery Service &amp; Destination</span>
                </h3>

                <div className="space-y-2.5">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your Full Name (for official receipt)"
                    className="w-full h-11 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-black dark:text-white"
                  />
                  <input
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Delivery Street Address, Apartment, City, Postal Code"
                    className="w-full h-11 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-black dark:text-white"
                  />
                  <select
                    value={shippingCountry}
                    onChange={(e) => setShippingCountry(e.target.value)}
                    aria-label="Destination Country"
                    className="w-full h-11 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-black dark:text-white"
                  >
                    {GLOBAL_COUNTRIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name} ({c.zone})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 pt-1">
                  {SHIPPING_METHODS.map((m) => {
                    const rate = calculateShippingCost(shippingCountry, m.id, netMerchandise);
                    const active = shippingMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setShippingMethod(m.id)}
                        className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                          active
                            ? 'border-black dark:border-white bg-neutral-100 dark:bg-neutral-900'
                            : 'border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-black dark:text-white">
                            {m.label}
                          </p>
                          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                            {m.eta} · {m.carrierNote} · Free over {formatPrice(m.freeThresholdUsd, currency)}
                          </p>
                        </div>
                        <span className="font-mono-tabular text-xs font-semibold text-black dark:text-white">
                          {rate === 0 ? 'Free' : formatPrice(rate, currency)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Gateway */}
              <div className="space-y-3 pt-1">
                <h3 className="text-sm font-semibold text-black dark:text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-black dark:text-white" />
                  <span>Means of Payment</span>
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PAYMENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`min-h-[54px] p-2.5 rounded-xl border text-left transition-colors ${
                        paymentMethod === opt.id
                          ? 'border-black dark:border-white bg-neutral-100 dark:bg-neutral-900'
                          : 'border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white'
                      }`}
                    >
                      <p className="text-xs font-semibold text-black dark:text-white">
                        {opt.label}
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                        {opt.sublabel}
                      </p>
                    </button>
                  ))}
                </div>

                {requiresCardFields && (
                  <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                      <span className="inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        Tokenized gateway · Full card number is never stored
                      </span>
                      <span className="uppercase font-medium">{paymentMethod}</span>
                    </div>
                    <input
                      type="text"
                      required
                      value={cardholderName}
                      onChange={(e) => setCardholderName(e.target.value)}
                      placeholder="Cardholder Name"
                      className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black text-xs text-black dark:text-white"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="Card Number (e.g. 5412 7512 3412 4242)"
                      className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black text-xs font-mono-tabular text-black dark:text-white"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black text-xs font-mono-tabular text-black dark:text-white"
                      />
                      <input
                        type="password"
                        inputMode="numeric"
                        required
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                        placeholder="CVV"
                        className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black text-xs font-mono-tabular text-black dark:text-white"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'bank_transfer' && (
                  <div className="p-4 rounded-2xl border border-pink-300 dark:border-pink-800/70 bg-pink-50/70 dark:bg-neutral-900 space-y-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-black dark:text-white">
                        <Landmark className="w-4 h-4 text-pink-600 dark:text-pink-400" />
                        <span>Direct Store Bank Account Transfer</span>
                      </span>
                      <span className="font-mono-tabular font-semibold text-pink-600 dark:text-pink-400">
                        {formatPrice(finalTotal, currency)}
                      </span>
                    </div>

                    {bankTransferReady && payoutAccount ? (
                      <>
                        <div className="p-3 rounded-xl bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-neutral-500">Bank Name</span>
                            <span className="font-semibold text-black dark:text-white">
                              {payoutAccount.bankName}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-neutral-500">Account Name</span>
                            <span className="font-semibold text-black dark:text-white">
                              {payoutAccount.accountHolderName}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-neutral-500">Account Number</span>
                            <div className="inline-flex items-center gap-1.5">
                              <span className="font-mono-tabular font-bold text-black dark:text-white">
                                {payoutAccount.accountNumber}
                              </span>
                              <button
                                type="button"
                                onClick={() => void handleCopyAccountNumber()}
                                className="px-2 py-0.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-[11px] font-medium inline-flex items-center gap-1 hover:border-pink-500"
                              >
                                {copiedAccount ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-600" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                          {payoutAccount.routingOrSwift && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-neutral-500">Sort / Routing / SWIFT</span>
                              <span className="font-mono-tabular text-black dark:text-white">
                                {payoutAccount.routingOrSwift}
                              </span>
                            </div>
                          )}
                        </div>

                        {payoutAccount.transferInstructions && (
                          <p className="text-[11px] text-neutral-700 dark:text-neutral-300 leading-relaxed">
                            {payoutAccount.transferInstructions}
                          </p>
                        )}

                        <div className="space-y-1">
                          <label
                            htmlFor="bank-transfer-ref"
                            className="text-[11px] font-medium text-neutral-700 dark:text-neutral-300 block"
                          >
                            Sender Name / Transfer Reference (required)
                          </label>
                          <input
                            id="bank-transfer-ref"
                            type="text"
                            required
                            maxLength={64}
                            value={paymentReference}
                            onChange={(e) => setPaymentReference(e.target.value)}
                            placeholder="e.g. Sender Name or Bank Session ID"
                            className="w-full h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black text-xs text-black dark:text-white"
                          />
                        </div>
                      </>
                    ) : (
                      <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                        {isSignedIn
                          ? 'Direct bank transfer details have not been published by the store owner yet. Please select Mastercard, Visa, Debit Card, Digital Wallet, or Cash on Delivery.'
                          : 'Sign in with Google to view the store bank account details for direct bank transfer, or choose another payment method.'}
                      </p>
                    )}
                  </div>
                )}

                {paymentMethod === 'wallet' && (
                  <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 flex items-center gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                    <Smartphone className="w-4 h-4 shrink-0" />
                    <span>Express encrypted biometric wallet authorization ready on confirmation.</span>
                  </div>
                )}

                {paymentMethod === 'cod' && (
                  <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 flex items-center gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                    <Truck className="w-4 h-4 shrink-0" />
                    <span>
                      Pay {formatPrice(finalTotal, currency)} upon courier gift handover. Free standard delivery over {formatPrice(250, currency)}.
                    </span>
                  </div>
                )}
              </div>
            </form>
          )}

          {errorMsg && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-500 rounded-xl p-3">
              {errorMsg}
            </p>
          )}
        </div>

        {/* Footer Totals & CTA */}
        {items.length > 0 && (
          <div className="border-t border-neutral-200 dark:border-neutral-800 p-5 space-y-3 bg-neutral-50 dark:bg-neutral-950">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-neutral-600 dark:text-neutral-300">
                <span>Selected Subtotal</span>
                <span className="font-mono-tabular">{formatPrice(rawSubtotal, currency)}</span>
              </div>
              {totalDiscount > 0 && (
                <div className="flex justify-between text-pink-600 dark:text-pink-400 font-medium">
                  <span>Seasonal &amp; Loyalty Savings</span>
                  <span className="font-mono-tabular">-{formatPrice(totalDiscount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600 dark:text-neutral-300">
                <span>Delivery Service ({shippingCountry})</span>
                <span className="font-mono-tabular">
                  {shippingCost === 0 ? 'Complimentary' : formatPrice(shippingCost, currency)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-black dark:text-white pt-1 border-t border-neutral-200 dark:border-neutral-800">
                <span>Total</span>
                <span className="font-mono-tabular">{formatPrice(finalTotal, currency)}</span>
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 flex items-center gap-1 tabular-nums">
                <ShieldCheck className="w-3.5 h-3.5 text-pink-500" />
                Earn +{pointsEarned} loyalty points · Instant purchase receipt
              </p>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={() => {
                  setErrorMsg('');
                  setCustomerName(userProfile?.displayName || '');
                  if (userProfile?.shippingAddress) {
                    setShippingAddress(
                      `${userProfile.shippingAddress}${userProfile.city ? `, ${userProfile.city}` : ''}`
                    );
                  }
                  if (userProfile?.country) setShippingCountry(userProfile.country);
                  setStep('checkout');
                }}
                className="w-full min-h-[48px] rounded-xl bg-black dark:bg-white text-white dark:text-black text-sm font-medium hover:bg-pink-600 hover:text-white dark:hover:bg-pink-500 dark:hover:text-white disabled:opacity-40 transition-colors"
              >
                Proceed to Delivery &amp; Checkout ({selectedItems.length} selected)
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting || selectedItems.length === 0}
                className="w-full min-h-[48px] rounded-xl bg-black dark:bg-white text-white dark:text-black text-sm font-medium hover:bg-pink-600 hover:text-white dark:hover:bg-pink-500 dark:hover:text-white disabled:opacity-40 transition-colors"
              >
                {submitting
                  ? 'Confirming Gift Order...'
                  : !isSignedIn
                    ? 'Sign In & Complete Gift Order'
                    : `Pay ${formatPrice(finalTotal, currency)} & Generate Receipt`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
