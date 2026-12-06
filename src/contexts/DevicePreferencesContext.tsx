import React, { createContext, useContext, useEffect, useState } from 'react';

export type DeviceLayoutMode = 'auto' | 'mobile' | 'desktop';

export interface DevicePreferences {
  layoutMode: DeviceLayoutMode;
  smoothAnimations: boolean;
  offlineCacheMb: number;
}

interface DevicePreferencesContextValue extends DevicePreferences {
  setLayoutMode: (mode: DeviceLayoutMode) => void;
  setSmoothAnimations: (enabled: boolean) => void;
  detectedDevice: 'mobile' | 'tablet' | 'desktop';
  effectiveLayout: 'mobile' | 'desktop';
}

const STORAGE_KEY = 'smp_device_preferences_v1';

const DEFAULT_PREFS: DevicePreferences = {
  layoutMode: 'auto',
  smoothAnimations: true,
  offlineCacheMb: 50,
};

function readStoredPrefs(): DevicePreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<DevicePreferences>;
    return {
      layoutMode:
        parsed.layoutMode === 'mobile' || parsed.layoutMode === 'desktop' || parsed.layoutMode === 'auto'
          ? parsed.layoutMode
          : 'auto',
      smoothAnimations:
        typeof parsed.smoothAnimations === 'boolean' ? parsed.smoothAnimations : true,
      offlineCacheMb: 50,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function detectViewportDevice(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

const DevicePreferencesContext = createContext<DevicePreferencesContextValue | null>(null);

export const DevicePreferencesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [prefs, setPrefs] = useState<DevicePreferences>(() => readStoredPrefs());
  const [detectedDevice, setDetectedDevice] = useState<'mobile' | 'tablet' | 'desktop'>(() =>
    detectViewportDevice()
  );

  useEffect(() => {
    const onResize = () => setDetectedDevice(detectViewportDevice());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Storage unavailable
    }
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.smooth = prefs.smoothAnimations ? 'true' : 'false';
      document.documentElement.dataset.layout = prefs.layoutMode;
    }
  }, [prefs]);

  const setLayoutMode = (layoutMode: DeviceLayoutMode) =>
    setPrefs((prev) => ({ ...prev, layoutMode }));

  const setSmoothAnimations = (smoothAnimations: boolean) =>
    setPrefs((prev) => ({ ...prev, smoothAnimations }));

  const effectiveLayout: 'mobile' | 'desktop' =
    prefs.layoutMode === 'mobile'
      ? 'mobile'
      : prefs.layoutMode === 'desktop'
      ? 'desktop'
      : detectedDevice === 'desktop'
      ? 'desktop'
      : 'mobile';

  return (
    <DevicePreferencesContext.Provider
      value={{
        ...prefs,
        setLayoutMode,
        setSmoothAnimations,
        detectedDevice,
        effectiveLayout,
      }}
    >
      {children}
    </DevicePreferencesContext.Provider>
  );
};

export function useDevicePreferences(): DevicePreferencesContextValue {
  const ctx = useContext(DevicePreferencesContext);
  if (!ctx) {
    throw new Error('useDevicePreferences must be used inside DevicePreferencesProvider');
  }
  return ctx;
}
