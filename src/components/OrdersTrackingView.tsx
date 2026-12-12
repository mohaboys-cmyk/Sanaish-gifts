import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  Gift,
  Package,
  Plane,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import { EXPRESS_COURIER_IMAGE, formatPrice, getDeliveryServiceMeta } from '../data/catalog';
import type { CurrencyCode, Order, OrderStatus } from '../types/sanaish';
import { CourierRouteIllustration, GraphicImage } from './AtelierGraphics';
import { OrderReceiptModal } from './OrderReceiptModal';

interface OrdersTrackingViewProps {
  orders: Order[];
  currency: CurrencyCode;
  isSignedIn: boolean;
  initialReceiptOrderId?: string | null;
  onClearInitialReceipt?: () => void;
  onSignIn: () => Promise<void>;
  onCancelOrder: (orderId: string) => Promise<void>;
  onBrowseShop: () => void;
}

const TRACKING_STEPS: { id: OrderStatus; label: string; icon: typeof Package }[] = [
  { id: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { id: 'preparing', label: 'Gift Wrapping', icon: Gift },
  { id: 'shipped', label: 'Shipped', icon: Plane },
  { id: 'in_transit', label: 'Out for Delivery', icon: Truck },
  { id: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

function getStepIndex(status: OrderStatus): number {
  const idx = TRACKING_STEPS.findIndex((s) => s.id === status);
  return idx === -1 ? 0 : idx;
}

export function OrdersTrackingView({
  orders,
  currency,
  isSignedIn,
  initialReceiptOrderId,
  onClearInitialReceipt,
  onSignIn,
  onCancelOrder,
  onBrowseShop,
}: OrdersTrackingViewProps) {
  const [trackingQuery, setTrackingQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'delivered' | 'cancelled'>('all');
  const [manualReceiptOrder, setManualReceiptOrder] = useState<Order | null>(null);

  const autoReceiptOrder = initialReceiptOrderId
    ? orders.find((o) => o.id === initialReceiptOrderId) || null
    : null;
  const activeReceiptOrder = manualReceiptOrder || autoReceiptOrder;

  const filteredOrders = orders.filter((order) => {
    const q = trackingQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      order.trackingCode.toLowerCase().includes(q) ||
      (order.receiptNumber || '').toLowerCase().includes(q) ||
      (order.recipientName || order.customerName).toLowerCase().includes(q) ||
      order.shippingCountry.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'active'
          ? !['delivered', 'cancelled'].includes(order.status)
          : order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 pb-24 md:pb-12">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden">
        <div className="md:col-span-7 p-6 space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-pink-600 dark:text-pink-400">
              Live Milestones &amp; Official Receipts
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-black dark:text-white mt-1">
              Order Tracking, Delivery Service &amp; Receipts
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1.5">
              Track live gift delivery milestones by tracking code, review courier details, and print or download official Sanaish gifts purchase receipts.
            </p>
          </div>
          <CourierRouteIllustration className="w-full max-w-md" />
        </div>
        <div className="md:col-span-5 aspect-[4/3] w-full h-full bg-neutral-100 dark:bg-neutral-900">
          <GraphicImage
            src={EXPRESS_COURIER_IMAGE}
            alt="Sanaish gifts wrapped courier boxes ready for dispatch"
            fallbackLabel="Insured Gift Delivery"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </div>

      {isSignedIn && orders.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={trackingQuery}
              onChange={(e) => setTrackingQuery(e.target.value)}
              placeholder="Track by code (SNH-...), receipt #, or recipient..."
              aria-label="Filter orders by tracking code"
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'all', label: `All (${orders.length})` },
                { id: 'active', label: 'In Progress' },
                { id: 'delivered', label: 'Delivered' },
                { id: 'cancelled', label: 'Cancelled' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors ${
                  statusFilter === tab.id
                    ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                    : 'bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {!isSignedIn ? (
        <div className="p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-center space-y-4">
          <Clock className="w-8 h-8 mx-auto text-neutral-500" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-black dark:text-white">
              Sign in to track gift deliveries &amp; receipts
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
              Your order tracking numbers, courier ETA updates, and itemized purchase receipts are securely linked to your customer account.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onSignIn()}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-sm font-medium"
          >
            Sign in with Google
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="p-10 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-center space-y-4">
          <Package className="w-8 h-8 mx-auto text-neutral-400" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-black dark:text-white">
              No gift orders placed yet
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Browse our curated gift collections or submit a custom gift request to get started.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseShop}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-sm font-medium"
          >
            Browse Gift Catalog
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-center space-y-2">
          <p className="text-sm font-medium text-black dark:text-white">
            No orders matched your tracking search.
          </p>
          <button
            type="button"
            onClick={() => {
              setTrackingQuery('');
              setStatusFilter('all');
            }}
            className="text-xs font-medium underline underline-offset-4 text-black dark:text-white"
          >
            Show all orders
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const currentIdx = getStepIndex(order.status);
            const isCancelled = order.status === 'cancelled';
            const serviceMeta = getDeliveryServiceMeta(order.shippingMethod);
            const serviceLabel = order.deliveryServiceLabel || serviceMeta.label;
            const etaLabel = order.estimatedDelivery || serviceMeta.eta;
            const receiptNo = order.receiptNumber || `RCP-${order.trackingCode}`;

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 sm:p-6 space-y-5"
              >
                {/* Order Summary Row */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                      <span className="font-mono-tabular font-semibold text-black dark:text-white">
                        {order.trackingCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">Receipt: {receiptNo}</span>
                      <span aria-hidden="true">·</span>
                      <span>{order.shippingCountry}</span>
                      <span aria-hidden="true">·</span>
                      <span className="uppercase">
                        {order.paymentMethod === 'bank_transfer' ? 'Bank Transfer' : order.paymentMethod}
                        {order.cardLast4 ? ` •••• ${order.cardLast4}` : ''}
                        {order.paymentReference ? ` · Ref: ${order.paymentReference}` : ''}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-300">
                      Recipient: <span className="font-medium text-black dark:text-white">{order.recipientName || order.customerName}</span> — {order.shippingAddress}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Delivery Service: {serviceLabel} ({etaLabel})
                    </p>
                  </div>

                  <div className="text-right space-y-0.5">
                    <p className="font-mono-tabular text-lg font-semibold text-black dark:text-white">
                      {formatPrice(order.total, currency)}
                    </p>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 tabular-nums">
                      +{order.pointsEarned} loyalty pts earned
                    </p>
                  </div>
                </div>

                {/* Real-time Tracking Timeline */}
                {isCancelled ? (
                  <div className="flex items-center gap-2.5 text-sm font-medium text-red-500 py-2">
                    <XCircle className="w-5 h-5" />
                    <span>Order Cancelled</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-medium text-black dark:text-white">
                      <span>
                        Tracking Status:{' '}
                        <span className="uppercase tracking-wide font-semibold text-pink-600 dark:text-pink-400">
                          {order.status.replace('_', ' ')}
                        </span>
                      </span>
                      <span className="text-neutral-500 dark:text-neutral-400">
                        {serviceLabel}
                      </span>
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                      {TRACKING_STEPS.map((st, idx) => {
                        const completed = idx <= currentIdx;
                        const Icon = st.icon;
                        return (
                          <div key={st.id} className="space-y-1.5">
                            <div
                              className={`h-1.5 rounded-full transition-colors ${
                                completed
                                  ? 'bg-pink-600 dark:bg-pink-400'
                                  : 'bg-neutral-200 dark:bg-neutral-800'
                              }`}
                            />
                            <div
                              className={`flex items-center gap-1 text-[11px] font-medium ${
                                completed
                                  ? 'text-black dark:text-white'
                                  : 'text-neutral-400 dark:text-neutral-600'
                              }`}
                            >
                              <Icon
                                className={`w-3.5 h-3.5 shrink-0 hidden sm:inline ${
                                  completed ? 'text-pink-600 dark:text-pink-400' : ''
                                }`}
                              />
                              <span className="truncate">{st.label}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Gift Packaging & Note */}
                {(order.giftWrap || order.giftMessage) && (
                  <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-700 dark:text-neutral-300 space-y-0.5">
                    <p className="font-medium text-black dark:text-white">
                      {order.giftWrap ? 'Signature Gift Wrap & Ribbon Included' : 'Gift Order'}
                    </p>
                    {order.giftMessage && <p className="italic">“{order.giftMessage}”</p>}
                  </div>
                )}

                {/* Items List */}
                <div className="space-y-2 pt-1">
                  {order.items.map((item, i) => (
                    <div
                      key={`${item.productId}-${i}`}
                      className="flex items-center justify-between text-xs text-neutral-700 dark:text-neutral-300"
                    >
                      <span>
                        {item.name} ({item.variant}) × {item.quantity}
                      </span>
                      <span className="font-mono-tabular text-black dark:text-white">
                        {formatPrice(item.price * item.quantity, currency)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Actions: View Receipt & Cancel */}
                <div className="pt-2 border-t border-neutral-100 dark:border-neutral-900 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setManualReceiptOrder(order)}
                    className="min-h-[40px] px-4 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium inline-flex items-center gap-1.5 hover:bg-pink-600 hover:text-white dark:hover:bg-pink-500 dark:hover:text-white transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Purchase Receipt</span>
                  </button>

                  {order.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => void onCancelOrder(order.id)}
                      className="min-h-[40px] px-3.5 rounded-xl border border-red-500/50 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white transition-colors"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activeReceiptOrder && (
        <OrderReceiptModal
          order={activeReceiptOrder}
          currency={currency}
          onClose={() => {
            setManualReceiptOrder(null);
            onClearInitialReceipt?.();
          }}
        />
      )}
    </div>
  );
}
