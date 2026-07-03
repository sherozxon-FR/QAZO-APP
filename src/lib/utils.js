export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
export const todayISO = () => new Date().toISOString().slice(0, 10)
export const nowISO = () => new Date().toISOString()

const OYLAR = ['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr']
const KUNLAR = ['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba']

export function fmtDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso); if (isNaN(d)) return '—'
  return `${d.getDate()} ${OYLAR[d.getMonth()]} ${d.getFullYear()}`
}
export function fmtDateTime(iso) {
  if (!iso) return '—'
  const d = new Date(iso); if (isNaN(d)) return '—'
  const t = d.toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })
  return `${d.getDate()} ${OYLAR[d.getMonth()]}, ${t}`
}
export function weekdayName(iso) { return KUNLAR[new Date(iso).getDay()] }
export function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60) return 'hozirgina'
  if (diff < 3600) return `${Math.floor(diff / 60)} daqiqa oldin`
  if (diff < 86400) return `${Math.floor(diff / 3600)} soat oldin`
  if (diff < 604800) return `${Math.floor(diff / 86400)} kun oldin`
  return fmtDate(iso)
}
export function isoDaysAgo(n) { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10) }
export function clamp(v, min, max) { return Math.max(min, Math.min(max, v)) }

// Ikki sana orasidagi kunlar soni (inklyuziv)
export function daysBetween(from, to) {
  if (!from || !to) return 0
  const a = new Date(from), b = new Date(to)
  if (isNaN(a) || isNaN(b) || b < a) return 0
  return Math.floor((b - a) / 86400000) + 1
}

// Sonni "X yil Y oy Z kun" ko'rinishiga (namoz kunlari bo'yicha, 1 kun = 1 namoz)
export function daysToYMD(days) {
  const y = Math.floor(days / 365)
  const m = Math.floor((days % 365) / 30)
  const d = Math.round((days % 365) % 30)
  const parts = []
  if (y) parts.push(`${y} yil`)
  if (m) parts.push(`${m} oy`)
  if (d || parts.length === 0) parts.push(`${d} kun`)
  return parts.join(' ')
}
