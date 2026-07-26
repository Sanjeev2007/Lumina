import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.sanjeev2007.lumina',
  appName: 'Lumina',
  // The Vite build output is copied into the APK, so the app has no server
  // dependency and works from first launch with no network.
  webDir: 'dist',
  backgroundColor: '#0A0A0A',
  android: {
    backgroundColor: '#0A0A0A',
    // Android 15 forces edge-to-edge, and an Android WebView reports
    // env(safe-area-inset-*) as 0 — so without this the header renders under
    // the status bar and the gesture bar sits on top of the page.
    adjustMarginsForEdgeToEdge: 'force',
    // Flip to true to inspect the running app from desktop Chrome at
    // chrome://inspect. Off by default so release builds aren't debuggable.
    webContentsDebuggingEnabled: false,
  },
};

export default config;
