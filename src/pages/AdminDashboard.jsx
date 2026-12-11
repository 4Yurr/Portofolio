import { useCallback, useEffect, useRef, useState } from 'react'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import {
  FiPlus, FiEdit2, FiTrash2, FiSave, FiX, FiUpload,
  FiLogOut, FiGrid, FiBriefcase, FiAward, FiImage, FiRefreshCw, FiRotateCcw,
} from 'react-icons/fi'
import {
  achievementYears,
  deleteTableItem,
  fetchMergedWorks,
  fetchTable,
  isSupabaseConfigured,
  uploadMedia,
  upsertTableItem,
} from '../data/portfolioStore'

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

const TABS = [
  { key: 'works',        label: 'Karya',                  icon: FiGrid },
  { key: 'experiences',  label: 'Organisasi & Pengalaman', icon: FiBriefcase },
  { key: 'achievements', label: 'Achievement',             icon: FiAward },
]

const FIELDS = {
  works: [
    { key: 'title',       label: 'Judul Proyek',   type: 'text',     required: true },
    { key: 'year',        label: 'Tahun',          type: 'number',   required: true },
    { key: 'description', label: 'Deskripsi',      type: 'textarea', required: true },
    { key: 'techStack',   label: 'Tech Stack (pisahkan koma)', type: 'text' },
    { key: 'liveUrl',     label: 'Live URL',       type: 'url' },
    { key: 'repoUrl',     label: 'GitHub URL',     type: 'url' },
    { key: 'imageUrl',    label: 'Thumbnail',      type: 'image' },
  ],
  experiences: [
    { key: 'role',         label: 'Jabatan / Peran',      type: 'text',     required: true },
    { key: 'organization', label: 'Organisasi / Instansi', type: 'text',    required: true },
    { key: 'year',         label: 'Tahun (contoh: 2025 - 2026)', type: 'text', required: true },
    { key: 'location',     label: 'Lokasi',               type: 'text' },
    { key: 'description',  label: 'Deskripsi Singkat',    type: 'textarea' },
    { key: 'highlights',   label: 'Highlights (pisahkan baris baru)', type: 'multiline' },
    { key: 'logoUrl',      label: 'Logo / Foto Kegiatan', type: 'image' },
  ],
  achievements: [
    { key: 'title',         label: 'Nama Penghargaan',  type: 'text',    required: true },
    { key: 'issuer',        label: 'Penyelenggara',     type: 'text' },
    { key: 'year',          label: 'Tahun',             type: 'select', options: achievementYears, required: true },
    { key: 'level',         label: 'Tingkat',           type: 'select',
      options: ['Nasional', 'Provinsi', 'Kampus', 'Sertifikasi', 'Internasional'] },
    { key: 'description',   label: 'Deskripsi Singkat', type: 'textarea' },
    { key: 'credentialUrl', label: 'URL Credential / Sertifikat', type: 'url' },
    { key: 'imageUrl',      label: 'Foto Sertifikat',   type: 'image' },
  ],
}

const ImageUpload = ({ folder, value, onChange }) => {
  const inputRef = useRef()
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setUploading(true)
    setUploadError('')
    try {
      const url = await uploadMedia(folder, file)
      onChange(url)
    } catch (err) {
      setUploadError(err?.message || 'Gagal mengunggah gambar.')
    } finally {
      setUploading(false)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  return (
    <div className="adm-img-upload">
      <div
        className={`adm-dropzone${dragging ? ' adm-dropzone-active' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
      >
        {uploading ? (
          <span className="adm-dropzone-label">
            {isSupabaseConfigured ? 'Mengompresi & mengunggah…' : 'Mengompresi…'}
          </span>
        ) : (
          <>
            <FiUpload size={18} className="adm-dropzone-icon" />
            <span className="adm-dropzone-label">
              Drag &amp; Drop atau <u>klik untuk pilih</u>
            </span>
            <span className="adm-dropzone-hint">JPG, PNG, WEBP, dikompres otomatis</span>
          </>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => handleFile(e.target.files[0])}
      />
      {uploadError && <p className="adm-field-error">{uploadError}</p>}
      {value && (
        <div className="adm-img-preview-wrap">
          <img src={value} alt="preview" className="adm-img-preview" />
          <button
            type="button"
            className="adm-img-remove"
            onClick={(e) => { e.stopPropagation(); onChange('') }}
            aria-label="Hapus gambar"
          >
            <FiX size={13} />
          </button>
        </div>
      )}
    </div>
  )
}

const ItemForm = ({ tabKey, initial, saving, onSave, onCancel }) => {
  const fields = FIELDS[tabKey]
  const [form, setForm] = useState(() => {
    const base = {}
    fields.forEach((f) => {
      const legacyPeriod = tabKey === 'experiences' && f.key === 'year' ? initial?.period : ''
      base[f.key] = initial?.[f.key] ?? legacyPeriod ?? ''
    })
    return base
  })
  const [errors, setErrors] = useState({})

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }))

  const validate = () => {
    const errs = {}
    fields.filter((f) => f.required).forEach((f) => {
      if (form[f.key] == null || !String(form[f.key]).trim()) errs[f.key] = 'Wajib diisi'
    })
    if (tabKey === 'works' && form.year && (!Number.isInteger(Number(form.year)) || Number(form.year) < 1000 || Number(form.year) > 9999)) {
      errs.year = 'Masukkan tahun yang valid'
    }
    if (tabKey === 'achievements' && !achievementYears.includes(String(form.year))) {
      errs.year = 'Pilih tahun folder penghargaan'
    }
    if (tabKey === 'experiences' && form.year) {
      const years = String(form.year).match(/\b\d{4}\b/g) || []
      if (years.length < 1 || years.length > 2 || years.some((year) => Number(year) < 1000)
        || (years.length === 2 && Number(years[1]) < Number(years[0]))) {
        errs.year = 'Masukkan tahun atau rentang tahun yang valid'
      }
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const payload = { ...form }
    if (tabKey === 'works') payload.year = Number(payload.year)
    if (tabKey === 'experiences') payload.year = payload.year.trim()
    if (tabKey === 'works' && typeof payload.techStack === 'string') {
      payload.techStack = payload.techStack.split(',').map((s) => s.trim()).filter(Boolean)
    }
    if (tabKey === 'experiences' && typeof payload.highlights === 'string') {
      payload.highlights = payload.highlights.split('\n').map((s) => s.trim()).filter(Boolean)
    }
    onSave({ id: initial?.id ?? uid(), ...payload, created_at: initial?.created_at ?? new Date().toISOString() })
  }

  return (
    <Motion.form
      className="adm-form"
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {fields.map((field) => (
        <div key={field.key} className="adm-field">
          <label className="adm-field-label">
            {field.label}
            {field.required && <span className="adm-required"> *</span>}
          </label>

          {field.type === 'image' ? (
            <ImageUpload folder={tabKey} value={form[field.key]} onChange={(v) => set(field.key, v)} />
          ) : field.type === 'select' ? (
            <select
              className="adm-input adm-select"
              value={form[field.key]}
              onChange={(e) => set(field.key, e.target.value)}
            >
              <option value="">Pilih</option>
              {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : field.type === 'textarea' ? (
            <textarea
              className="adm-input adm-textarea"
              value={form[field.key]}
              onChange={(e) => set(field.key, e.target.value)}
              rows={3}
              placeholder={field.label}
            />
          ) : field.type === 'multiline' ? (
            <textarea
              className="adm-input adm-textarea"
              value={Array.isArray(form[field.key]) ? form[field.key].join('\n') : form[field.key]}
              onChange={(e) => set(field.key, e.target.value)}
              rows={4}
              placeholder="Satu item per baris"
            />
          ) : (
            <input
              type={field.type === 'url' ? 'url' : field.type}
              className="adm-input"
              value={Array.isArray(form[field.key]) ? form[field.key].join(', ') : form[field.key]}
              onChange={(e) => set(field.key, e.target.value)}
              placeholder={field.label}
              min={field.type === 'number' ? 1000 : undefined}
              max={field.type === 'number' ? 9999 : undefined}
              step={field.type === 'number' ? 1 : undefined}
              required={field.required}
            />
          )}
          {errors[field.key] && <p className="adm-field-error">{errors[field.key]}</p>}
        </div>
      ))}

      <div className="adm-form-actions">
        <Motion.button
          type="submit"
          className="adm-btn adm-btn-primary"
          disabled={saving}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
        >
          <FiSave size={14} />
          {saving ? 'Menyimpan…' : initial ? 'Simpan Perubahan' : 'Tambah Data'}
        </Motion.button>
        <button type="button" className="adm-btn adm-btn-ghost" disabled={saving} onClick={onCancel}>
          <FiX size={14} />
          Batal
        </button>
      </div>
    </Motion.form>
  )
}

const ORIGIN_LABEL = {
  github: 'GitHub',
  'github-custom': 'GitHub + Kustom',
  manual: 'Manual',
}

const ItemRow = ({ item, tabKey, onEdit, onDelete }) => {
  const primary = item.title || item.role || item.name || `Item ${item.id?.slice(0, 6)}`
  const baseSecondary = tabKey === 'works' || tabKey === 'experiences'
    ? item.year || item.period || ''
    : item.organization || item.issuer || ''
  const originTag = tabKey === 'works' && item.origin ? ORIGIN_LABEL[item.origin] : ''
  const secondary = [baseSecondary, originTag].filter(Boolean).join(' · ')
  const thumb = item.imageUrl || item.logoUrl
  const canRemove = tabKey !== 'works' || item.isSaved
  const isOverride = tabKey === 'works' && item.origin === 'github-custom'

  return (
    <div className="adm-item-row">
      {thumb ? (
        <img src={thumb} alt={primary} className="adm-item-thumb" />
      ) : (
        <div className="adm-item-thumb adm-item-thumb-ph">
          <FiImage size={16} />
        </div>
      )}
      <div className="adm-item-info">
        <p className="adm-item-title">{primary}</p>
        {secondary && <p className="adm-item-sub">{secondary}</p>}
      </div>
      <div className="adm-item-actions">
        <button className="adm-icon-btn" onClick={() => onEdit(item)} title="Edit" aria-label={`Edit ${primary}`}>
          <FiEdit2 size={14} />
        </button>
        {canRemove && (
          <button
            className="adm-icon-btn adm-icon-btn-danger"
            onClick={() => onDelete(item)}
            title={isOverride ? 'Kembalikan ke data asli GitHub' : 'Hapus'}
            aria-label={isOverride ? `Reset ${primary} ke data GitHub` : `Hapus ${primary}`}
          >
            {isOverride ? <FiRotateCcw size={14} /> : <FiTrash2 size={14} />}
          </button>
        )}
      </div>
    </div>
  )
}

const TabPanel = ({ tab }) => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [mode, setMode] = useState('list')
  const [editTarget, setEditTarget] = useState(null)

  const load = useCallback(async ({ force = false } = {}) => {
    setLoading(true)
    setError('')
    try {
      if (tab.key === 'works') {
        const { items: merged, error: ghError } = await fetchMergedWorks({ force })
        setItems(merged)
        if (ghError) setError(ghError)
      } else {
        setItems(await fetchTable(tab.key))
      }
    } catch (err) {
      setError(err?.message || 'Gagal memuat data.')
    } finally {
      setLoading(false)
    }
  }, [tab.key])

  useEffect(() => {
    load()
  }, [load])

  const handleSave = async (item) => {
    setSaving(true)
    setError('')
    try {
      await upsertTableItem(tab.key, item)
      await load()
      setMode('list')
      setEditTarget(null)
    } catch (err) {
      setError(err?.message || 'Gagal menyimpan data. Pastikan Anda login dengan akun admin Supabase.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (item) => {
    const isOverride = tab.key === 'works' && item.origin === 'github-custom'
    const message = isOverride
      ? 'Reset kustomisasi dan kembalikan proyek ini ke data asli GitHub?'
      : 'Yakin hapus item ini?'
    if (!window.confirm(message)) return
    setError('')
    try {
      await deleteTableItem(tab.key, item.id)
      await load()
    } catch (err) {
      setError(err?.message || 'Gagal menghapus data.')
    }
  }

  const handleEdit = (item) => {
    setEditTarget(item)
    setMode('edit')
  }

  return (
    <div className="adm-tab-panel">
      <div className="adm-panel-toolbar">
        <span className="adm-panel-count">{loading ? 'Memuat…' : `${items.length} item`}</span>
        {mode === 'list' && (
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {tab.key === 'works' && (
              <button
                type="button"
                className="adm-btn adm-btn-ghost"
                disabled={loading}
                onClick={() => load({ force: true })}
              >
                <FiRefreshCw size={14} />
                Sinkronkan GitHub
              </button>
            )}
            <Motion.button
              className="adm-btn adm-btn-primary"
              onClick={() => setMode('add')}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
            >
              <FiPlus size={14} />
              Tambah {tab.label}
            </Motion.button>
          </div>
        )}
      </div>

      {error && (
        <div className="adm-login-error" role="alert" style={{ marginBottom: '1rem' }}>
          {error}{' '}
          <button type="button" onClick={load} style={{ textDecoration: 'underline', marginLeft: '0.5rem' }}>
            Coba lagi
          </button>
        </div>
      )}

      <AnimatePresence mode="wait">
        {mode === 'list' ? (
          <Motion.div
            key="list"
            className="adm-item-list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {loading ? (
              <div className="adm-empty">
                <p>Memuat data {tab.label}…</p>
              </div>
            ) : items.length === 0 ? (
              <div className="adm-empty">
                <p>Belum ada data. Klik <strong>Tambah</strong> untuk memulai.</p>
              </div>
            ) : (
              items.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  tabKey={tab.key}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))
            )}
          </Motion.div>
        ) : (
          <Motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="adm-form-header">
              <h3 className="adm-form-title">
                {mode === 'edit' ? `Edit ${tab.label}` : `Tambah ${tab.label} Baru`}
              </h3>
            </div>
            <ItemForm
              tabKey={tab.key}
              initial={mode === 'edit' ? editTarget : null}
              saving={saving}
              onSave={handleSave}
              onCancel={() => { setMode('list'); setEditTarget(null) }}
            />
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const AdminDashboard = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('works')
  const currentTab = TABS.find((t) => t.key === activeTab)

  return (
    <div className="adm-root">
      <aside className="adm-sidebar">
        <div className="adm-sidebar-logo">
          <span className="adm-logo-text">Yur<span className="adm-logo-dot">.</span></span>
          <span className="adm-logo-sub">Admin</span>
        </div>

        <nav className="adm-nav">
          {TABS.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.key}
                className={`adm-nav-btn${activeTab === tab.key ? ' adm-nav-btn-active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="adm-sidebar-footer">
          <a href="/" className="adm-nav-btn adm-nav-external" target="_blank" rel="noopener noreferrer">
            <FiGrid size={16} />
            <span>Lihat Portofolio</span>
          </a>
          <button className="adm-nav-btn adm-nav-logout" onClick={onLogout}>
            <FiLogOut size={16} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <main className="adm-main">
        <header className="adm-main-header">
          <div>
            <h1 className="adm-main-title">{currentTab?.label}</h1>
            <p className="adm-main-sub">
              Kelola data portofolio ({isSupabaseConfigured ? 'Terhubung ke Supabase' : 'Mode lokal: localStorage'})
            </p>
          </div>
        </header>

        <div className="adm-main-body">
          <AnimatePresence mode="wait">
            <Motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
            >
              <TabPanel tab={currentTab} />
            </Motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}

export default AdminDashboard
