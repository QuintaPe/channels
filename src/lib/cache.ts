/**
 * Last good API responses kept in localStorage, so a repeat visit paints the
 * list at once and refreshes it in the background.
 */
// Bump the version when the shape of PlaylistData or EpgData changes.
const PREFIX = "sportstream:v1:";

export function readCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeCache(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // quota exceeded or storage disabled: the cache is only an optimisation
  }
}
