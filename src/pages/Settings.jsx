import { useState } from 'react'
import toast from 'react-hot-toast'
import { Palette, Sun, Moon, Home, Download, Upload, RotateCcw, Check, User } from 'lucide-react'
import ConfirmDialog from '../components/ConfirmDialog'
import { useTheme } from '../context/ThemeContext'
import { useSettings } from '../context/SettingsContext'
import { useData } from '../context/DataContext'
import { ACCENTS } from '../lib/accents'

const PAGES = [['/', 'Bosh sahifa'], ['/namozlar', 'Namozlar'], ['/hisoblash', 'Qazo hisoblash'], ['/statistika', 'Statistika']]

function Section({ icon: Icon, title, children }) {
  return <div className="card p-5"><h2 className="font-semibold flex items-center gap-2 mb-4"><Icon size={18} className="text-brand-500" /> {title}</h2>{children}</div>
}

export default function Settings() {
  const { theme, toggle } = useTheme()
  const { settings, update } = useSettings()
  const { db, tick } = useData()
  const [resetOpen, setResetOpen] = useState(false)
  const [name, setName] = useState(settings.name)

  const exportData = () => {
    const blob = new Blob([db.exportJSON()], { type: 'application/json' })
    const url = URL.createObjectURL(blob); const a = document.createElement('a')
    a.href = url; a.download = `qazo-backup-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url)
    toast.success('Zaxira yuklandi')
  }
  const importData = (e) => {
    const file = e.target.files?.[0]; if (!file) return
    const r = new FileReader(); r.onload = () => { try { db.importJSON(r.result); toast.success('Import qilindi') } catch { toast.error('Fayl xato') } }
    r.readAsText(file); e.target.value = ''
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6" key={tick}>
      <div><h1 className="text-2xl font-bold">Sozlamalar</h1><p className="text-slate-500 dark:text-slate-400 text-sm">Ilovani o'zingizga moslang.</p></div>

      <Section icon={User} title="Profil">
        <label className="text-sm font-medium">Ism</label>
        <div className="flex gap-2 mt-1.5">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn-primary shrink-0" onClick={() => { const v = name.trim() || 'Talaba'; update({ name: v }); setName(v); toast.success('Saqlandi') }}><Check size={16} /></button>
        </div>
      </Section>

      <Section icon={Palette} title="Ko'rinish">
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Tema</span>
            <div className="flex bg-slate-100 dark:bg-slate-700/50 rounded-xl p-1">
              <button onClick={() => theme === 'dark' && toggle()} className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${theme === 'light' ? 'bg-white dark:bg-slate-800 shadow text-brand-600' : 'text-slate-500'}`}><Sun size={14} /> Yorug'</button>
              <button onClick={() => theme === 'light' && toggle()} className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${theme === 'dark' ? 'bg-white dark:bg-slate-800 shadow text-brand-600' : 'text-slate-500'}`}><Moon size={14} /> Tungi</button>
            </div>
          </div>
          <div>
            <span className="text-sm font-medium">Brend rangi</span>
            <div className="flex flex-wrap gap-2.5 mt-2">
              {Object.entries(ACCENTS).map(([key, a]) => (
                <button key={key} onClick={() => update({ accent: key })} title={a.label}
                  className={`w-10 h-10 rounded-full grid place-items-center transition ${settings.accent === key ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-800' : ''}`} style={{ background: a.hex }}>
                  {settings.accent === key && <Check size={18} className="text-white" />}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="text-sm font-medium flex items-center gap-1"><Home size={14} /> Boshlang'ich sahifa</span>
            <select className="input mt-2" value={settings.startPage} onChange={(e) => update({ startPage: e.target.value })}>
              {PAGES.map(([to, label]) => <option key={to} value={to}>{label}</option>)}
            </select>
          </div>
        </div>
      </Section>

      <Section icon={Download} title="Ma'lumotlar">
        <p className="text-sm text-slate-400 mb-4">Barcha ma'lumot brauzeringizda (localStorage) saqlanadi. Zaxira oling yoki tiklang.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost border border-slate-200 dark:border-slate-700" onClick={exportData}><Download size={16} /> Eksport (JSON)</button>
          <label className="btn-ghost border border-slate-200 dark:border-slate-700 cursor-pointer"><Upload size={16} /> Import<input type="file" accept="application/json" className="hidden" onChange={importData} /></label>
          <button className="btn-ghost border border-rose-200 dark:border-rose-800 text-rose-600" onClick={() => setResetOpen(true)}><RotateCcw size={16} /> Boshlang'ich holatga qaytarish</button>
        </div>
      </Section>

      <ConfirmDialog open={resetOpen} onClose={() => setResetOpen(false)} onConfirm={() => { db.resetAll(); toast.success('Tiklandi') }}
        title="Ma'lumotlarni tiklash" confirmText="Tiklash"
        message="Barcha qazo hisobi va ado tarixi namuna ma'lumotlar bilan almashtiriladi. Davom etasizmi?" />
    </div>
  )
}
