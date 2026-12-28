import React, { useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  alwaysShowGuide?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  alwaysShowGuide = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled && !alwaysShowGuide) {
    return null;
  }

  if (isInstalled && alwaysShowGuide) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
        <Smartphone className="h-3.5 w-3.5" />
        Installed Offline App
      </span>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 font-semibold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0 transition-colors ${
          compact ? 'min-h-[36px] px-2.5 py-1.5 text-xs' : 'min-h-[40px] px-4 py-2 text-xs'
        }`}
      >
        <Download className="h-3.5 w-3.5" />
        {compact ? 'Install' : 'Install Offline App'}
      </button>
    );
  }

  if (isIOS || alwaysShowGuide) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className={`inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/10 font-semibold text-emerald-800 hover:bg-emerald-500/20 whitespace-nowrap shrink-0 dark:text-emerald-300 ${
            compact ? 'min-h-[36px] px-2.5 py-1.5 text-xs' : 'min-h-[40px] px-3.5 py-2 text-xs'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" />
          {isIOS ? 'Install on iOS' : 'How to Install App'}
        </button>

        {showGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-[#0b1830] dark:text-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold">Install Slaughter Bot Offline</h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Runs full-screen like a native app on Android tablets, iPads, and Windows/Mac laptops — even with Wi-Fi turned off.
              </p>
              <div className="mt-4 space-y-2.5 text-xs">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="font-semibold text-cyan-700 dark:text-cyan-400">Android Tablet / Phone (Chrome / Edge)</div>
                  <p className="mt-1 text-slate-700 dark:text-slate-300">
                    Open menu (<strong>⋮</strong>) → tap <strong>Add to Home screen</strong> or <strong>Install app</strong>. Open once on Wi-Fi so all models and downloads cache offline.
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="font-semibold text-cyan-700 dark:text-cyan-400">iPhone / iPad (Safari)</div>
                  <p className="mt-1 text-slate-700 dark:text-slate-300">
                    Tap the <strong>Share</strong> icon → scroll down and tap <strong>Add to Home Screen</strong>.
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="font-semibold text-cyan-700 dark:text-cyan-400">Windows / Mac (Chrome / Edge)</div>
                  <p className="mt-1 text-slate-700 dark:text-slate-300">
                    Click the install icon in the right side of the address bar → <strong>Install</strong>.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-4 w-full rounded-lg bg-cyan-600 py-2.5 text-xs font-semibold text-white hover:bg-cyan-500"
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
};

export const OfflineIndicator: React.FC<{ isOnline: boolean }> = ({ isOnline }) => {
  if (isOnline) return null;
  return (
    <div className="no-print fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-600 px-3 py-2 text-xs font-semibold text-white shadow-lg">
      <WifiOff className="h-3.5 w-3.5" />
      <span>Offline Mode — Built-in AI models &amp; cached data active</span>
    </div>
  );
};
