import { useEffect, useRef } from 'react'
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Prayers from './pages/Prayers'
import PrayerDetail from './pages/PrayerDetail'
import Calculator from './pages/Calculator'
import Stats from './pages/Stats'
import Settings from './pages/Settings'
import { useSettings } from './context/SettingsContext'

function StartRedirect() {
  const { settings } = useSettings(); const navigate = useNavigate(); const loc = useLocation(); const done = useRef(false)
  useEffect(() => {
    if (done.current) return; done.current = true
    if (loc.pathname === '/' && settings.startPage && settings.startPage !== '/') navigate(settings.startPage, { replace: true })
  }, [])
  return null
}

export default function App() {
  return (
    <Layout>
      <StartRedirect />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/namozlar" element={<Prayers />} />
        <Route path="/namoz/:key" element={<PrayerDetail />} />
        <Route path="/hisoblash" element={<Calculator />} />
        <Route path="/statistika" element={<Stats />} />
        <Route path="/sozlamalar" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
