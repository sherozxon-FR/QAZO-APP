import { useMemo, useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, CornerDownLeft } from 'lucide-react'
import PrayerIcon from './PrayerIcon'
import { useData } from '../context/DataContext'
import { PRAYERS, prayerByKey } from '../lib/prayers'
import { fmtDate } from '../lib/utils'

export default function GlobalSearch() {
  const { db, tick } = useData()
  const [q, setQ] = useState(''); const [open, setOpen] = useState(false); const [active, setActive] = useState(0)
  const boxRef = useRef(null); const navigate = useNavigate()

  useEffect(() => {
    const onClick = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onClick); return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const results = useMemo(() => {
    const s = q.trim().toLowerCase(); if (!s) return []
    const out = []
    PRAYERS.forEach((p) => { if (`${p.name} ${p.time}`.toLowerCase().includes(s)) out.push({ type: 'prayer', key: p.key, title: p.name, sub: `${db.remaining(p.key)} qazo qoldi`, icon: p.icon }) })
    db.getLogs().forEach((l) => { if ((l.note || '').toLowerCase().includes(s)) { const p = prayerByKey(l.prayer); out.push({ type: 'log', key: l.prayer, title: l.note, sub: `${p?.name} · ${fmtDate(l.date)}`, icon: p?.icon }) } })
    return out.slice(0, 8)
  }, [q, tick])

  useEffect(() => { setActive(0) }, [q])
  const go = (r) => { if (!r) return; navigate(`/namoz/${r.key}`); setQ(''); setOpen(false) }
  const onKey = (e) => {
    if (!open) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === 'Enter') go(results[active])
    else if (e.key === 'Escape') setOpen(false)
  }

  return (
    <div ref={boxRef} className="relative w-full">
      <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
      <input className="input !pl-9 !py-2" placeholder="Namoz yoki qayd qidirish..." value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)} onKeyDown={onKey} />
      {open && q.trim() && (
        <div className="absolute left-0 right-0 mt-2 card p-2 animate-scale-in z-50 max-h-96 overflow-y-auto">
          {results.length === 0 ? <p className="px-3 py-4 text-sm text-slate-400 text-center">Natija topilmadi</p> :
            results.map((r, i) => (
              <button key={r.type + r.key + i} onMouseEnter={() => setActive(i)} onClick={() => go(r)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition ${i === active ? 'bg-brand-50 dark:bg-brand-500/20' : 'hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}>
                <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-brand-600"><PrayerIcon name={r.icon} size={15} /></span>
                <span className="flex-1 min-w-0"><span className="block text-sm font-medium truncate">{r.title}</span><span className="block text-[11px] text-slate-400">{r.sub}</span></span>
                {i === active && <CornerDownLeft size={14} className="text-slate-400" />}
              </button>
            ))}
        </div>
      )}
    </div>
  )
}
