import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Calculator as CalcIcon, CalendarRange, Sparkles, ArrowRight, Info } from 'lucide-react'
import PrayerIcon from '../components/PrayerIcon'
import ConfirmDialog from '../components/ConfirmDialog'
import { useData } from '../context/DataContext'
import { PRAYERS } from '../lib/prayers'
import { daysBetween, daysToYMD, fmtDate, todayISO } from '../lib/utils'

export default function Calculator() {
  const { db, tick } = useData()
  const navigate = useNavigate()
  const meta = db.getMeta()
  const [from, setFrom] = useState(meta.from || '')
  const [to, setTo] = useState(meta.to || '')
  const [confirm, setConfirm] = useState(false)

  const days = daysBetween(from, to)
  const total = days * PRAYERS.length

  const apply = () => {
    db.calc(from, to)
    toast.success(`Hisoblandi: har namozga ${days} ta`)
    navigate('/')
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5" key={tick}>
      <div>
        <h1 className="text-2xl font-bold">Qazo hisoblash</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Namoz o'qilmagan davrni kiriting — har namoz bo'yicha qazo soni avtomatik hisoblanadi.</p>
      </div>

      {/* Info */}
      <div className="card p-4 flex gap-3 items-start bg-brand-50 dark:bg-brand-500/10 border-brand-100 dark:border-brand-500/20">
        <Info size={18} className="text-brand-600 shrink-0 mt-0.5" />
        <p className="text-sm text-slate-600 dark:text-slate-300">
          <b>Boshlanish</b> — balog'atga yetgan (namoz farz bo'lgan) sana. <b>Tugash</b> — namozni muntazam o'qishni boshlagan sana.
          Oradagi har bir kun uchun 5 vaqt farz + Vitr (vojib) qazo hisoblanadi.
        </p>
      </div>

      {/* Form */}
      <div className="card p-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium flex items-center gap-1.5"><CalendarRange size={15} /> Boshlanish sanasi</label>
            <input type="date" className="input mt-1.5" value={from} max={todayISO()} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium flex items-center gap-1.5"><CalendarRange size={15} /> Tugash sanasi</label>
            <input type="date" className="input mt-1.5" value={to} max={todayISO()} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>

        {from && to && days === 0 && <p className="text-sm text-rose-500 mt-3">Tugash sanasi boshlanishdan keyin bo'lishi kerak.</p>}

        {days > 0 && (
          <div className="mt-6 animate-fade-in">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 text-center"><p className="text-2xl font-bold text-brand-600">{days}</p><p className="text-xs text-slate-400">kun</p></div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 text-center"><p className="text-2xl font-bold text-brand-600">{total}</p><p className="text-xs text-slate-400">jami qazo (6 namoz)</p></div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 text-center col-span-2 sm:col-span-1"><p className="text-lg font-bold text-brand-600">{daysToYMD(days)}</p><p className="text-xs text-slate-400">davr</p></div>
            </div>
            <p className="text-sm font-medium mb-2">Har namoz bo'yicha:</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PRAYERS.map((p) => (
                <div key={p.key} className="flex items-center gap-2 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                  <span className="p-1.5 rounded-lg text-white" style={{ background: p.color }}><PrayerIcon name={p.icon} size={15} /></span>
                  <span className="text-sm flex-1">{p.name}</span>
                  <b className="text-sm" style={{ color: p.color }}>{days}</b>
                </div>
              ))}
            </div>
            <button className="btn-primary w-full mt-5" onClick={() => setConfirm(true)}><Sparkles size={17} /> Hisoblab, qo'llash</button>
          </div>
        )}
      </div>

      {/* Current state */}
      {meta.days > 0 && (
        <div className="card p-5">
          <h2 className="font-semibold mb-1">Joriy hisob</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {meta.from && meta.to ? <>Davr: {fmtDate(meta.from)} — {fmtDate(meta.to)} ({meta.days} kun)</> : 'Qo\'lda kiritilgan'}
          </p>
          <button className="btn-ghost mt-3 text-brand-600" onClick={() => navigate('/namozlar')}>Namozlarni ko'rish <ArrowRight size={15} /></button>
        </div>
      )}

      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} onConfirm={apply}
        title="Qazoni qayta hisoblash" confirmText="Ha, qo'llash"
        message={`Har namoz bo'yicha boshlang'ich qazo ${days} taga o'rnatiladi. Bu avvalgi "jami" qiymatlarni almashtiradi (ado tarixi saqlanadi). Davom etasizmi?`} />
    </div>
  )
}
