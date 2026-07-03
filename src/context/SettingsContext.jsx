import { createContext, useContext, useEffect, useState } from 'react'
import { local } from '../lib/storage'
import { applyAccent } from '../lib/accents'
const SettingsCtx = createContext(null)
const DEFAULTS = { name: 'Talaba', accent: 'sky', startPage: '/' }
export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => ({ ...DEFAULTS, ...local.get('settings', {}) }))
  useEffect(() => { applyAccent(settings.accent) }, [settings.accent])
  useEffect(() => { local.set('settings', settings) }, [settings])
  const update = (patch) => setSettings((s) => ({ ...s, ...patch }))
  const initial = (settings.name || 'T').trim().charAt(0).toUpperCase() || 'T'
  return <SettingsCtx.Provider value={{ settings, update, initial }}>{children}</SettingsCtx.Provider>
}
export const useSettings = () => useContext(SettingsCtx)
