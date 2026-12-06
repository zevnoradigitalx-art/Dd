import { useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { isNativeCapacitorApp } from '../native/capacitorBridge';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type DevicePlatform = 'ios' | 'android' | 'desktop';

const DISMISS_STORAGE_KEY = 'smp_pwa_prompt_dismissed_v1';

// Capture beforeinstallprompt immediately at module load so events fired before React mounts are never lost
let cachedDeferredPrompt: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<(ev: BeforeInstallPromptEvent | null) => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    cachedDeferredPrompt = e as BeforeInstallPromptEvent;
    promptListeners.forEach((cb) => cb(cachedDeferredPrompt));
  });

  window.addEventListener('appinstalled', () => {
    cachedDeferredPrompt = null;
    promptListeners.forEach((cb) => cb(null));
  });
}

function detectDevicePlatform(): DevicePlatform {
  if (typeof window === 'undefined') return 'desktop';
  const ua = window.navigator.userAgent.toLowerCase();
  const isIPadOS =
    window.navigator.platform === 'MacIntel' &&
    typeof window.navigator.maxTouchPoints === 'number' &&
    window.navigator.maxTouchPoints > 1;
  if (/iphone|ipad|ipod/.test(ua) || isIPadOS) {
    return 'ios';
  }
  if (/android/.test(ua)) {
    return 'android';
  }
  return 'desktop';
}

function readDismissedState(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(DISMISS_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function usePWAInstall() {
  const nativeApp = isNativeCapacitorApp();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => cachedDeferredPrompt
  );
  const [isInstalled, setIsInstalled] = useState(nativeApp);
  const [platform, setPlatform] = useState<DevicePlatform>(() => detectDevicePlatform());
  const [isInIframe, setIsInIframe] = useState(false);
  const [isDismissed, setIsDismissed] = useState<boolean>(() => readDismissedState());
  const [needRefresh, setNeedRefresh] = useState(false);
  const [updateSwFn, setUpdateSwFn] = useState<((reloadPage?: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    if (nativeApp) {
      setIsInstalled(true);
      setIsInIframe(false);
      return;
    }

    const checkStandalone = () =>
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    setIsInstalled(checkStandalone());
    setPlatform(detectDevicePlatform());

    try {
      setIsInIframe(window.self !== window.top);
    } catch {
      setIsInIframe(true);
    }

    const syncPrompt = (ev: BeforeInstallPromptEvent | null) => setDeferredPrompt(ev);
    promptListeners.add(syncPrompt);
    if (cachedDeferredPrompt) {
      setDeferredPrompt(cachedDeferredPrompt);
    }

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayChange = () => setIsInstalled(checkStandalone());
    mediaQuery.addEventListener('change', handleDisplayChange);

    const handleAppInstalled = () => {
      setIsInstalled(true);
      cachedDeferredPrompt = null;
      setDeferredPrompt(null);
    };
    window.addEventListener('appinstalled', handleAppInstalled);

    try {
      const updateSW = registerSW({
        onNeedRefresh() {
          setNeedRefresh(true);
        },
        onOfflineReady() {
          // App shell precached for offline operation
        },
      });
      setUpdateSwFn(() => updateSW);
    } catch {
      // Service worker registration skipped if unsupported
    }

    return () => {
      promptListeners.delete(syncPrompt);
      mediaQuery.removeEventListener('change', handleDisplayChange);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [nativeApp]);

  const install = async () => {
    const promptEvent = deferredPrompt || cachedDeferredPrompt;
    if (!promptEvent) return false;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      cachedDeferredPrompt = null;
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  const dismissPrompt = () => {
    setIsDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_STORAGE_KEY, '1');
    } catch {
      // Storage unavailable
    }
  };

  const applyUpdate = async () => {
    if (updateSwFn) {
      await updateSwFn(true);
      setNeedRefresh(false);
    } else {
      window.location.reload();
    }
  };

  return {
    isNativeApp: nativeApp,
    isInstallable: !nativeApp && !!(deferredPrompt || cachedDeferredPrompt),
    isInstalled,
    isIOS: platform === 'ios',
    isAndroid: platform === 'android',
    platform,
    isInIframe,
    isDismissed,
    dismissPrompt,
    needRefresh,
    install,
    applyUpdate,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    let removeCapNetwork: (() => void) | null = null;
    const syncNativeNetwork = async () => {
      if (!isNativeCapacitorApp()) return;
      try {
        const { Network } = await import('@capacitor/network');
        const current = await Network.getStatus();
        setIsOnline(current.connected);
        const listener = await Network.addListener('networkStatusChange', (status) => {
          setIsOnline(status.connected);
        });
        removeCapNetwork = () => {
          void listener.remove();
        };
      } catch {
        // Network plugin fallback uses browser navigator.onLine
      }
    };

    const handleResume = () => {
      setIsOnline(navigator.onLine);
      if (isNativeCapacitorApp()) {
        void import('@capacitor/network')
          .then(({ Network }) => Network.getStatus())
          .then((status) => setIsOnline(status.connected))
          .catch(() => {});
      }
    };

    void syncNativeNetwork();
    window.addEventListener('smp:app-resumed', handleResume);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('smp:app-resumed', handleResume);
      if (removeCapNetwork) removeCapNetwork();
    };
  }, []);

  return isOnline;
}
