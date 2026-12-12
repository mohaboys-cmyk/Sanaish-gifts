import { BarChart3, Gift, Package, PenLine, User } from 'lucide-react';
import type { AppView } from '../types/sanaish';

interface MobileBottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  isAdmin: boolean;
}

export function MobileBottomNav({ activeView, onNavigate, isAdmin }: MobileBottomNavProps) {
  const tabs: { id: AppView; label: string; icon: typeof Gift }[] = [
    { id: 'shop', label: 'Gifts', icon: Gift },
    { id: 'requests', label: 'Request', icon: PenLine },
    { id: 'orders', label: 'Track', icon: Package },
    { id: 'account', label: 'Account', icon: User },
    ...(isAdmin ? [{ id: 'admin' as AppView, label: 'Admin', icon: BarChart3 }] : []),
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-black/95 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-800 pb-safe no-print"
    >
      <div
        className={`grid ${tabs.length === 5 ? 'grid-cols-5' : 'grid-cols-4'} items-center h-14`}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`flex flex-col items-center justify-center min-h-[44px] w-full transition-colors ${
                isActive
                  ? 'text-pink-600 dark:text-pink-400'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} />
              <span className="text-[11px] font-medium tracking-tight mt-0.5 whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
