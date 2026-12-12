import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl border border-red-500/60 bg-black text-white px-3.5 py-2 text-xs font-medium shadow-xl no-print"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0 text-red-400" />
      <span>Offline Mode — Viewing cached Sanaish gifts catalog</span>
    </div>
  );
}
