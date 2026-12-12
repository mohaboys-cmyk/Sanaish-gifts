import { Bell, HelpCircle, Moon, Search, Sun, User } from 'lucide-react';
import type { AppView, CurrencyCode } from '../types/sanaish';

interface UtilityBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  currency: CurrencyCode;
  onCurrencyChange: (val: CurrencyCode) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  unreadNotifications: number;
  onOpenNotifications: () => void;
  onNavigate: (view: AppView) => void;
  isSignedIn: boolean;
  userName?: string;
}

export function UtilityBar({
  searchQuery,
  onSearchChange,
  currency,
  onCurrencyChange,
  darkMode,
  onToggleDarkMode,
  unreadNotifications,
  onOpenNotifications,
  onNavigate,
  isSignedIn,
  userName,
}: UtilityBarProps) {
  return (
    <div className="border-b border-pink-200/75 dark:border-neutral-800 bg-white/90 dark:bg-neutral-950 backdrop-blur-sm text-black dark:text-white no-print">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2.5">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[160px] max-w-md">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search gift boxes, fragrances, Eid or Valentine gifts..."
            aria-label="Search Sanaish gifts catalog"
            className="w-full h-9 sm:h-10 pl-9 pr-3 rounded-xl bg-pink-50/45 dark:bg-neutral-900 border border-pink-200/80 dark:border-neutral-700 text-sm text-black dark:text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white"
          />
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <label className="sr-only" htmlFor="currency-select">
            Currency
          </label>
          <select
            id="currency-select"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="h-10 px-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white"
          >
            <option value="NGN">NGN ₦</option>
            <option value="USD">USD $</option>
            <option value="EUR">EUR €</option>
            <option value="GBP">GBP £</option>
            <option value="AED">AED</option>
          </select>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-h-[40px] px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-black dark:text-white text-xs font-medium inline-flex items-center gap-1.5 hover:border-black dark:hover:border-white transition-colors whitespace-nowrap shrink-0"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span className="hidden sm:inline">{darkMode ? 'White' : 'Black'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Open notifications"
            className={`min-h-[40px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              unreadNotifications > 0
                ? 'border-red-600 bg-red-600 text-white hover:bg-red-500'
                : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-black dark:text-white hover:border-black dark:hover:border-white'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Alerts{unreadNotifications > 0 ? ` (${unreadNotifications})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('account')}
            className="min-h-[40px] px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-black dark:text-white text-xs font-medium inline-flex items-center gap-1.5 hover:border-black dark:hover:border-white transition-colors whitespace-nowrap shrink-0"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="hidden lg:inline">Support &amp; Settings</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('account')}
            className="min-h-[40px] px-3 rounded-xl border border-black dark:border-white bg-black dark:bg-white text-white dark:text-black text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 max-w-[140px]"
          >
            <User className="w-4 h-4 shrink-0" />
            <span className="truncate">{isSignedIn && userName ? userName.split(' ')[0] : 'Sign In'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
