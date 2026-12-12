import { useState } from 'react';
import { BRAND_LOGO_PATH } from '../data/catalog';
import type { AppView } from '../types/sanaish';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  cartCount: number;
  onOpenBag: () => void;
  isAdmin: boolean;
}

export function TopBar({
  activeView,
  onNavigate,
  cartCount,
  onOpenBag,
  isAdmin,
}: TopBarProps) {
  const [logoError, setLogoError] = useState(false);

  const navItems: { id: AppView; label: string }[] = [
    { id: 'shop', label: 'Gifts' },
    { id: 'offers', label: 'Occasions' },
    { id: 'requests', label: 'Request Gift' },
    { id: 'orders', label: 'Track Order' },
    { id: 'reviews', label: 'Reviews' },
    ...(isAdmin
      ? [{ id: 'admin' as AppView, label: 'Admin' }]
      : [{ id: 'account' as AppView, label: 'Account' }]),
  ];

  return (
    <header className="sticky top-0 z-30 pt-safe bg-white/95 dark:bg-black/95 text-black dark:text-white backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 no-print">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex items-center justify-between gap-3 sm:gap-8">
        {/* Top-left corner: Picture logo stacked above "Sanaish gifts" */}
        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="flex flex-col items-start text-left shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white rounded-lg py-0.5"
        >
          <span className="inline-flex items-center justify-center rounded-md bg-white border border-neutral-200 px-1.5 py-0.5 overflow-hidden">
            {!logoError ? (
              <img
                src={BRAND_LOGO_PATH}
                alt="Sanaish gifts emblem"
                onError={() => setLogoError(true)}
                className="h-6 sm:h-7 w-auto object-contain block"
              />
            ) : (
              <span className="font-display text-sm font-bold tracking-widest text-black px-1">
                SG
              </span>
            )}
          </span>
          <span className="font-display text-xs sm:text-sm font-semibold tracking-tight text-black dark:text-white whitespace-nowrap mt-0.5 leading-tight">
            Sanaish <span className="text-pink-600 dark:text-pink-400">gifts</span>
          </span>
        </button>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-neutral-600 dark:text-neutral-300"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`whitespace-nowrap shrink-0 py-1.5 transition-colors border-b-2 ${
                  isActive
                    ? 'text-black dark:text-white border-pink-600 dark:border-pink-400'
                    : 'border-transparent hover:text-black dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Bag CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="px-4 py-2 min-h-[40px] rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 hover:bg-pink-600 dark:hover:bg-pink-500 dark:hover:text-white transition-colors tabular-nums"
          >
            Gift Bag ({cartCount})
          </button>
        </div>
      </div>
    </header>
  );
}
