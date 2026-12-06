import React, { useState } from 'react';
import {
  Download,
  ExternalLink,
  PlusSquare,
  RefreshCw,
  Share,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'sidebar' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, needRefresh, install, applyUpdate } =
    usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Only show Install App when installation is genuinely available (Chromium prompt or iOS Safari),
  // and hide after installation is completed.
  const canShowInstall = !isInstalled && (isInstallable || isIOS);

  const buttonClass =
    variant === 'sidebar'
      ? 'w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0'
      : variant === 'card'
      ? 'inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0'
      : 'inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0';

  return (
    <>
      {needRefresh && (
        <button
          type="button"
          onClick={applyUpdate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Update Ready
        </button>
      )}

      {canShowInstall && (
        <button
          type="button"
          onClick={() => {
            if (isInstallable) {
              void install();
            } else if (isIOS) {
              setShowIOSGuide(true);
            }
          }}
          className={buttonClass}
        >
          {isInstallable ? (
            <>
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Install App</span>
            </>
          ) : (
            <>
              <Share className="w-3.5 h-3.5 shrink-0" />
              <span>Add to Home Screen</span>
            </>
          )}
        </button>
      )}

      {/* Inside preview iframe when beforeinstallprompt is blocked by browser sandbox, offer Open App in Settings card */}
      {!isInstalled && !canShowInstall && isInIframe && variant === 'card' && (
        <a
          href={typeof window !== 'undefined' ? window.location.href : '/'}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Open App in Browser</span>
        </a>
      )}

      <AnimatePresence>
        {showIOSGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto"
            >
              <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src="/icon.svg"
                    alt="Stock Master Pro"
                    className="w-10 h-10 rounded-xl shrink-0 border border-slate-700"
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white truncate">
                      Install on iPhone / iPad
                    </h3>
                    <p className="text-[11px] text-slate-300 truncate">
                      Safari Add to Home Screen
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  aria-label="Close guide"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3 text-xs text-slate-700">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <p className="leading-relaxed">
                      Open this link directly in <strong className="text-slate-900">Safari</strong> on your iPhone or iPad.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <p className="leading-relaxed">
                      Tap the <Share className="w-3.5 h-3.5 inline text-blue-600" />{' '}
                      <strong className="text-slate-900">Share</strong> button in Safari&apos;s toolbar.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                      3
                    </span>
                    <p className="leading-relaxed">
                      Tap <PlusSquare className="w-3.5 h-3.5 inline text-slate-900" />{' '}
                      <strong className="text-slate-900">Add to Home Screen</strong> →{' '}
                      <strong className="text-slate-900">Add</strong>. The app opens fullscreen from your Home Screen.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowIOSGuide(false)}
                    className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Close
                  </button>
                  {isInIframe && (
                    <a
                      href={typeof window !== 'undefined' ? window.location.href : '/'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-[1.4] py-2.5 px-4 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 inline-flex items-center justify-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open in Safari</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
