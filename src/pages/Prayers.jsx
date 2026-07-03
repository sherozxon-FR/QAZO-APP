import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import PrayerIcon from '../components/PrayerIcon'
import ProgressRing from '../components/ProgressRing'
import { useData } from '../context/DataContext'
import { PRAYERS } from '../lib/prayers'

export default function Prayers() {
  const { db, tick } = useData()
  return (
    <div className="space-y-5" key={tick}>
      <div>
        <h1 className="text-2xl font-bold">Namozlar</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Har bir namoz uchun alohida qazo hisobi va tarix.</p>
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {PRAYERS.map((p) => {
          const init = db.getInitial(p.key), done = db.performed(p.key), rem = db.remaining(p.key)
          const pct = init ? Math.min(100, (done / init) * 100) : 0
          return (
            <Link key={p.key} to={`/namoz/${p.key}`} className="card p-5 hover:shadow-md transition group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl text-white" style={{ background: p.color }}><PrayerIcon name={p.icon} size={20} /></div>
                  <div><p className="font-semibold">{p.name}</p><p className="text-xs text-slate-400">{p.time}</p></div>
                </div>
                <ProgressRing value={pct} color={p.color} size={54} label={rem === 0 ? '✓' : `${Math.round(pct)}%`} />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                <div><p className="text-lg font-bold" style={{ color: p.color }}>{rem}</p><p className="text-[11px] text-slate-400">Qoldi</p></div>
                <div><p className="text-lg font-bold text-emerald-600">{done}</p><p className="text-[11px] text-slate-400">Ado</p></div>
                <div><p className="text-lg font-bold text-slate-500">{init}</p><p className="text-[11px] text-slate-400">Jami</p></div>
              </div>
              <div className="flex items-center justify-end mt-3 text-sm text-brand-600 opacity-0 group-hover:opacity-100 transition"><span className="flex items-center gap-1">Ochish <ArrowRight size={14} /></span></div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
