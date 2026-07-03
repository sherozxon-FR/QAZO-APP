import { createContext, useContext, useEffect, useState } from 'react'
import * as db from '../lib/db'
const DataCtx = createContext(null)
export function DataProvider({ children }) {
  const [tick, setTick] = useState(0)
  useEffect(() => db.subscribe(() => setTick((n) => n + 1)), [])
  return <DataCtx.Provider value={{ tick, db }}>{children}</DataCtx.Provider>
}
export const useData = () => useContext(DataCtx)
