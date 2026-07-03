import { Sunrise, Sun, CloudSun, Sunset, Moon, Star } from 'lucide-react'
const MAP = { Sunrise, Sun, CloudSun, Sunset, Moon, Star }
export default function PrayerIcon({ name, ...props }) {
  const I = MAP[name] || Star
  return <I {...props} />
}
