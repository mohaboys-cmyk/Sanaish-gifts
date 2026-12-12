import { Bell, CheckCheck, Gift, Sparkles, Truck, X } from 'lucide-react';
import type { NotificationItem } from '../types/sanaish';

interface NotificationsDrawerProps {
  open: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onViewOrders: () => void;
  onTriggerSeasonalAlert: () => void;
  isSignedIn: boolean;
}

export function NotificationsDrawer({
  open,
  onClose,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onViewOrders,
  onTriggerSeasonalAlert,
  isSignedIn,
}: NotificationsDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="alerts-drawer-title"
    >
      <div className="w-full max-w-md h-full bg-white dark:bg-black border-l border-neutral-200 dark:border-pink-500/25 flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h2
              id="alerts-drawer-title"
              className="font-display text-lg font-semibold text-black dark:text-white"
            >
              Delivery &amp; Gift Alerts
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Live order tracking, gift request quotes &amp; seasonal offers
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-black dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2 bg-neutral-50 dark:bg-neutral-950">
          <button
            type="button"
            onClick={onTriggerSeasonalAlert}
            className="text-xs font-medium text-pink-600 dark:text-pink-400 inline-flex items-center gap-1.5 hover:underline"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Check Seasonal Gift Alert</span>
          </button>

          {notifications.some((n) => !n.read) && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-xs font-medium text-neutral-600 dark:text-neutral-300 inline-flex items-center gap-1 hover:text-black dark:hover:text-white"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {!isSignedIn && notifications.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Bell className="w-7 h-7 mx-auto text-neutral-400" />
              <p className="text-sm font-medium text-black dark:text-white">
                Sign in to receive live delivery alerts
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-xs mx-auto">
                Registered customers receive real-time tracking updates, custom gift quotes, and seasonal gifting alerts.
              </p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Bell className="w-7 h-7 mx-auto text-neutral-400" />
              <p className="text-sm text-neutral-600 dark:text-neutral-300">No alerts yet.</p>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-colors space-y-1.5 ${
                  item.read
                    ? 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950'
                    : 'border-pink-500 bg-neutral-100 dark:bg-neutral-900'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-black dark:text-white">
                    {item.type === 'order_update' ? (
                      <Truck className="w-3.5 h-3.5 shrink-0 text-red-500 dark:text-red-400" />
                    ) : item.type === 'gift_request_update' ? (
                      <Gift className="w-3.5 h-3.5 shrink-0 text-pink-500" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 shrink-0 text-pink-500" />
                    )}
                    <span>{item.title}</span>
                  </div>
                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(item.id)}
                      className="text-[11px] font-medium text-pink-600 dark:text-pink-400 underline underline-offset-2 shrink-0"
                    >
                      Mark read
                    </button>
                  )}
                </div>
                <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  {item.message}
                </p>
                {item.orderId && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewOrders();
                    }}
                    className="text-[11px] font-medium text-pink-600 dark:text-pink-400 underline underline-offset-4 pt-1"
                  >
                    Track order
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
