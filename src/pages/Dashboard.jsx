import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { Target, CheckCircle2, TrendingUp, CalendarClock, Plus, ArrowRight, Flame, Calculator } from 'lucide-react'
import StatCard from '../components/StatCard'
import ProgressRing from '../components/ProgressRing'
import PrayerIcon from '../components/PrayerIcon'
import { useData } from '../context/DataContext'
import { useSettings } from '../context/SettingsContext'
import { PRAYERS } from '../lib/prayers'
import { seriesFromEntries, RANGE_LABEL } from '../lib/stats'
import { daysToYMD, todayISO, fmtDate, timeAgo } from '../lib/utils'

export default function Dashboard() {
  const { db, tick } = useData()
  const { settings } = useSettings()
  const [range, setRange] = useState('day')

  const totalInit = PRAYERS.reduce((s, p) => s + db.getInitial(p.key), 0)
  const totalDone = PRAYERS.reduce((s, p) => s + db.performed(p.key), 0)
  const totalRem = PRAYERS.reduce((s, p) => s + db.remaining(p.key), 0)
  const pct = totalInit ? Math.round((totalDone / totalInit) * 100) : 0
  const t = todayISO()
  const doneToday = db.getLogs().filter((l) => l.date === t).reduce((s, l) => s + l.count, 0)

  const allLogs = db.getLogs()
  const series = seriesFromEntries(allLogs.map((l) => ({ date: l.date, value: l.count })), range)
  const activity = db.getState().activity || []

  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Xayrli tong' : hour < 18 ? 'Xayrli kun' : 'Xayrli kech'

  const quick = (p) => { db.addLog({ prayer: p.key, date: t, count: 1 }); db.logActivity('ado', `${p.name}: 1 ta ado qilindi`); toast.success(`${p.name} +1 ✅`) }

  return (
    <div className="space-y-6" key={tick}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{greet}, {settings.name}! 🤲</h1>
          <p className="text-slate-500 dark:text-slate-400">{fmtDate(t)} — bugun {doneToday} ta qazo ado qildingiz.</p>
        </div>
        <Link to="/hisoblash" className="btn-ghost border border-slate-200 dark:border-slate-700"><Calculator size={16} /> Qazo hisoblash</Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Target} label="Qolgan qazo" value={totalRem} sub={daysToYMD(Math.round(totalRem / 6))} gradient="from-rose-500 to-red-600" />
        <StatCard icon={CheckCircle2} label="Ado qilingan" value={totalDone} sub={`${totalInit} tadan`} gradient="from-emerald-500 to-green-600" />
        <StatCard icon={TrendingUp} label="Bajarilish" value={pct + '%'} gradient="from-brand-500 to-brand-600" />
        <StatCard icon={CalendarClock} label="Bugun" value={doneToday} sub="ado qilindi" gradient="from-violet-500 to-purple-600" />
      </div>

      {/* Progress + quick ado */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="card p-5 flex flex-col items-center justify-center text-center">
          <ProgressRing value={pct} size={130} stroke={11} label={`${pct}%`} />
          <p className="mt-4 font-semibold">Umumiy jarayon</p>
          <p className="text-sm text-slate-400">{totalDone} / {totalInit} ado qilingan</p>
        </div>

        <div className="card p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold flex items-center gap-2"><Flame size={18} className="text-orange-500" /> Bugun tez ado qilish</h2>
            <Link to="/namozlar" className="text-sm text-brand-600 flex items-center gap-1">Barchasi <ArrowRight size={14} /></Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {PRAYERS.map((p) => {
              const rem = db.remaining(p.key)
              return (
                <div key={p.key} className="flex items-center gap-2 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                  <Link to={`/namoz/${p.key}`} className="flex items-center gap-2 flex-1 min-w-0">
                    <span className="p-1.5 rounded-lg text-white shrink-0" style={{ background: p.color }}><PrayerIcon name={p.icon} size={15} /></span>
                    <span className="min-w-0"><span className="block text-sm font-medium truncate">{p.name}</span><span className="block text-[11px] text-slate-400">{rem} qoldi</span></span>
                  </Link>
                  <button onClick={() => quick(p)} disabled={rem === 0} className="w-8 h-8 rounded-full text-white grid place-items-center shrink-0 disabled:opacity-40 hover:opacity-90" style={{ background: p.color }}><Plus size={16} /></button>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div><h2 className="font-semibold flex items-center gap-2"><TrendingUp size={18} className="text-brand-500" /> Ado dinamikasi</h2><p className="text-xs text-slate-400">Kun / hafta / oy / yil kesimida</p></div>
          <div className="flex bg-slate-100 dark:bg-slate-700/50 rounded-xl p-1">
            {Object.keys(RANGE_LABEL).map((r) => (<button key={r} onClick={() => setRange(r)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${range === r ? 'bg-white dark:bg-slate-800 shadow text-brand-600' : 'text-slate-500'}`}>{RANGE_LABEL[r]}</button>))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={series} margin={{ left: -20, right: 6, top: 6 }}>
            <defs><linearGradient id="dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="rgb(var(--brand-500))" stopOpacity={0.5} /><stop offset="100%" stopColor="rgb(var(--brand-500))" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.2)" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
            <Area type="monotone" dataKey="value" name="Ado" stroke="rgb(var(--brand-500))" strokeWidth={3} fill="url(#dg)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Activity */}
      <div className="card p-5">
        <h2 className="font-semibold mb-3 flex items-center gap-2"><Flame size={18} className="text-orange-500" /> So'nggi faoliyat</h2>
        <div className="space-y-1">
          {activity.slice(0, 6).map((a) => (
            <div key={a.id} className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40">
              <span className="w-2 h-2 mt-1.5 rounded-full bg-brand-500 shrink-0" />
              <div className="flex-1"><p className="text-sm">{a.text}</p><p className="text-[11px] text-slate-400">{timeAgo(a.at)}</p></div>
            </div>
          ))}
          {activity.length === 0 && <p className="text-sm text-slate-400 py-4 text-center">Faoliyat yo'q</p>}
        </div>
      </div>
    </div>
  )
}
