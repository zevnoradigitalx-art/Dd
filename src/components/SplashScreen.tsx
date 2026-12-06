import React from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface SplashScreenProps {
  visible: boolean;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ visible }) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="app-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center px-6 overflow-hidden select-none"
        >
          {/* Ambient radial glow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 0.35, scale: 1.15 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="absolute w-80 h-80 rounded-full bg-blue-600 blur-[110px] pointer-events-none"
          />

          <div className="relative z-10 flex flex-col items-center text-center">
            {/* Animated Brand Emblem */}
            <motion.div
              initial={{ opacity: 0, scale: 0.72, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-24 h-24 rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl shadow-blue-950/60 flex items-center justify-center"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 512 512"
                fill="none"
                className="w-16 h-16"
              >
                <motion.path
                  d="M256 108L382 180V332L256 404L130 332V180L256 108Z"
                  fill="#0F172A"
                  stroke="#3B82F6"
                  strokeWidth="22"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.75, ease: 'easeInOut' }}
                />
                <motion.path
                  d="M130 180L256 252L382 180"
                  stroke="#60A5FA"
                  strokeWidth="20"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
                />
                <motion.path
                  d="M256 252V404"
                  stroke="#60A5FA"
                  strokeWidth="20"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, delay: 0.35, ease: 'easeOut' }}
                />
                <motion.circle
                  cx="256"
                  cy="252"
                  r="22"
                  fill="#FFFFFF"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.45, type: 'spring', stiffness: 260 }}
                />
                <circle cx="256" cy="252" r="9" fill="#2563EB" />
              </svg>

              {/* Pulsing Emerald Live Dot */}
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 300 }}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 border-4 border-slate-950 flex items-center justify-center"
              >
                <span className="w-full h-full rounded-full bg-emerald-400 animate-ping opacity-60" />
              </motion.span>
            </motion.div>

            {/* Animated Brand Name */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.25, ease: 'easeOut' }}
              className="mt-6 flex items-center gap-2"
            >
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                STOCK MASTER
              </h1>
              <span className="px-2 py-0.5 rounded-md bg-blue-600 text-[11px] font-bold tracking-wider text-white uppercase">
                PRO
              </span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="mt-2 text-xs sm:text-sm text-slate-400 tracking-wide"
            >
              Inventory &amp; Daily Stock Ledger
            </motion.p>

            {/* Animated Progress Bar */}
            <div className="mt-8 w-44 h-1 rounded-full bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full rounded-full bg-gradient-to-r from-blue-500 via-sky-400 to-emerald-400"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
