// ─── Smart Watch Connection State (localStorage) ───────────────────────────
// Actual heart rate READINGS now live in Supabase (see lib/api/heartRateApi.js)
// so they're tied to the logged-in user and survive across devices.
//
// The watch PAIRING state below stays in localStorage because it's
// per-browser/per-device UI state (which BLE device this specific browser
// last paired with) — not health data that needs to sync across devices.

const WATCH_STORAGE_KEY = "ayuv_watch_connection";

function safeParse(json, fallback) {
  try {
    const parsed = JSON.parse(json);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * @typedef {Object} WatchConnection
 * @property {boolean} connected
 * @property {string} [deviceName]
 * @property {string} [deviceId]
 * @property {string} [connectedAt] - ISO timestamp
 * @property {string} [lastSyncAt] - ISO timestamp
 */

export function getWatchConnection() {
  if (typeof window === "undefined") return { connected: false };
  const raw = window.localStorage.getItem(WATCH_STORAGE_KEY);
  if (!raw) return { connected: false };
  return safeParse(raw, { connected: false });
}

export function saveWatchConnection(connection) {
  window.localStorage.setItem(WATCH_STORAGE_KEY, JSON.stringify(connection));
  return connection;
}

export function clearWatchConnection() {
  window.localStorage.removeItem(WATCH_STORAGE_KEY);
}
