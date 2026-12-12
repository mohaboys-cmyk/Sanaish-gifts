import { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="min-h-[40px] px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-black dark:text-white text-xs font-medium inline-flex items-center gap-1.5 hover:border-black dark:hover:border-white transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />
        <span>{compact ? 'Install' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[40px] px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-black dark:text-white text-xs font-medium inline-flex items-center gap-1.5 hover:border-black dark:hover:border-white transition-colors whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />
          <span>{compact ? 'iPhone App' : 'Add to iPhone'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 no-print"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-t-3xl sm:rounded-2xl bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 p-6 pb-safe shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-pink-600 dark:text-pink-400">
                    Sanaish gifts for iPhone
                  </p>
                  <h3
                    id="ios-install-title"
                    className="font-display text-lg font-semibold text-black dark:text-white mt-0.5"
                  >
                    Install on iPhone Home Screen
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close installation guide"
                  className="min-w-[40px] min-h-[40px] -mr-2 flex items-center justify-center rounded-xl text-black dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ol className="space-y-3 text-xs text-neutral-700 dark:text-neutral-300">
                <li className="flex items-start gap-3 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950">
                  <span className="w-6 h-6 rounded-lg bg-black dark:bg-white text-white dark:text-black font-semibold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div className="space-y-0.5">
                    <p className="font-semibold text-black dark:text-white inline-flex items-center gap-1.5">
                      <span>Tap the Safari Share button</span>
                      <Share className="w-3.5 h-3.5 inline text-pink-600 dark:text-pink-400" />
                    </p>
                    <p>Located at the bottom toolbar in Safari on your iPhone.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950">
                  <span className="w-6 h-6 rounded-lg bg-black dark:bg-white text-white dark:text-black font-semibold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div className="space-y-0.5">
                    <p className="font-semibold text-black dark:text-white inline-flex items-center gap-1.5">
                      <span>Tap &ldquo;Add to Home Screen&rdquo;</span>
                      <PlusSquare className="w-3.5 h-3.5 inline text-pink-600 dark:text-pink-400" />
                    </p>
                    <p>Scroll down the Share sheet and tap Add in the top right corner.</p>
                  </div>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium hover:bg-pink-600 hover:text-white transition-colors"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
