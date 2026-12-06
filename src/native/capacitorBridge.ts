import { Capacitor } from '@capacitor/core';

export function isNativeCapacitorApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function getCapacitorPlatform(): 'android' | 'ios' | 'web' {
  try {
    const p = Capacitor.getPlatform();
    if (p === 'android' || p === 'ios') return p;
    return 'web';
  } catch {
    return 'web';
  }
}

export async function initNativeCapacitorShell(): Promise<() => void> {
  if (!isNativeCapacitorApp()) {
    return () => {};
  }

  const cleanups: Array<() => void> = [];

  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: '#0F172A' });
    await StatusBar.setStyle({ style: Style.Dark });
  } catch {
    // StatusBar plugin unavailable
  }

  try {
    const { Keyboard } = await import('@capacitor/keyboard');
    const showHandle = await Keyboard.addListener('keyboardWillShow', () => {
      document.documentElement.classList.add('keyboard-open');
    });
    const hideHandle = await Keyboard.addListener('keyboardWillHide', () => {
      document.documentElement.classList.remove('keyboard-open');
    });
    cleanups.push(() => {
      void showHandle.remove();
      void hideHandle.remove();
    });
  } catch {
    // Keyboard plugin unavailable
  }

  try {
    const { App } = await import('@capacitor/app');
    const stateHandle = await App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        window.dispatchEvent(new CustomEvent('smp:app-resumed'));
      }
    });
    cleanups.push(() => {
      void stateHandle.remove();
    });
  } catch {
    // App plugin unavailable
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}

export async function hideNativeSplashScreen(): Promise<void> {
  if (!isNativeCapacitorApp()) return;
  try {
    const { SplashScreen } = await import('@capacitor/splash-screen');
    await SplashScreen.hide({ fadeOutDuration: 240 });
  } catch {
    // SplashScreen plugin unavailable
  }
}

export async function registerAndroidBackHandler(
  handleBackNavigation: () => boolean
): Promise<() => void> {
  if (!isNativeCapacitorApp()) {
    return () => {};
  }

  try {
    const { App } = await import('@capacitor/app');
    const listener = await App.addListener('backButton', ({ canGoBack }) => {
      const handled = handleBackNavigation();
      if (handled) return;
      if (canGoBack) {
        window.history.back();
        return;
      }
      void App.exitApp();
    });
    return () => {
      void listener.remove();
    };
  } catch {
    return () => {};
  }
}
