/**
 * portfolioStore.js
 * localStorage-ONLY data store (Supabase removed temporarily).
 * Keys are versioned to avoid collisions with any old data.
 */

import { useCallback, useEffect, useState } from 'react'

// ─── Storage keys (v2) ───────────────────────────────────────────────────────
export const achievementYears = ['2023', '2024', '2025', '2026']

export const LS_KEYS = {
  works:        'yurr_portfolio_v2_works',
  experiences:  'yurr_portfolio_v2_experiences',
  achievements: 'yurr_portfolio_v2_achievements',
}

// ─── LocalStorage helpers ────────────────────────────────────────────────────
export const readLS = (key) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const writeLS = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch { /* quota exceeded — silently ignore */ }
}

// ─── Generic reactive hook ───────────────────────────────────────────────────
export const sortWorks = (works = []) =>
  [...works].sort((a, b) => Number(b.year || 0) - Number(a.year || 0))

export const sortExperiences = (experiences = []) =>
  [...experiences].sort((a, b) => {
    const getStartYear = (item) => {
      const match = String(item.year || item.period || '').match(/\d{4}/)
      return match ? Number(match[0]) : Infinity
    }
    return getStartYear(a) - getStartYear(b)
  })

const useLocalTable = (lsKey) => {
  const [data, setData] = useState(() => readLS(lsKey) ?? [])
  const [loading] = useState(false)

  // Listen for cross-tab / admin-panel writes via storage event
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === lsKey) {
        try {
          setData(e.newValue ? JSON.parse(e.newValue) : [])
        } catch { /* ignore */ }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [lsKey])

  const refresh = useCallback(() => {
    setData(readLS(lsKey) ?? [])
  }, [lsKey])

  const save = useCallback((items) => {
    writeLS(lsKey, items)
    setData(items)
  }, [lsKey])

  return { data, loading, refresh, save }
}

// ─── Public hooks ─────────────────────────────────────────────────────────────
export const useWorks = () => {
  const table = useLocalTable(LS_KEYS.works)
  return { ...table, data: sortWorks(table.data) }
}
export const useExperiences = () => {
  const table = useLocalTable(LS_KEYS.experiences)
  return { ...table, data: sortExperiences(table.data) }
}
export const useAchievements = () => useLocalTable(LS_KEYS.achievements)

// ─── Seed helpers (use from browser console) ─────────────────────────────────
export const seedWorks        = (items) => writeLS(LS_KEYS.works,        items)
export const seedExperiences  = (items) => writeLS(LS_KEYS.experiences,  items)
export const seedAchievements = (items) => writeLS(LS_KEYS.achievements, items)
