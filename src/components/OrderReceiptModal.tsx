import { useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { BRAND_LOGO_PATH, formatPrice, getDeliveryServiceMeta } from '../data/catalog';
import type { CurrencyCode, Order } from '../types/sanaish';
import { WaxSealEmblem } from './AtelierGraphics';

interface OrderReceiptModalProps {
  order: Order;
  currency: CurrencyCode;
  onClose: () => void;
}

function formatReceiptDate(ts: unknown): string {
  if (!ts) return new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  if (typeof ts === 'object' && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }
  if (typeof ts === 'string') {
    const parsed = new Date(ts);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    }
  }
  return new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

export function OrderReceiptModal({ order, currency, onClose }: OrderReceiptModalProps) {
  const [logoError, setLogoError] = useState(false);

  const receiptNo = order.receiptNumber || `RCP-${order.trackingCode}`;
  const serviceMeta = getDeliveryServiceMeta(order.shippingMethod);
  const serviceLabel = order.deliveryServiceLabel || serviceMeta.label;
  const etaLabel = order.estimatedDelivery || serviceMeta.eta;
  const recipient = order.recipientName || order.customerName;
  const issuedDate = formatReceiptDate(order.createdAt);

  const handleDownloadTextReceipt = () => {
    const lines = [
      '==================================================',
      '                 SANAISH GIFTS                    ',
      '            OFFICIAL PURCHASE RECEIPT             ',
      '==================================================',
      `Receipt Number   : ${receiptNo}`,
      `Tracking Code    : ${order.trackingCode}`,
      `Date Issued      : ${issuedDate}`,
      `Order Status     : ${order.status.toUpperCase()}`,
      '--------------------------------------------------',
      `Purchased By     : ${order.customerName} (${order.customerEmail})`,
      `Gift Recipient   : ${recipient}`,
      `Delivery Address : ${order.shippingAddress}, ${order.shippingCountry}`,
      `Delivery Service : ${serviceLabel} (${etaLabel})`,
      `Gift Wrapping    : ${order.giftWrap ? 'Signature Monochrome Gift Wrap' : 'Standard Protective Box'}`,
      ...(order.giftMessage ? [`Gift Card Note   : "${order.giftMessage}"`] : []),
      '--------------------------------------------------',
      'ITEMS PURCHASED:',
      ...order.items.map(
        (item) =>
          `  - ${item.name} (${item.variant}) x${item.quantity} : ${formatPrice(
            item.price * item.quantity,
            currency
          )}`
      ),
      '--------------------------------------------------',
      `Subtotal         : ${formatPrice(order.subtotal, currency)}`,
      `Savings/Discounts: -${formatPrice(order.discountAmount, currency)}`,
      `Delivery Fee     : ${order.shippingCost === 0 ? 'Complimentary' : formatPrice(order.shippingCost, currency)}`,
      `TOTAL PAID       : ${formatPrice(order.total, currency)}`,
      `Payment Method   : ${order.paymentMethod === 'bank_transfer' ? 'DIRECT BANK TRANSFER' : order.paymentMethod.toUpperCase()}${order.cardLast4 ? ` (ending ${order.cardLast4})` : ''}`,
      ...(order.paymentReference ? [`Transfer Ref     : ${order.paymentReference}`] : []),
      `Loyalty Earned   : +${order.pointsEarned} pts`,
      '==================================================',
      'Thank you for gifting with Sanaish gifts.',
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${receiptNo}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 shadow-2xl">
        {/* Top Action Bar (hidden when printing) */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black text-black dark:text-white no-print">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
            Purchase Receipt
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTextReceipt}
              className="min-h-[38px] px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-black dark:text-white inline-flex items-center gap-1.5 hover:border-black dark:hover:border-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[38px] px-3 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium inline-flex items-center gap-1.5 hover:bg-pink-600 hover:text-white transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt"
              className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Official Printable Receipt Document */}
        <div className="printable-receipt p-6 sm:p-8 space-y-6 bg-white text-black">
          <div className="flex items-start justify-between gap-4 border-b-2 border-black pb-5">
            <div className="flex flex-col items-start">
              {!logoError ? (
                <img
                  src={BRAND_LOGO_PATH}
                  alt="Sanaish gifts logo"
                  onError={() => setLogoError(true)}
                  className="h-9 w-auto object-contain mb-1"
                />
              ) : (
                <span className="font-display text-lg font-bold tracking-widest">SG</span>
              )}
              <h2 id="receipt-modal-title" className="font-display text-xl font-bold text-black">
                Sanaish gifts
              </h2>
              <p className="text-[11px] uppercase tracking-widest text-pink-600 font-semibold">
                Official Purchase Receipt
              </p>
            </div>

            <div className="flex items-start gap-3">
              <div className="text-right space-y-0.5 text-xs">
                <p className="font-mono-tabular font-bold text-black">{receiptNo}</p>
                <p className="text-neutral-600">{issuedDate}</p>
                <p className="font-mono-tabular text-neutral-800">Track: {order.trackingCode}</p>
              </div>
              <WaxSealEmblem className="w-11 h-11 shrink-0" />
            </div>
          </div>

          {/* Buyer, Recipient & Delivery Service */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-b border-neutral-200 pb-5">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                Billed &amp; Purchased By
              </p>
              <p className="font-semibold text-black">{order.customerName}</p>
              <p className="text-neutral-700">{order.customerEmail}</p>
              <p className="text-neutral-700 uppercase">
                Paid via {order.paymentMethod === 'bank_transfer' ? 'Direct Bank Transfer' : order.paymentMethod}
                {order.cardLast4 ? ` •••• ${order.cardLast4}` : ''}
              </p>
              {order.paymentReference && (
                <p className="text-neutral-700 font-mono-tabular">
                  Transfer Reference: {order.paymentReference}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                Delivery Service &amp; Recipient
              </p>
              <p className="font-semibold text-black">To: {recipient}</p>
              <p className="text-neutral-700">
                {order.shippingAddress}, {order.shippingCountry}
              </p>
              <p className="text-neutral-800 font-medium">
                {serviceLabel} · {etaLabel}
              </p>
            </div>
          </div>

          {/* Gifting Presentation Note */}
          {(order.giftWrap || order.giftMessage) && (
            <div className="p-3.5 rounded-xl border border-neutral-300 bg-neutral-50 text-xs space-y-1">
              <p className="font-semibold text-black">
                Presentation: {order.giftWrap ? 'Signature Monochrome Gift Wrap & Ribbon' : 'Gift Parcel'}
              </p>
              {order.giftMessage && (
                <p className="text-neutral-700 italic">“{order.giftMessage}”</p>
              )}
            </div>
          )}

          {/* Itemized Line Items */}
          <div className="space-y-2">
            <div className="grid grid-cols-12 text-[11px] font-bold uppercase tracking-wider text-neutral-500 border-b border-neutral-200 pb-2">
              <span className="col-span-7">Gift Item</span>
              <span className="col-span-2 text-center">Qty</span>
              <span className="col-span-3 text-right">Amount</span>
            </div>

            <div className="divide-y divide-neutral-100">
              {order.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="grid grid-cols-12 py-2.5 text-xs items-center">
                  <div className="col-span-7 pr-2">
                    <p className="font-medium text-black">{item.name}</p>
                    <p className="text-[11px] text-neutral-500">
                      {item.variant} · {formatPrice(item.price, currency)} each
                    </p>
                  </div>
                  <span className="col-span-2 text-center font-mono-tabular text-neutral-800">
                    {item.quantity}
                  </span>
                  <span className="col-span-3 text-right font-mono-tabular font-medium text-black">
                    {formatPrice(item.price * item.quantity, currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Summary */}
          <div className="border-t-2 border-black pt-4 space-y-1.5 text-xs">
            <div className="flex justify-between text-neutral-700">
              <span>Merchandise Subtotal</span>
              <span className="font-mono-tabular">{formatPrice(order.subtotal, currency)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-neutral-700">
                <span>
                  Seasonal &amp; Loyalty Savings
                  {order.seasonPromoUsed ? ` (${order.seasonPromoUsed})` : ''}
                </span>
                <span className="font-mono-tabular">-{formatPrice(order.discountAmount, currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-700">
              <span>Delivery Service ({serviceLabel})</span>
              <span className="font-mono-tabular">
                {order.shippingCost === 0 ? 'Complimentary' : formatPrice(order.shippingCost, currency)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-black pt-2 border-t border-neutral-200">
              <span>Total Paid</span>
              <span className="font-mono-tabular">{formatPrice(order.total, currency)}</span>
            </div>
            <div className="flex justify-between text-[11px] text-neutral-600 pt-1">
              <span>Loyalty Points Earned: +{order.pointsEarned} pts</span>
              <span className="uppercase">Status: {order.status.replace('_', ' ')}</span>
            </div>
          </div>

          <p className="text-[11px] text-center text-neutral-500 border-t border-neutral-200 pt-4">
            Sanaish gifts · Curated Luxury Gifting &amp; Global Delivery · Keep this receipt for order tracking and warranty.
          </p>
        </div>
      </div>
    </div>
  );
}
