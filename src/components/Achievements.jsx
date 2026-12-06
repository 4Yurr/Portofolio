import { useState } from 'react'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { FiAward, FiExternalLink, FiX, FiZoomIn } from 'react-icons/fi'
import { useAchievements } from '../data/portfolioStore'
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

const stagger = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.07 } },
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
const EmptyState = ({ lang }) => (
  <Motion.div
    className="ach-empty"
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: false, amount: 0.15 }}
  >
    <div className="ach-empty-icon">
      <FiAward size={30} />
    </div>
    <p className="ach-empty-label">
      {lang === 'EN' ? 'Achievements coming soon…' : 'Data penghargaan sedang diperbarui…'}
    </p>
  </Motion.div>
)

// ─── Single achievement card ──────────────────────────────────────────────────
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
        <img src={ach.imageUrl} alt={ach.title} className="ach-lightbox-img" />
        <p className="ach-lightbox-caption">
          {ach.title}{ach.issuer ? `, ${ach.issuer}` : ''}
        </p>
      </Motion.div>
    </Motion.div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
const Achievements = () => {
  const lang = useLang()
  const { data: achievements, loading } = useAchievements()
  const [lightboxItem, setLightboxItem] = useState(null)

  return (
    <section className="section-container ach-section" id="achievements">
      <div className="ach-inner">
        {/* Header */}
        <Motion.div
          className="section-heading"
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

        {/* Grid */}
        {loading ? (
          <div className="works-loading">
            {[1, 2, 3, 4].map((i) => <div key={i} className="work-skeleton ach-skeleton" />)}
          </div>
        ) : achievements.length === 0 ? (
          <EmptyState lang={lang} />
        ) : (
          <Motion.div
            className="ach-grid"
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: false, amount: 0.15 }}
          >
            {achievements.map((ach) => (
              <AchCard key={ach.id} ach={ach} onLightbox={setLightboxItem} />
            ))}
          </Motion.div>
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
