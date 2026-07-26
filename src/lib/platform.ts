import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';

/**
 * True inside the packaged Android app, false in a browser tab.
 * Capacitor's global is absent on the web, so this is safe either way.
 */
export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

/* ===== Android hardware back button =====
 * Android users expect Back to close whatever is on top, not quit the app.
 * Views register a handler while they're open; the most recently opened one
 * gets first refusal, and App.tsx exits only when nobody claims the press.
 */
type BackHandler = () => boolean;

const backHandlers: BackHandler[] = [];

/** Runs handlers newest-first. Returns true once one claims the press. */
export function handleBackPress(): boolean {
  for (let i = backHandlers.length - 1; i >= 0; i--) {
    if (backHandlers[i]()) return true;
  }
  return false;
}

/**
 * Claim the Back button while `active` is true. `onBack` should do the closing
 * and return true; return false to let the press fall through to whatever is
 * underneath.
 */
export function useBackHandler(active: boolean, onBack: () => boolean): void {
  useEffect(() => {
    if (!active) return;
    backHandlers.push(onBack);
    return () => {
      const i = backHandlers.indexOf(onBack);
      if (i >= 0) backHandlers.splice(i, 1);
    };
  });
}
