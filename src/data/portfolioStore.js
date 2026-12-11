import { useCallback, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export const achievementYears = ['2023', '2024', '2025', '2026']
const MEDIA_BUCKET = 'portfolio-media'
const GITHUB_USER = import.meta.env.VITE_GITHUB_USERNAME?.trim() || '4Yurr'
const GITHUB_CACHE_KEY = `yur_github_works_v1_${GITHUB_USER.toLowerCase()}`
const GITHUB_CACHE_TTL_MS = 5 * 60 * 1000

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
  [...works].sort((a, b) => {
    const yearDiff = Number(b.year || 0) - Number(a.year || 0)
    if (yearDiff !== 0) return yearDiff
    return new Date(b.updatedAt || b.created_at || 0).getTime()
      - new Date(a.updatedAt || a.created_at || 0).getTime()
  })

const normalizeUrl = (url = '') =>
  String(url).trim().replace(/\/+$/, '').toLowerCase()

const formatRepoTitle = (name = '') =>
  String(name).replace(/[-_]+/g, ' ').trim()

const formatTopic = (topic = '') =>
  String(topic)
    .split('-')
    .map((part) => (part.length <= 3 ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1)))
    .join(' ')

const mapGithubRepoToWork = (repo) => {
  const stack = []
  if (repo.language) stack.push(repo.language)
  if (Array.isArray(repo.topics)) {
    repo.topics.forEach((topic) => {
      const label = formatTopic(topic)
      if (label && !stack.some((item) => item.toLowerCase() === label.toLowerCase())) {
        stack.push(label)
      }
    })
  }
  const created = repo.created_at || repo.pushed_at || ''
  return {
    id: `gh-${repo.id}`,
    title: formatRepoTitle(repo.name),
    year: created ? new Date(created).getFullYear() : new Date().getFullYear(),
    description: repo.description?.trim() || '',
    techStack: stack,
    liveUrl: repo.homepage?.trim() || '',
    repoUrl: repo.html_url || '',
    imageUrl: `https://opengraph.githubassets.com/1/${repo.owner?.login || GITHUB_USER}/${repo.name}`,
    created_at: created,
    updatedAt: repo.pushed_at || created,
    source: 'github',
  }
}

export async function fetchGithubWorks({ force = false } = {}) {
  if (!force) {
    try {
      const cached = JSON.parse(sessionStorage.getItem(GITHUB_CACHE_KEY) || 'null')
      if (cached && Date.now() - cached.ts < GITHUB_CACHE_TTL_MS && Array.isArray(cached.items)) {
        return cached.items
      }
    } catch { /* ignore storage errors */ }
  }

  const res = await fetch(
    `https://api.github.com/users/${encodeURIComponent(GITHUB_USER)}/repos?sort=pushed&per_page=100`,
    { headers: { Accept: 'application/vnd.github+json' } }
  )
  if (!res.ok) throw new Error(`GitHub API error (${res.status})`)
  const repos = await res.json()
  if (!Array.isArray(repos)) return []

  const items = repos
    .filter((repo) => !repo.fork && !repo.archived && repo.name?.toLowerCase() !== GITHUB_USER.toLowerCase())
    .map(mapGithubRepoToWork)

  try {
    sessionStorage.setItem(GITHUB_CACHE_KEY, JSON.stringify({ ts: Date.now(), items }))
  } catch { /* ignore storage quota */ }
  return items
}

const mergeWorks = (githubWorks, customWorks) => {
  const customByRepo = new Map()
  const standalone = []

  customWorks.forEach((item) => {
    const key = normalizeUrl(item.repoUrl)
    if (key) customByRepo.set(key, item)
    else standalone.push({ ...item, origin: 'manual', isSaved: true })
  })

  const merged = githubWorks.map((gh) => {
    const override = customByRepo.get(normalizeUrl(gh.repoUrl))
    if (!override) return { ...gh, origin: 'github', isSaved: false }
    customByRepo.delete(normalizeUrl(gh.repoUrl))
    return {
      ...gh,
      ...override,
      techStack: override.techStack?.length ? override.techStack : gh.techStack,
      liveUrl: override.liveUrl || gh.liveUrl,
      imageUrl: override.imageUrl || gh.imageUrl,
      description: override.description || gh.description,
      origin: 'github-custom',
      isSaved: true,
    }
  })

  // Include any Supabase custom entries whose repoUrl wasn't in the public GitHub list.
  customByRepo.forEach((item) => merged.push({ ...item, origin: 'manual', isSaved: true }))
  return sortWorks([...merged, ...standalone])
}

export async function fetchMergedWorks({ force = false } = {}) {
  const [ghResult, customResult] = await Promise.allSettled([
    fetchGithubWorks({ force }),
    fetchTable('works'),
  ])
  const ghItems = ghResult.status === 'fulfilled' ? ghResult.value : []
  const customItems = customResult.status === 'fulfilled' ? customResult.value : []
  const items = mergeWorks(ghItems, customItems)
  const error = ghResult.status === 'rejected' && items.length === 0
    ? (ghResult.reason?.message || 'Gagal memuat repositori GitHub.')
    : null
  return { items, error }
}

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

export const useWorks = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async ({ force = false } = {}) => {
    setLoading(true)
    setError(null)
    const { items, error: loadError } = await fetchMergedWorks({ force })
    setData(items)
    setError(loadError)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const refresh = useCallback(() => load({ force: true }), [load])
  return { data, loading, error, refresh }
}
export const useExperiences = () => usePortfolioTable('experiences')
export const useAchievements = () => usePortfolioTable('achievements')
export { isSupabaseConfigured }
