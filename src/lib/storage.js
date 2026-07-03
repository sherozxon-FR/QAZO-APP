const PREFIX = 'qazo:'
export const local = {
  get(key, fallback) { try { const raw = localStorage.getItem(PREFIX + key); return raw ? JSON.parse(raw) : fallback } catch { return fallback } },
  set(key, value) { localStorage.setItem(PREFIX + key, JSON.stringify(value)) },
  remove(key) { localStorage.removeItem(PREFIX + key) },
}
