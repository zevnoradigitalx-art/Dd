import React from 'react';
import { Download, PlusSquare, Share, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const InstallPromptBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isInIframe, isDismissed, dismissPrompt, install } =
    usePWAInstall();

  // Show only when not installed, not previously dismissed, outside preview iframe,
  // and either Chromium beforeinstallprompt is ready or user is on iOS Safari.
  const shouldShow = !isInstalled && !isDismissed && !isInIframe && (isInstallable || isIOS);

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.22 }}
          className="no-print fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-40 rounded-2xl bg-slate-900 text-white border border-slate-700 shadow-2xl p-4"
        >
          <div className="flex items-start gap-3">
            <img
              src="/icon.svg"
              alt="Stock Master Pro"
              className="w-11 h-11 rounded-xl shrink-0 border border-slate-700"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-white leading-tight">
                    Install Stock Master Pro
                  </h4>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    {isInstallable
                      ? 'Install as a standalone app on your home screen or desktop.'
                      : 'Add to your iPhone or iPad Home Screen for fullscreen app mode.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={dismissPrompt}
                  aria-label="Dismiss install banner"
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isInstallable ? (
                <button
                  type="button"
                  onClick={() => void install()}
                  className="mt-3 w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Install App</span>
                </button>
              ) : (
                <div className="mt-2.5 rounded-lg bg-slate-800/80 border border-slate-700 px-3 py-2 text-[11px] text-slate-200 flex items-center gap-1.5 flex-wrap">
                  <span>Tap</span>
                  <Share className="w-3.5 h-3.5 text-blue-400 inline" />
                  <strong className="text-white">Share</strong>
                  <span>→</span>
                  <PlusSquare className="w-3.5 h-3.5 text-blue-400 inline" />
                  <strong className="text-white">Add to Home Screen</strong>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
