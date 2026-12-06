import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, Smartphone, Terminal, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { APK_DOWNLOAD_CONFIG } from '../config/appDistribution';
import { isNativeCapacitorApp } from '../native/capacitorBridge';

interface AndroidAPKDownloadButtonProps {
  variant?: 'header' | 'sidebar' | 'card';
}

export const AndroidAPKDownloadButton: React.FC<AndroidAPKDownloadButtonProps> = ({
  variant = 'header',
}) => {
  const [checking, setChecking] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Never show the APK download button when already running inside the installed Android APK
  if (isNativeCapacitorApp()) {
    return null;
  }

  const handleDownloadApk = async () => {
    if (checking) return;
    setChecking(true);
    setStatusMessage(null);

    try {
      const response = await fetch(APK_DOWNLOAD_CONFIG.apkUrl, {
        method: 'HEAD',
        cache: 'no-store',
      });
      const contentType = (response.headers.get('content-type') || '').toLowerCase();

      // Guard strictly against downloading an HTML fallback page instead of a real APK binary
      const isHtmlFallback = contentType.includes('text/html');
      const isValidResponse = response.ok && !isHtmlFallback;

      if (!isValidResponse) {
        setStatusMessage(
          `The release APK binary (${APK_DOWNLOAD_CONFIG.apkFilename}) has not been built and uploaded to "${APK_DOWNLOAD_CONFIG.apkUrl}" yet.`
        );
        setStatusModalOpen(true);
        return;
      }

      const link = document.createElement('a');
      link.href = APK_DOWNLOAD_CONFIG.apkUrl;
      link.setAttribute('download', APK_DOWNLOAD_CONFIG.apkFilename);
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      setStatusMessage(
        `Unable to verify the hosted APK file at "${APK_DOWNLOAD_CONFIG.apkUrl}". Build and host the signed release APK first before downloading.`
      );
      setStatusModalOpen(true);
    } finally {
      setChecking(false);
    }
  };

  const buttonClass =
    variant === 'sidebar'
      ? 'w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0'
      : variant === 'card'
      ? 'inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0'
      : 'inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0';

  return (
    <>
      <button
        type="button"
        onClick={handleDownloadApk}
        disabled={checking}
        className={buttonClass}
        title={`Download ${APK_DOWNLOAD_CONFIG.apkFilename}`}
      >
        {checking ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
        ) : (
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>{variant === 'header' ? 'Download Android App' : 'Download Android APK'}</span>
      </button>

      <AnimatePresence>
        {statusModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto"
            >
              <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src="/icon.svg"
                    alt="Stock Master Pro"
                    className="w-9 h-9 rounded-xl shrink-0 border border-slate-700"
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white truncate">
                      Android APK Release Status
                    </h3>
                    <p className="text-[11px] text-slate-300 truncate font-mono-num">
                      {APK_DOWNLOAD_CONFIG.packageId} · v{APK_DOWNLOAD_CONFIG.versionName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4 text-xs text-slate-700">
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 flex items-start gap-2.5 text-amber-900">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <div className="space-y-1">
                    <p className="font-semibold">Release APK Not Hosted Yet</p>
                    <p className="leading-relaxed">
                      {statusMessage ||
                        `Build the signed APK with Android Studio / Gradle and place it at ${APK_DOWNLOAD_CONFIG.apkUrl} before downloading.`}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                    <Terminal className="w-3.5 h-3.5 text-blue-600" />
                    <span>How to Enable Direct APK Download</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-600 leading-relaxed">
                    <li>
                      Build the signed APK locally:{' '}
                      <code className="px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-900 font-mono-num">
                        npm run android:release
                      </code>
                    </li>
                    <li>
                      Copy the generated file to{' '}
                      <code className="px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-900 font-mono-num">
                        public/downloads/{APK_DOWNLOAD_CONFIG.apkFilename}
                      </code>
                    </li>
                    <li>
                      Redeploy to Netlify (or set{' '}
                      <code className="px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-900 font-mono-num">
                        VITE_ANDROID_APK_URL
                      </code>
                      ). Once hosted, this button downloads the real <code className="font-mono-num">.apk</code> file directly.
                    </li>
                  </ol>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    HTML fallback downloads blocked
                  </span>
                  <button
                    type="button"
                    onClick={() => setStatusModalOpen(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Close</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
