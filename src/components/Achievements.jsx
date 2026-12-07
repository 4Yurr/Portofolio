import { useState } from 'react'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { FiAward, FiExternalLink, FiX, FiZoomIn } from 'react-icons/fi'
import Folder, { FOLDER_CAPACITY } from './Folder'
import { achievementYears, useAchievements } from '../data/portfolioStore'
import { useLang } from '../data/portfolioLang.jsx'
import { useDialogFocus } from '../hooks/useDialogFocus'

// ─── Level badge colour map ───────────────────────────────────────────────────
const LEVEL_COLORS = {
  Nasional:     'ach-badge-nasional',
  Provinsi:     'ach-badge-provinsi',
  Kampus:       'ach-badge-kampus',
  Sertifikasi:  'ach-badge-sertifikasi',
}

// ─── Framer variants ──────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

const overlayV = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { duration: 0.22 } },
  exit:   { opacity: 0, transition: { duration: 0.18 } },
}

const lightboxImg = {
  hidden: { opacity: 0, scale: 0.88 },
  show:   { opacity: 1, scale: 1, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } },
  exit:   { opacity: 0, scale: 0.92, transition: { duration: 0.2 } },
}

// ─── Empty state ──────────────────────────────────────────────────────────────
const AchCard = ({ ach, onLightbox }) => {
  const { title, issuer, year, level, description, imageUrl, credentialUrl } = ach

  return (
    <Motion.article
      className="ach-card"
      variants={fadeUp}
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
    >
      {/* Image / preview */}
      <div
        className="ach-card-img-wrap"
        onClick={() => imageUrl && onLightbox(ach)}
        role={imageUrl ? 'button' : undefined}
        tabIndex={imageUrl ? 0 : undefined}
        onKeyDown={(e) => e.key === 'Enter' && imageUrl && onLightbox(ach)}
        aria-label={imageUrl ? `View certificate for ${title}` : undefined}
      >
        {imageUrl ? (
          <>
            <img src={imageUrl} alt={title} className="ach-card-img" loading="lazy" />
            <div className="ach-card-zoom-hint">
              <FiZoomIn size={18} />
            </div>
          </>
        ) : (
          <div className="ach-card-img-placeholder">
            <FiAward size={32} opacity={0.35} />
          </div>
        )}

        {/* Level badge */}
        {level && (
          <span className={`ach-level-badge ${LEVEL_COLORS[level] ?? 'ach-badge-sertifikasi'}`}>
            {level}
          </span>
        )}
      </div>

      {/* Meta */}
      <div className="ach-card-body">
        {year && <span className="ach-year">{year}</span>}
        <h3 className="ach-card-title">{title}</h3>
        {issuer && <p className="ach-card-issuer">{issuer}</p>}
        {description && <p className="ach-card-desc">{description}</p>}

        {credentialUrl && (
          <a
            href={credentialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ach-credential-link"
          >
            <FiExternalLink size={13} />
            Credential
          </a>
        )}
      </div>
    </Motion.article>
  )
}

// ─── Lightbox ─────────────────────────────────────────────────────────────────
const Lightbox = ({ ach, onClose }) => {
  const dialogRef = useDialogFocus(onClose)

  return (
    <Motion.div
      ref={dialogRef}
      className="ach-lightbox-overlay"
      variants={overlayV}
      initial="hidden"
      animate="show"
      exit="exit"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={ach.title}
    >
      <button className="works-modal-close ach-lightbox-close" onClick={onClose} aria-label="Close">
        <FiX size={18} />
      </button>
      <Motion.div
        className="ach-lightbox-img-wrap"
        variants={lightboxImg}
        initial="hidden"
        animate="show"
        exit="exit"
        onClick={(e) => e.stopPropagation()}
      >
        {ach.imageUrl && <img src={ach.imageUrl} alt={ach.title} className="ach-lightbox-img" />}
        <p className="ach-lightbox-caption">
          {ach.title}{ach.issuer ? `, ${ach.issuer}` : ''}
        </p>
        <p>{[ach.year, ach.level].filter(Boolean).join(' ? ')}</p>
        {ach.description && <p>{ach.description}</p>}
        {ach.credentialUrl && <a className="ach-credential-link" href={ach.credentialUrl} target="_blank" rel="noopener noreferrer"><FiExternalLink /> Credential</a>}
      </Motion.div>
    </Motion.div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
function YearFolder({ year, entries, lang, onSelect }) {
  const [page, setPage] = useState(0)
  const pages = Math.max(1, Math.ceil(entries.length / FOLDER_CAPACITY))
  const current = Math.min(page, pages - 1)
  const start = current * FOLDER_CAPACITY
  const items = entries.slice(start, start + FOLDER_CAPACITY).map(ach => ({
    ...ach,
    image: ach.imageUrl,
  }))
  const english = lang === 'EN'

  return (
    <div className="ach-folder-slot">
      <Folder
        key={current}
        label={year}
        mode="flap"
        variant="clear"
        paperColor="#f3f4f6"
        frost={0.35}
        layout="spread"
        size={1.3}
        items={items}
        onItemClick={onSelect}
      />
      <p>{entries.length} {english ? (entries.length === 1 ? 'achievement' : 'achievements') : 'pencapaian'}</p>
      {pages > 1 && (
        <div className="ach-folder-pages">
          <button type="button" disabled={current === 0} onClick={() => setPage(current - 1)} aria-label={english ? 'Previous page' : 'Halaman sebelumnya'}>?</button>
          <span>{current + 1} / {pages}</span>
          <button type="button" disabled={current + 1 === pages} onClick={() => setPage(current + 1)} aria-label={english ? 'Next page' : 'Halaman berikutnya'}>?</button>
        </div>
      )}
    </div>
  )
}

const Achievements = () => {
  const lang = useLang()
  const { data: achievements } = useAchievements()
  const [lightboxItem, setLightboxItem] = useState(null)

  const folders = achievementYears.map(year => ({
    year,
    entries: achievements.filter(item => String(item.year).trim() === year),
  }))
  const unfiled = achievements.filter(item => !achievementYears.includes(String(item.year).trim()))

  return (
    <section className="section-container ach-section" id="achievements">
      <div className="ach-inner">
        {/* Header */}
        <Motion.div
          data-nav-heading className="section-heading"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          viewport={{ once: false, amount: 0.15 }}
        >
          <p className="section-kicker">
            {lang === 'EN' ? 'Recognition' : 'Penghargaan'}
          </p>
          <h2 className="section-title">
            {lang === 'EN' ? (
              <>Honors &amp; <span className="text-gradient-accent">Achievements.</span></>
            ) : (
              <><span className="text-gradient-accent">Achievement.</span></>
            )}
          </h2>
          <p className="section-copy">
            {lang === 'EN'
              ? 'Certifications, awards, and recognitions earned along the journey.'
              : 'Sertifikasi, penghargaan, dan pencapaian selama perjalanan belajar.'}
          </p>
        </Motion.div>

        <div className="ach-folder-row">
          {folders.map(({ year, entries }) => (
            <YearFolder key={year} year={year} entries={entries} lang={lang} onSelect={setLightboxItem} />
          ))}
        </div>
        {unfiled.length > 0 && (
          <div className="ach-grid">
            {unfiled.map(ach => <AchCard key={ach.id} ach={ach} onLightbox={setLightboxItem} />)}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <Lightbox ach={lightboxItem} onClose={() => setLightboxItem(null)} />
        )}
      </AnimatePresence>
    </section>
  )
}

export default Achievements
