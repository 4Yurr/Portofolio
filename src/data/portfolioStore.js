import { useCallback, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export const achievementYears = ['2023', '2024', '2025', '2026']
const MEDIA_BUCKET = 'portfolio-media'

export const LS_KEYS = {
  works: 'yurr_portfolio_v2_works',
  experiences: 'yurr_portfolio_v2_experiences',
  achievements: 'yurr_portfolio_v2_achievements',
}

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
  } catch { /* quota exceeded */ }
}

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

const sortByTable = (table, items) => {
  if (table === 'works') return sortWorks(items)
  if (table === 'experiences') return sortExperiences(items)
  return items
}

// ─── DB snake_case <-> UI camelCase mapping ──────────────────────────────────
const fromRow = (table, row) => {
  if (!row) return row
  if (table === 'works') {
    return {
      id: row.id,
      title: row.title ?? '',
      year: row.year ?? '',
      description: row.description ?? '',
      techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
      liveUrl: row.live_url ?? '',
      repoUrl: row.repo_url ?? '',
      imageUrl: row.image_url ?? '',
      created_at: row.created_at,
    }
  }
  if (table === 'experiences') {
    return {
      id: row.id,
      role: row.role ?? '',
      organization: row.organization ?? '',
      year: row.year ?? '',
      location: row.location ?? '',
      description: row.description ?? '',
      highlights: Array.isArray(row.highlights) ? row.highlights : [],
      logoUrl: row.logo_url ?? '',
      created_at: row.created_at,
    }
  }
  return {
    id: row.id,
    title: row.title ?? '',
    issuer: row.issuer ?? '',
    year: row.year ?? '',
    level: row.level ?? '',
    description: row.description ?? '',
    credentialUrl: row.credential_url ?? '',
    imageUrl: row.image_url ?? '',
    created_at: row.created_at,
  }
}

const toRow = (table, item) => {
  if (table === 'works') {
    return {
      id: item.id,
      title: item.title,
      year: Number(item.year),
      description: item.description,
      tech_stack: Array.isArray(item.techStack) ? item.techStack : [],
      live_url: item.liveUrl || '',
      repo_url: item.repoUrl || '',
      image_url: item.imageUrl || '',
      created_at: item.created_at,
    }
  }
  if (table === 'experiences') {
    return {
      id: item.id,
      role: item.role,
      organization: item.organization,
      year: item.year,
      location: item.location || '',
      description: item.description || '',
      highlights: Array.isArray(item.highlights) ? item.highlights : [],
      logo_url: item.logoUrl || '',
      created_at: item.created_at,
    }
  }
  return {
    id: item.id,
    title: item.title,
    issuer: item.issuer || '',
    year: String(item.year),
    level: item.level || '',
    description: item.description || '',
    credential_url: item.credentialUrl || '',
    image_url: item.imageUrl || '',
    created_at: item.created_at,
  }
}

// ─── CRUD operations (Supabase when configured, localStorage fallback) ───────
export async function fetchTable(table) {
  if (!isSupabaseConfigured) {
    return sortByTable(table, readLS(LS_KEYS[table]) ?? [])
  }
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return sortByTable(table, (data ?? []).map((row) => fromRow(table, row)))
}

export async function upsertTableItem(table, item) {
  if (!isSupabaseConfigured) {
    const current = readLS(LS_KEYS[table]) ?? []
    const exists = current.some((i) => i.id === item.id)
    const next = sortByTable(
      table,
      exists ? current.map((i) => (i.id === item.id ? item : i)) : [item, ...current]
    )
    writeLS(LS_KEYS[table], next)
    return item
  }
  const { data, error } = await supabase
    .from(table)
    .upsert(toRow(table, item))
    .select()
    .single()
  if (error) throw error
  return fromRow(table, data)
}

export async function deleteTableItem(table, id) {
  if (!isSupabaseConfigured) {
    const current = readLS(LS_KEYS[table]) ?? []
    writeLS(LS_KEYS[table], current.filter((i) => i.id !== id))
    return
  }
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) throw error
}

const compressImage = (file, maxW = 1200, quality = 0.82) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    const objectUrl = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(objectUrl)
      if (!isSupabaseConfigured) {
        resolve({ dataUrl: canvas.toDataURL('image/webp', quality) })
        return
      }
      canvas.toBlob(
        (blob) => (blob ? resolve({ blob }) : reject(new Error('Gagal memproses gambar.'))),
        'image/webp',
        quality
      )
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Gambar tidak valid.'))
    }
    img.src = objectUrl
  })

export async function uploadMedia(folder, file) {
  const compressed = await compressImage(file)
  if (!isSupabaseConfigured) return compressed.dataUrl

  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`
  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(filePath, compressed.blob, { contentType: 'image/webp', upsert: false })
  if (error) throw error

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(filePath)
  return data.publicUrl
}

// ─── Reactive read hook ──────────────────────────────────────────────────────
const usePortfolioTable = (table) => {
  const [data, setData] = useState(() =>
    isSupabaseConfigured ? [] : sortByTable(table, readLS(LS_KEYS[table]) ?? [])
  )
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const items = await fetchTable(table)
      setData(items)
    } catch (err) {
      setError(err?.message || 'Gagal memuat data.')
    } finally {
      setLoading(false)
    }
  }, [table])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      const lsKey = LS_KEYS[table]
      const onStorage = (e) => {
        if (e.key === lsKey) {
          try {
            setData(sortByTable(table, e.newValue ? JSON.parse(e.newValue) : []))
          } catch { /* ignore */ }
        }
      }
      window.addEventListener('storage', onStorage)
      return () => window.removeEventListener('storage', onStorage)
    }

    let cancelled = false
    fetchTable(table)
      .then((items) => {
        if (!cancelled) {
          setData(items)
          setError(null)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Gagal memuat data.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [table])

  return { data, loading, error, refresh }
}

export const useWorks = () => usePortfolioTable('works')
export const useExperiences = () => usePortfolioTable('experiences')
export const useAchievements = () => usePortfolioTable('achievements')
export { isSupabaseConfigured }
