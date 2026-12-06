export const APK_DOWNLOAD_CONFIG = {
  appName: 'Stock Master Pro',
  packageId: 'com.stockmasterpro.app',
  versionName: '1.0.0',
  apkFilename: 'Stock-Master-Pro-v1.0.0-release.apk',
  apkUrl:
    import.meta.env.VITE_ANDROID_APK_URL?.trim() ||
    '/downloads/Stock-Master-Pro-v1.0.0-release.apk',
} as const;
