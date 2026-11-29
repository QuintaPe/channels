import { useSyncExternalStore } from "react";

/**
 * Current time, refreshed every 30 s (enough for an EPG "now" marker).
 * One shared timer for every component instead of one per card.
 */
let now = Date.now();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, 30_000);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) timer = clearInterval(timer) as undefined;
  };
}

export function useNow(): number {
  return useSyncExternalStore(subscribe, () => now);
}
