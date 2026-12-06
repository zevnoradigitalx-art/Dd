import React from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  Layers,
  Lock,
  ScanBarcode,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AndroidAPKDownloadButton } from './AndroidAPKDownloadButton';
import { PWAInstallButton } from './PWAInstallButton';

export const LoginScreen: React.FC = () => {
  const { signInWithGoogle, signingIn, authError } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar */}
      <header className="w-full border-b border-slate-200 bg-white px-3 sm:px-6 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <img
            src="/icon.svg"
            alt="Stock Master Pro"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg shrink-0"
          />
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
            Stock Master Pro
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <AndroidAPKDownloadButton variant="header" />
          <PWAInstallButton variant="header" />
        </div>
      </header>

      {/* Main Split Viewport */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
        {/* Left Value Proposition */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-6">
          <div className="text-xs font-medium text-blue-600 flex items-center gap-2">
            <span>Inventory &amp; Daily Stock Ledger</span>
            <span aria-hidden="true">·</span>
            <span>Cloud-Synchronized PWA</span>
          </div>

          <h1
            className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.15]"
            style={{ textWrap: 'balance' }}
          >
            Automated daily opening, stock movement, and closing control.
          </h1>

          <p className="text-base text-slate-600 max-w-xl leading-relaxed">
            Manage products across units without mixing PCS, KG, BOX, or PACK. Scan barcodes with your phone camera, import catalogs from Excel, and carry every closing balance cleanly into the next day&apos;s register.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>Rolling Daily Balances</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Previous closing automatically becomes next day&apos;s opening across all products, even after missed days.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ScanBarcode className="w-4 h-4 text-blue-600" />
                <span>Camera Barcode Scanner</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Rear-camera EAN-13, UPC, and Code 128 lookup wired straight into Stock In and Stock Out carts.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <FileSpreadsheet className="w-4 h-4 text-blue-600" />
                <span>Excel Import &amp; Reports</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Conflict-safe XLSX/CSV import with duplicate resolution plus formatted multi-sheet Excel &amp; A4 PDF exports.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <span>Atomic Multi-Device Sync</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Real-time Firestore transactions with offline persistence and strict per-account data isolation.
              </p>
            </div>
          </div>
        </div>

        {/* Right Sign-In Card */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm space-y-5 sm:space-y-6">
            <div className="space-y-2">
              <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 pt-2">Sign in to your workspace</h2>
              <p className="text-sm text-slate-600">
                Access the same live stock register across your phone, tablet, and desktop computer using your Google Account.
              </p>
            </div>

            {authError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={signingIn}
              className="w-full min-h-[48px] flex items-center justify-center gap-3 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 active:scale-[0.99] disabled:opacity-50 transition-all"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.19 14.97 0 12 0 7.31 0 3.26 2.69 1.29 6.6l3.66 2.84C5.82 6.84 8.66 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.76 2.91c2.2-2.03 3.66-5.02 3.66-8.73z"
                />
                <path
                  fill="#FBBC05"
                  d="M4.95 14.44c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.42H1.29C.47 9.05 0 10.97 0 12.35c0 1.38.47 3.3 1.29 4.93l3.66-2.84z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.76-2.91c-1.08.72-2.45 1.16-4.17 1.16-3.34 0-6.18-1.84-7.05-4.44H1.29v2.84C3.26 21.31 7.31 24 12 24z"
                />
              </svg>
              <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Private database scope isolated to your verified Google UID</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Works offline with automatic sync when reconnected</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
