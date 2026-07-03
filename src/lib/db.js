// Qazo ma'lumotlar qatlami: initial qazo + ado loglari + realtime pub/sub
import { local } from './storage'
import { uid, nowISO, isoDaysAgo, daysBetween } from './utils'
import { PRAYERS } from './prayers'

const listeners = new Set()
let cache = null

function seed() {
  // Namuna: ~1.5 yil oralig'i, har namozga initial = kunlar; ba'zi ado loglari
  const from = '2015-06-01', to = '2016-12-31'
  const days = daysBetween(from, to)
  const debts = {}
  PRAYERS.forEach((p) => { debts[p.key] = days })
  const logs = []
  const sample = [
    { prayer: 'bomdod', date: isoDaysAgo(1), count: 3 },
    { prayer: 'bomdod', date: isoDaysAgo(3), count: 2 },
    { prayer: 'peshin', date: isoDaysAgo(1), count: 3 },
    { prayer: 'asr', date: isoDaysAgo(2), count: 2 },
    { prayer: 'shom', date: isoDaysAgo(1), count: 3 },
    { prayer: 'xufton', date: isoDaysAgo(2), count: 2 },
    { prayer: 'vitr', date: isoDaysAgo(1), count: 1 },
  ].map((x) => ({ id: uid(), note: '', at: nowISO(), ...x }))
  return { meta: { from, to, days }, debts, logs: sample, activity: [{ id: uid(), type: 'calc', text: `Boshlang'ich qazo hisoblandi: ${days} kun`, at: nowISO() }] }
}

function loadAll() { const e = local.get('data', null); if (e) return e; const s = seed(); local.set('data', s); return s }
function ensure() { if (!cache) cache = loadAll(); return cache }
function persist() { local.set('data', cache); listeners.forEach((fn) => fn(cache)) }

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) }
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => { if (e.key === 'qazo:data') { cache = local.get('data', null); listeners.forEach((fn) => fn(cache)) } })
}

export function getState() { return ensure() }
export function getMeta() { return ensure().meta || {} }
export function getInitial(prayer) { return ensure().debts?.[prayer] || 0 }
export function getLogs(prayer) { return ensure().logs.filter((l) => !prayer || l.prayer === prayer) }
export function performed(prayer) { return ensure().logs.filter((l) => l.prayer === prayer).reduce((s, l) => s + (l.count || 0), 0) }
export function remaining(prayer) { return Math.max(0, getInitial(prayer) - performed(prayer)) }

export function setInitial(prayer, n) { ensure(); cache.debts = { ...cache.debts, [prayer]: Math.max(0, Math.round(n) || 0) }; persist() }

export function calc(from, to) {
  ensure()
  const days = daysBetween(from, to)
  const debts = {}
  PRAYERS.forEach((p) => { debts[p.key] = days })
  cache.meta = { from, to, days }
  cache.debts = debts
  logActivity('calc', `Qazo qayta hisoblandi: ${days} kun × ${PRAYERS.length} namoz`)
  persist()
  return days
}

export function addLog({ prayer, date, count, note }) {
  ensure()
  const rec = { id: uid(), prayer, date, count: Math.max(1, Math.round(count) || 1), note: note || '', at: nowISO() }
  cache.logs = [rec, ...cache.logs]
  persist()
  return rec
}
export function updateLog(id, patch) { ensure(); cache.logs = cache.logs.map((l) => (l.id === id ? { ...l, ...patch, count: Math.max(1, Math.round(patch.count ?? l.count) || 1) } : l)); persist() }
export function removeLog(id) { ensure(); cache.logs = cache.logs.filter((l) => l.id !== id); persist() }

export function logActivity(type, text) { ensure(); cache.activity = [{ id: uid(), type, text, at: nowISO() }, ...(cache.activity || [])].slice(0, 60); persist() }

export function resetAll() { cache = seed(); persist() }
export function exportJSON() { return JSON.stringify(ensure(), null, 2) }
export function importJSON(str) { cache = JSON.parse(str); persist() }
