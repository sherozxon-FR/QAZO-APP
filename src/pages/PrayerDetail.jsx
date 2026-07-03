import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { ArrowLeft, Plus, Minus, Trash2, Pencil, Check, CalendarPlus, History, Settings2, TrendingUp } from 'lucide-react'
import PrayerIcon from '../components/PrayerIcon'
import ProgressRing from '../components/ProgressRing'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import { useData } from '../context/DataContext'
import { prayerByKey } from '../lib/prayers'
import { seriesFromEntries, RANGE_LABEL } from '../lib/stats'
import { todayISO, fmtDate, timeAgo } from '../lib/utils'

export default function PrayerDetail() {
  const { key } = useParams()
  const navigate = useNavigate()
  const { db, tick } = useData()
  const p = prayerByKey(key)

  const [range, setRange] = useState('day')
  const [logModal, setLogModal] = useState(false)
  const [form, setForm] = useState({ date: todayISO(), count: 1, note: '' })
  const [editId, setEditId] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [initModal, setInitModal] = useState(false)
  const [initVal, setInitVal] = useState(0)

  if (!p) return <div className="card"><EmptyState title="Namoz topilmadi" action={<Link to="/namozlar" className="btn-primary"><ArrowLeft size={16}/> Ortga</Link>} /></div>

  const init = db.getInitial(p.key), done = db.performed(p.key), rem = db.remaining(p.key)
  const pct = init ? Math.min(100, (done / init) * 100) : 0
  const logs = db.getLogs(p.key)
  const series = seriesFromEntries(logs.map((l) => ({ date: l.date, value: l.count })), range)

  const quick = (n) => {
    db.addLog({ prayer: p.key, date: todayISO(), count: n, note: '' })
    db.logActivity('ado', `${p.name}: ${n} ta qazo ado qilindi`)
    toast.success(`${p.name} — ${n} ta ado qilindi ✅`)
  }
  const openNew = () => { setForm({ date: todayISO(), count: 1, note: '' }); setEditId(null); setLogModal(true) }
  const openEdit = (l) => { setForm({ date: l.date, count: l.count, note: l.note || '' }); setEditId(l.id); setLogModal(true) }
  const saveLog = () => {
    if (!form.count || form.count < 1) return toast.error("Son noto'g'ri")
    if (editId) { db.updateLog(editId, form); toast.success('Yangilandi') }
    else { db.addLog({ prayer: p.key, ...form }); db.logActivity('ado', `${p.name}: ${form.count} ta ado qilindi`); toast.success("Qo'shildi") }
    setLogModal(false)
  }
  const delLog = (l) => { db.removeLog(l.id); toast('Yozuv o\'chirildi', { icon: '🗑️' }) }
  const saveInit = () => { db.setInitial(p.key, initVal); db.logActivity('calc', `${p.name} jami qazo: ${initVal}`); toast.success('Saqlandi'); setInitModal(false) }

  return (
    <div className="max-w-3xl mx-auto space-y-5" key={tick}>
      <div className="flex items-center justify-between">
        <button className="btn-ghost" onClick={() => navigate(-1)}><ArrowLeft size={18} /> Ortga</button>
        <button className="btn-ghost border border-slate-200 dark:border-slate-700" onClick={() => { setInitVal(init); setInitModal(true) }}><Settings2 size={16} /> Jamini tahrirlash</button>
      </div>

      {/* Header */}
      <div className="card p-6" style={{ background: `linear-gradient(135deg, ${p.color}14, transparent)` }}>
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="p-4 rounded-2xl text-white shadow-soft" style={{ background: p.color }}><PrayerIcon name={p.icon} size={30} /></div>
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-bold">{p.name} <span className="text-base font-normal text-slate-400">({p.time})</span></h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Qolgan qazo: <b style={{ color: p.color }}>{rem}</b> ta</p>
          </div>
          <ProgressRing value={pct} color={p.color} size={90} stroke={8} label={rem === 0 ? 'Tugadi' : `${Math.round(pct)}%`} />
        </div>
        <div className="grid grid-cols-3 gap-3 mt-5 text-center">
          <div className="p-3 rounded-xl bg-white/60 dark:bg-slate-900/40"><p className="text-2xl font-bold" style={{ color: p.color }}>{rem}</p><p className="text-xs text-slate-400">Qoldi</p></div>
          <div className="p-3 rounded-xl bg-white/60 dark:bg-slate-900/40"><p className="text-2xl font-bold text-emerald-600">{done}</p><p className="text-xs text-slate-400">Ado qilingan</p></div>
          <div className="p-3 rounded-xl bg-white/60 dark:bg-slate-900/40"><p className="text-2xl font-bold text-slate-500">{init}</p><p className="text-xs text-slate-400">Jami</p></div>
        </div>
      </div>

      {/* Quick ado */}
      <div className="card p-5">
        <h2 className="font-semibold flex items-center gap-2 mb-3"><CalendarPlus size={18} className="text-brand-500" /> Bugun ado qildim</h2>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 5, 10].map((n) => (
            <button key={n} onClick={() => quick(n)} disabled={rem === 0}
              className="btn text-white hover:opacity-90 disabled:opacity-40" style={{ background: p.color }}>+{n}</button>
          ))}
          <button className="btn-ghost border border-slate-200 dark:border-slate-700" onClick={openNew}><Plus size={16} /> Boshqa sana / izoh bilan</button>
        </div>
        {rem === 0 && <p className="text-sm text-emerald-600 mt-3">🎉 Bu namoz bo'yicha barcha qazolar ado qilindi!</p>}
      </div>

      {/* Chart */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold flex items-center gap-2"><TrendingUp size={18} className="text-brand-500" /> Ado dinamikasi</h2>
          <div className="flex bg-slate-100 dark:bg-slate-700/50 rounded-xl p-1">
            {Object.keys(RANGE_LABEL).map((r) => (<button key={r} onClick={() => setRange(r)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${range === r ? 'bg-white dark:bg-slate-800 shadow text-brand-600' : 'text-slate-500'}`}>{RANGE_LABEL[r]}</button>))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={series} margin={{ left: -20, right: 6, top: 6 }}>
            <defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={p.color} stopOpacity={0.5} /><stop offset="100%" stopColor={p.color} stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.2)" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
            <Area type="monotone" dataKey="value" name="Ado" stroke={p.color} strokeWidth={3} fill="url(#pg)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* History */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold flex items-center gap-2"><History size={18} className="text-brand-500" /> Ado tarixi <span className="chip bg-slate-100 dark:bg-slate-700 text-slate-500">{logs.length}</span></h2>
          <button className="btn-primary !py-1.5" onClick={openNew}><Plus size={16} /> Qo'shish</button>
        </div>
        {logs.length === 0 ? <EmptyState title="Hozircha yozuv yo'q" hint="Yuqoridagi tugmalar orqali ado qilgan qazolaringizni belgilang." /> : (
          <div className="space-y-2">
            {logs.map((l) => (
              <div key={l.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40 group">
                <div className="w-10 h-10 rounded-xl grid place-items-center text-white font-bold shrink-0" style={{ background: p.color }}>+{l.count}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{fmtDate(l.date)}</p>
                  {l.note ? <p className="text-xs text-slate-400 truncate">{l.note}</p> : <p className="text-xs text-slate-400">{timeAgo(l.at)}</p>}
                </div>
                <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition">
                  <button className="btn-ghost !p-1.5" onClick={() => openEdit(l)}><Pencil size={14} /></button>
                  <button className="btn-ghost !p-1.5 text-rose-500" onClick={() => setConfirm(l)}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Log modal */}
      <Modal open={logModal} onClose={() => setLogModal(false)} title={editId ? 'Yozuvni tahrirlash' : 'Ado qilingan qazo'}
        footer={<><button className="btn-ghost" onClick={() => setLogModal(false)}>Bekor</button><button className="btn-primary" onClick={saveLog}><Check size={16} /> Saqlash</button></>}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium">Sana</label><input type="date" className="input mt-1" value={form.date} max={todayISO()} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            <div><label className="text-sm font-medium">Soni</label><input type="number" min="1" className="input mt-1" value={form.count} onChange={(e) => setForm({ ...form, count: Number(e.target.value) })} /></div>
          </div>
          <div><label className="text-sm font-medium">Izoh (ixtiyoriy)</label><input className="input mt-1" placeholder="Masalan: safar oldidan" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></div>
        </div>
      </Modal>

      {/* Initial modal */}
      <Modal open={initModal} onClose={() => setInitModal(false)} title={`${p.name} — jami qazo soni`}
        footer={<><button className="btn-ghost" onClick={() => setInitModal(false)}>Bekor</button><button className="btn-primary" onClick={saveInit}>Saqlash</button></>}>
        <p className="text-sm text-slate-400 mb-2">Ushbu namoz bo'yicha boshlang'ich (umumiy) qazo soni. Hisoblagichdan avtomatik to'ldiriladi yoki qo'lda kiritiladi.</p>
        <input type="number" min="0" className="input" value={initVal} onChange={(e) => setInitVal(Number(e.target.value))} autoFocus />
      </Modal>

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={() => delLog(confirm)} message="Ushbu ado yozuvini o'chirmoqchimisiz?" />
    </div>
  )
}
