import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Gift, PackageCheck, PenLine, Send } from 'lucide-react';
import {
  ATELIER_WRAPPING_IMAGE,
  CURRENCY_RATES,
  formatPrice,
  fromDisplayAmount,
  GIFT_OCCASIONS,
  GIFT_REQUEST_TYPES,
  toDisplayAmount,
} from '../data/catalog';
import type {
  CurrencyCode,
  GiftOccasion,
  GiftRequest,
  GiftRequestType,
} from '../types/sanaish';
import { GiftRibbonIllustration, GraphicImage } from './AtelierGraphics';

interface GiftRequestsViewProps {
  requests: GiftRequest[];
  currency: CurrencyCode;
  isSignedIn: boolean;
  onSignIn: () => Promise<void>;
  onSubmitGiftRequest: (payload: {
    giftType: GiftRequestType;
    occasion: GiftOccasion;
    recipientDetails: string;
    budgetMin: number;
    budgetMax: number;
    quantity: number;
    preferredDeliveryDate: string;
    customNotes: string;
  }) => Promise<void>;
  onWithdrawGiftRequest: (requestId: string) => Promise<void>;
}

function formatTimestamp(ts: unknown): string {
  if (!ts) return 'Just now';
  if (typeof ts === 'object' && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  if (typeof ts === 'string') {
    const parsed = new Date(ts);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
  }
  return 'Just now';
}

export function GiftRequestsView({
  requests,
  currency,
  isSignedIn,
  onSignIn,
  onSubmitGiftRequest,
  onWithdrawGiftRequest,
}: GiftRequestsViewProps) {
  const [giftType, setGiftType] = useState<GiftRequestType>(GIFT_REQUEST_TYPES[0]);
  const [occasion, setOccasion] = useState<GiftOccasion>(GIFT_OCCASIONS[0]);
  const [recipientDetails, setRecipientDetails] = useState('');
  const [budgetMin, setBudgetMin] = useState(() => toDisplayAmount(100, currency));
  const [budgetMax, setBudgetMax] = useState(() => toDisplayAmount(350, currency));
  const [quantity, setQuantity] = useState(1);
  const [preferredDeliveryDate, setPreferredDeliveryDate] = useState('');
  const [customNotes, setCustomNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setBudgetMin(toDisplayAmount(100, currency));
    setBudgetMax(toDisplayAmount(350, currency));
  }, [currency]);

  const currencySymbol = CURRENCY_RATES[currency].symbol.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    setErrorMsg('');

    if (!isSignedIn) {
      await onSignIn();
      return;
    }

    const cleanRecipient = recipientDetails.trim();
    const cleanNotes = customNotes.trim();
    const minBase = Math.max(10, Math.min(50000, fromDisplayAmount(Number(budgetMin) || 0, currency)));
    const maxBase = Math.max(minBase, Math.min(100000, fromDisplayAmount(Number(budgetMax) || 0, currency)));
    const qtyVal = Math.max(1, Math.min(500, Math.round(Number(quantity) || 1)));

    if (cleanRecipient.length < 2) {
      setErrorMsg('Please specify who the gift is for or the style preference.');
      return;
    }
    if (cleanNotes.length < 5) {
      setErrorMsg('Please describe the type of gift you want to purchase (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitGiftRequest({
        giftType,
        occasion,
        recipientDetails: cleanRecipient,
        budgetMin: minBase,
        budgetMax: maxBase,
        quantity: qtyVal,
        preferredDeliveryDate: preferredDeliveryDate.trim(),
        customNotes: cleanNotes,
      });
      setRecipientDetails('');
      setPreferredDeliveryDate('');
      setCustomNotes('');
      setQuantity(1);
      setNotice('Your gift request has been submitted. Our curators will quote and source it shortly.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit gift request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8 pb-24 md:pb-12">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden">
        <div className="md:col-span-7 p-6 sm:p-8 flex items-start gap-4">
          <GiftRibbonIllustration className="w-14 h-14 shrink-0 hidden sm:block" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-pink-600 dark:text-pink-400">
              Bespoke Sourcing &amp; Wrapping
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-black dark:text-white mt-1">
              Request a Type of Gift
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1.5 leading-relaxed">
              Tell Sanaish gifts what kind of gift you want to purchase — choose a gift category, occasion, budget in {currencySymbol}, and custom packaging details for bespoke sourcing and delivery.
            </p>
          </div>
        </div>
        <div className="md:col-span-5 aspect-[16/9] md:aspect-[4/3] w-full h-full bg-neutral-100 dark:bg-neutral-900">
          <GraphicImage
            src={ATELIER_WRAPPING_IMAGE}
            alt="Bespoke gift curation and ribbon wrapping at Sanaish gifts"
            fallbackLabel="Bespoke Sourcing Studio"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Request Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 p-5 sm:p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 text-black dark:text-white">
            <PenLine className="w-4 h-4 text-pink-500" />
            <h2 className="font-display text-lg font-semibold">Custom Gift Request</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="gift-req-type"
                className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5"
              >
                Type of Gift Wanted
              </label>
              <select
                id="gift-req-type"
                value={giftType}
                onChange={(e) => setGiftType(e.target.value as GiftRequestType)}
                className="w-full h-11 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
              >
                {GIFT_REQUEST_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="gift-req-occasion"
                className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5"
              >
                Gifting Occasion
              </label>
              <select
                id="gift-req-occasion"
                value={occasion}
                onChange={(e) => setOccasion(e.target.value as GiftOccasion)}
                className="w-full h-11 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
              >
                {GIFT_OCCASIONS.map((occ) => (
                  <option key={occ} value={occ}>
                    {occ}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="gift-req-recipient"
              className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5"
            >
              Recipient &amp; Style Preference
            </label>
            <input
              id="gift-req-recipient"
              type="text"
              required
              maxLength={120}
              value={recipientDetails}
              onChange={(e) => setRecipientDetails(e.target.value)}
              placeholder="e.g., For my sister — monochrome minimalist gift set"
              className="w-full h-11 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-black dark:text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="gift-req-min"
                className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5"
              >
                Min Budget ({currencySymbol})
              </label>
              <input
                id="gift-req-min"
                type="number"
                min={toDisplayAmount(10, currency)}
                max={toDisplayAmount(50000, currency)}
                required
                value={budgetMin}
                onChange={(e) => setBudgetMin(Number(e.target.value))}
                className="w-full h-11 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-mono-tabular text-black dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="gift-req-max"
                className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5"
              >
                Max Budget ({currencySymbol})
              </label>
              <input
                id="gift-req-max"
                type="number"
                min={toDisplayAmount(10, currency)}
                max={toDisplayAmount(100000, currency)}
                required
                value={budgetMax}
                onChange={(e) => setBudgetMax(Number(e.target.value))}
                className="w-full h-11 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-mono-tabular text-black dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="gift-req-qty"
                className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5"
              >
                Quantity
              </label>
              <input
                id="gift-req-qty"
                type="number"
                min={1}
                max={500}
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full h-11 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs font-mono-tabular text-black dark:text-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="gift-req-date"
              className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5"
            >
              Preferred Delivery Date (Optional)
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="gift-req-date"
                type="date"
                maxLength={32}
                value={preferredDeliveryDate}
                onChange={(e) => setPreferredDeliveryDate(e.target.value)}
                className="w-full h-11 pl-9 pr-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="gift-req-notes"
              className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5"
            >
              Describe the Gift You Want to Purchase
            </label>
            <textarea
              id="gift-req-notes"
              required
              rows={4}
              maxLength={1000}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="Specify items to include, engraving/monogram text, ribbon wrapping, or destination delivery instructions..."
              className="w-full p-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-black dark:text-white resize-none"
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-500 rounded-xl p-3">
              {errorMsg}
            </p>
          )}
          {notice && (
            <p className="text-xs font-medium text-black dark:text-white bg-white dark:bg-neutral-900 border border-pink-500 rounded-xl p-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-pink-500" />
              <span>{notice}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] rounded-xl bg-black dark:bg-white text-white dark:text-black text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-pink-600 hover:text-white dark:hover:bg-pink-500 dark:hover:text-white disabled:opacity-40 transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>
              {!isSignedIn
                ? 'Sign In to Submit Gift Request'
                : submitting
                  ? 'Submitting Request...'
                  : 'Submit Gift Request'}
            </span>
          </button>
        </form>

        {/* Right: Customer's Gift Requests Stream */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-black dark:text-white">
              Your Requested Gifts ({requests.length})
            </h2>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              Live curator status
            </span>
          </div>

          {!isSignedIn ? (
            <div className="p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-center space-y-4">
              <Gift className="w-8 h-8 mx-auto text-neutral-500" />
              <div className="space-y-1">
                <h3 className="font-display text-lg font-semibold text-black dark:text-white">
                  Sign in to track your custom gift requests
                </h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
                  Submit requests for specific gift types, receive price quotes from Sanaish gifts curators, and follow sourcing updates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="min-h-[44px] px-5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-sm font-medium"
              >
                Sign in with Google
              </button>
            </div>
          ) : requests.length === 0 ? (
            <div className="p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-center space-y-2">
              <PackageCheck className="w-8 h-8 mx-auto text-neutral-400" />
              <p className="text-sm font-medium text-black dark:text-white">
                No custom gift requests submitted yet
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm mx-auto">
                Use the form to request a custom hamper, fragrance pairing, engraved timepiece, or corporate gift bundle.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {requests.map((req) => (
                <article
                  key={req.id}
                  className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-3">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                        <span className="font-semibold text-black dark:text-white">
                          {req.giftType}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{req.occasion}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">Qty {req.quantity}</span>
                      </div>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400">
                        Recipient: {req.recipientDetails}
                      </p>
                    </div>

                    <div className="text-right space-y-1">
                      <span className="inline-block px-2.5 py-0.5 rounded-md border border-pink-500 text-[11px] font-semibold uppercase tracking-wide text-pink-600 dark:text-pink-400">
                        {req.status}
                      </span>
                      <p className="font-mono-tabular text-xs text-neutral-600 dark:text-neutral-400">
                        Budget {formatPrice(req.budgetMin, currency)} – {formatPrice(req.budgetMax, currency)}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed">
                    {req.customNotes}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                    <span>Submitted {formatTimestamp(req.createdAt)}</span>
                    {req.preferredDeliveryDate && (
                      <span>Target delivery: {req.preferredDeliveryDate}</span>
                    )}
                  </div>

                  {(req.quotedPrice > 0 || req.adminResponse) && (
                    <div className="p-3.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-pink-500/40 space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold text-black dark:text-white">
                        <span className="text-pink-600 dark:text-pink-400">Sanaish gifts Curator Update</span>
                        {req.quotedPrice > 0 && (
                          <span className="font-mono-tabular">
                            Quoted: {formatPrice(req.quotedPrice, currency)}
                          </span>
                        )}
                      </div>
                      {req.adminResponse && (
                        <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                          {req.adminResponse}
                        </p>
                      )}
                    </div>
                  )}

                  {req.status === 'pending' && (
                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => void onWithdrawGiftRequest(req.id)}
                        className="min-h-[36px] px-3 rounded-lg border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white transition-colors"
                      >
                        Withdraw Request
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
