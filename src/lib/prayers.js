// Kuzatiladigan 6 namoz (Hanafiy: Vitr vojib)
export const PRAYERS = [
  { key: 'bomdod', name: 'Bomdod', time: 'Fajr',   icon: 'Sunrise',  color: '#0ea5e9' },
  { key: 'peshin', name: 'Peshin', time: 'Zuhr',   icon: 'Sun',      color: '#f59e0b' },
  { key: 'asr',    name: 'Asr',    time: 'Asr',    icon: 'CloudSun', color: '#f97316' },
  { key: 'shom',   name: 'Shom',   time: "Mag'rib",icon: 'Sunset',   color: '#ef4444' },
  { key: 'xufton', name: 'Xufton', time: 'Isha',   icon: 'Moon',     color: '#6366f1' },
  { key: 'vitr',   name: 'Vitr',   time: 'Vojib',  icon: 'Star',     color: '#8b5cf6' },
]
export const prayerByKey = (k) => PRAYERS.find((p) => p.key === k)
