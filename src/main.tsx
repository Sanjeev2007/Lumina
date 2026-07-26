import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {isNativeApp} from './lib/platform';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Offline app shell. Books already live in IndexedDB, but without a service
// worker the HTML/JS still needs the network — so Lumina was unusable exactly
// where you read: underground, on a commute, with no signal.
// Dev is left alone so HMR keeps working. The Android build skips it too: its
// assets ship inside the APK, and a stale SW cache would keep serving the old
// bundle after an app update.
if (import.meta.env.PROD && !isNativeApp() && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Not fatal — the app just falls back to needing the network.
    });
  });
}
