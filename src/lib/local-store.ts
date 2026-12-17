"use client";

import { useSyncExternalStore } from "react";

/**
 * A value kept in localStorage and read through useSyncExternalStore, so
 * components render from it directly instead of copying it into state in
 * an effect. The hook returns `undefined` on the server and during
 * hydration (nothing is known yet), then the stored string or `null`.
 * Writes notify every subscriber in this tab; the browser's own `storage`
 * event covers other tabs.
 */
export function createLocalStore(key: string) {
  const event = `ndr-store:${key}`;

  function subscribe(onChange: () => void) {
    window.addEventListener(event, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(event, onChange);
      window.removeEventListener("storage", onChange);
    };
  }

  function read(): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function write(value: string | null) {
    try {
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch {
      // Storage unavailable (private mode, blocked): the value just won't persist.
    }
    window.dispatchEvent(new Event(event));
  }

  const useRaw = () => useSyncExternalStore<string | null | undefined>(subscribe, read, () => undefined);

  return { read, write, useRaw };
}
