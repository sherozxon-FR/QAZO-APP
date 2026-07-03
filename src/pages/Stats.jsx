import { useState } from 'react'
import {
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from 'recharts'
import { BarChart3, Target, CheckCircle2, CalendarClock, TrendingUp, Flame } from 'lucide-react'
import StatCard from '../components/StatCard'
import { useData } from '../context/DataContext'
import { PRAYERS } from '../lib/prayers'
import { seriesFromEntries, RANGE_LABEL } from '../lib/stats'
import { daysToYMD, fmtDate, isoDaysAgo } from '../lib/utils'

export default function Stats() {
  const { db, tick } = useData()
  const [range, setRange] = useState('day')

  const totalInit = PRAYERS.reduce((s, p) => s + db.getInitial(p.key), 0)
  const totalDone = PRAYERS.reduce((s, p) => s + db.performed(p.key), 0)
  const totalRem = PRAYERS.reduce((s, p) => s + db.remaining(p.key), 0)
  const pct = totalInit ? Math.round((totalDone / totalInit) * 100) : 0

  const allLogs = db.getLogs()
  const adoSeries = seriesFromEntries(allLogs.map((l) => ({ date: l.date, value: l.count })), range)

  const perPrayer = PRAYERS.map((p) => ({ name: p.name, qoldi: db.remaining(p.key), ado: db.performed(p.key), color: p.color }))
  const pieRem = PRAYERS.map((p) => ({ name: p.name, value: db.remaining(p.key), color: p.color })).filter((x) => x.value > 0)

  // Prognoz: so'nggi 30 kun o'rtacha kunlik ado
  const since = isoDaysAgo(30)
  const recent = allLogs.filter((l) => l.date >= since)
  const recentSum = recent.reduce((s, l) => s + l.count, 0)
  const perDay = recentSum / 30
  const daysNeeded = perDay > 0 ? Math.ceil(totalRem / perDay) : null
  const finishDate = daysNeeded ? (() => { const d = new Date(); d.setDate(d.getDate() + daysNeeded); return d.toISOString() })() : null

  // Streak: ketma-ket ado qilingan kunlar
  const dates = new Set(allLogs.map((l) => l.date))
  let streak = 0
  for (let i = 0; i < 400; i++) { const k = isoDaysAgo(i); if (dates.has(k)) streak++; else if (i === 0) continue; else break }

  return (
    <div className="space-y-6" key={tick}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Statistika</h1><p className="text-slate-500 dark:text-slate-400 text-sm">Qazo ado qilish jarayonini tahlil qiling.</p></div>
        <div className="flex bg-slate-100 dark:bg-slate-700/50 rounded-xl p-1">
          {Object.keys(RANGE_LABEL).map((r) => (<button key={r} onClick={() => setRange(r)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${range === r ? 'bg-white dark:bg-slate-800 shadow text-brand-600' : 'text-slate-500'}`}>{RANGE_LABEL[r]}</button>))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Target} label="Qolgan qazo" value={totalRem} sub={daysToYMD(Math.round(totalRem / 6)) + ' (namoz-kun)'} gradient="from-rose-500 to-red-600" />
        <StatCard icon={CheckCircle2} label="Ado qilingan" value={totalDone} sub={`${totalInit} tadan`} gradient="from-emerald-500 to-green-600" />
        <StatCard icon={TrendingUp} label="Bajarilish" value={pct + '%'} gradient="from-brand-500 to-brand-600" />
        <StatCard icon={Flame} label="Ketma-ket kun" value={streak} sub="ado qilingan" gradient="from-orange-500 to-amber-600" />
      </div>

      {/* Projection */}
      <div className="card p-5 flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-brand-100 dark:bg-brand-500/20 text-brand-600"><CalendarClock size={22} /></div>
          <div>
            <p className="font-semibold">Tugash prognozi</p>
            <p className="text-sm text-slate-400">So'nggi 30 kun o'rtachasi: kuniga {perDay.toFixed(1)} ta ado</p>
          </div>
        </div>
        <div className="text-center sm:text-right">
          {finishDate ? <><p className="text-lg font-bold text-brand-600">{fmtDate(finishDate)}</p><p className="text-xs text-slate-400">~{daysNeeded} kundan keyin</p></>
            : <p className="text-sm text-slate-400">Ma'lumot yetarli emas — ado qilishni boshlang</p>}
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-4"><BarChart3 size={18} className="text-brand-500" /> Ado — {RANGE_LABEL[range]} kesimida</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={adoSeries} margin={{ left: -20, right: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.2)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} cursor={{ fill: 'rgba(99,102,241,.08)' }} />
              <Bar dataKey="value" name="Ado" fill="rgb(var(--brand-500))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-4"><Target size={18} className="text-rose-500" /> Qolgan qazo taqsimoti</h2>
          {pieRem.length === 0 ? <p className="text-center text-emerald-600 py-16">🎉 Barcha qazolar ado qilingan!</p> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieRem} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>{pieRem.map((s, i) => <Cell key={i} fill={s.color} />)}</Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Per prayer stacked */}
      <div className="card p-5">
        <h2 className="font-semibold flex items-center gap-2 mb-4"><BarChart3 size={18} className="text-brand-500" /> Namozlar bo'yicha (ado / qolgan)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={perPrayer} margin={{ left: -20, right: 6 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.2)" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} cursor={{ fill: 'rgba(99,102,241,.06)' }} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="ado" name="Ado qilingan" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
            <Bar dataKey="qoldi" name="Qolgan" stackId="a" fill="#f43f5e" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
