import { useEffect, useRef, useState } from 'react'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import {
  FiChevronLeft, FiChevronRight, FiExternalLink, FiGithub, FiGrid, FiX,
} from 'react-icons/fi'
import { useWorks } from '../data/portfolioStore'
import { useLang } from '../data/portfolioLang.jsx'
import { useDialogFocus } from '../hooks/useDialogFocus'

// ─── Framer variants ──────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

const modalOverlay = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { duration: 0.25 } },
  exit:   { opacity: 0, transition: { duration: 0.2 } },
}

const modalPanel = {
  hidden: { opacity: 0, scale: 0.94, y: 24 },
  show:   { opacity: 1, scale: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
  exit:   { opacity: 0, scale: 0.96, y: 16, transition: { duration: 0.22 } },
}

// ─── Empty state ──────────────────────────────────────────────────────────────
const EmptyState = ({ lang }) => (
  <Motion.div
    className="works-empty"
    variants={fadeUp}
    initial="hidden"
    whileInView="show"
    viewport={{ once: false, amount: 0.15 }}
  >
    <div className="works-empty-icon">
      <FiGrid size={32} />
    </div>
    <p className="works-empty-label">
      {lang === 'EN' ? 'Projects coming soon…' : 'Proyek sedang dikurasi…'}
    </p>
    <p className="works-empty-sub">
      {lang === 'EN'
        ? 'Check back soon for the first case study.'
        : 'Kembali lagi nanti untuk studi kasus pertama.'}
    </p>
  </Motion.div>
)

// ─── Project card ─────────────────────────────────────────────────────────────
const ProjectCard = ({ work, index, onClick }) => {
  const { title, year, description, imageUrl, techStack = [], liveUrl, repoUrl } = work

  return (
    <Motion.article
      className="work-card works-timeline-card"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.15 }}
      transition={{ duration: 0.5, ease: 'easeOut', delay: Math.min(index, 6) * 0.05 }}
      whileHover={{ y: -4, transition: { type: 'spring', stiffness: 300, damping: 24 } }}
      onClick={() => onClick(work)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick(work)
        }
      }}
      role="button"
      aria-label={`View details for ${title}`}
    >
      <span className="work-year-mobile">{year || 'TBA'}</span>
      {/* Thumbnail */}
      <div className="work-thumb-wrap">
        {imageUrl ? (
          <img className="work-thumb-img" src={imageUrl} alt={title} loading="lazy" />
        ) : (
          <div className="work-thumb-placeholder">
            <FiGrid size={28} opacity={0.4} />
          </div>
        )}
        {/* Quick links */}
        <div className="work-quick-links" onClick={(e) => e.stopPropagation()}>
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="work-quick-btn"
              aria-label="Live Demo"
              title="Live Demo"
            >
              <FiExternalLink size={14} />
              <span>Live</span>
            </a>
          )}
          {repoUrl && (
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="work-quick-btn"
              aria-label="GitHub Repository"
              title="GitHub"
            >
              <FiGithub size={14} />
              <span>Repo</span>
            </a>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="work-card-body">
        <h3 className="work-card-title">{title}</h3>
        <p className="work-card-desc">{description}</p>
        {techStack.length > 0 && (
          <div className="work-pill-row">
            {techStack.slice(0, 4).map((tech) => (
              <span key={tech} className="work-pill">{tech}</span>
            ))}
          </div>
        )}
      </div>
    </Motion.article>
  )
}

// ─── Modal ────────────────────────────────────────────────────────────────────
const WorkModal = ({ work, onClose, lang }) => {
  const dialogRef = useDialogFocus(onClose)
  if (!work) return null
  const { title, year, description, imageUrl, techStack = [], liveUrl, repoUrl } = work

  return (
    <Motion.div
      className="works-modal-overlay"
      variants={modalOverlay}
      initial="hidden"
      animate="show"
      exit="exit"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
        <Motion.div
          ref={dialogRef}
          className="works-modal-panel"
          variants={modalPanel}
          initial="hidden"
          animate="show"
          exit="exit"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button className="works-modal-close" onClick={onClose} aria-label="Close modal">
            <FiX size={18} />
          </button>

          {/* Image */}
          {imageUrl ? (
            <div className="works-modal-img-wrap">
              <img src={imageUrl} alt={title} className="works-modal-img" />
            </div>
          ) : (
            <div className="works-modal-img-placeholder">
              <FiGrid size={40} opacity={0.3} />
            </div>
          )}

          {/* Info */}
          <div className="works-modal-body">
            {year && <span className="works-modal-year">{year}</span>}
            <h2 className="works-modal-title">{title}</h2>
            <p className="works-modal-desc">{description}</p>

            {techStack.length > 0 && (
              <div className="works-modal-tech">
                <p className="works-modal-label">
                  {lang === 'EN' ? 'Tech Stack' : 'Teknologi'}
                </p>
                <div className="work-pill-row">
                  {techStack.map((tech) => (
                    <span key={tech} className="work-pill">{tech}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="works-modal-actions">
              {liveUrl && (
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="works-modal-btn"
                >
                  <FiExternalLink size={15} />
                  {lang === 'EN' ? 'Live Demo' : 'Lihat Demo'}
                </a>
              )}
              {repoUrl && (
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="works-modal-btn works-modal-btn-ghost"
                >
                  <FiGithub size={15} />
                  GitHub
                </a>
              )}
            </div>
          </div>
        </Motion.div>
      </Motion.div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
const Works = () => {
  const lang = useLang()
  const { data: works, loading } = useWorks()
  const [selectedWork, setSelectedWork] = useState(null)
  const timelineRef = useRef(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  useEffect(() => {
    const timeline = timelineRef.current
    if (!timeline) return undefined

    const updateScrollControls = () => {
      setCanScrollLeft(timeline.scrollLeft > 0)
      setCanScrollRight(timeline.scrollLeft + timeline.clientWidth < timeline.scrollWidth - 1)
    }

    updateScrollControls()
    timeline.addEventListener('scroll', updateScrollControls, { passive: true })
    const resizeObserver = new ResizeObserver(updateScrollControls)
    resizeObserver.observe(timeline)
    return () => {
      timeline.removeEventListener('scroll', updateScrollControls)
      resizeObserver.disconnect()
    }
  }, [works.length, loading])

  const scrollTimeline = (direction) => {
    timelineRef.current?.scrollBy({
      left: direction * Math.max(280, timelineRef.current.clientWidth * 0.75),
      behavior: 'smooth',
    })
  }

  const handleTimelineWheel = (event) => {
    const timeline = timelineRef.current
    if (!timeline || event.deltaY === 0) return
    const canScroll = event.deltaY > 0
      ? timeline.scrollLeft + timeline.clientWidth < timeline.scrollWidth - 1
      : timeline.scrollLeft > 0
    if (canScroll) {
      event.preventDefault()
      timeline.scrollBy({ left: event.deltaY, behavior: 'smooth' })
    }
  }

  return (
    <section className="section-container works-section" id="works">
      <div className="works-inner">
        <Motion.div
          data-nav-heading className="section-heading"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          viewport={{ once: false, amount: 0.15 }}
        >
          <p className="section-kicker">
            {lang === 'EN' ? 'Portfolio' : 'Portofolio'}
          </p>
          <h2 className="section-title">
            {lang === 'EN' ? (
              <>Selected <span className="text-gradient-accent">Works.</span></>
            ) : (
              <>Karya <span className="text-gradient-accent">Pilihan.</span></>
            )}
          </h2>
        </Motion.div>
        {loading ? (
          <div className="works-loading">
            {[1, 2, 3].map((i) => (
              <div key={i} className="work-skeleton" />
            ))}
          </div>
        ) : works.length === 0 ? (
          <EmptyState lang={lang} />
        ) : (
          <div className="works-timeline-shell">
            <div className="works-timeline-controls" aria-label="Timeline navigation">
              <button
                type="button"
                onClick={() => scrollTimeline(-1)}
                disabled={!canScrollLeft}
                aria-label={lang === 'EN' ? 'Scroll timeline left' : 'Geser linimasa ke kiri'}
              >
                <FiChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scrollTimeline(1)}
                disabled={!canScrollRight}
                aria-label={lang === 'EN' ? 'Scroll timeline right' : 'Geser linimasa ke kanan'}
              >
                <FiChevronRight size={18} />
              </button>
            </div>
            <div
              className="works-timeline-scroller"
              ref={timelineRef}
              onWheel={handleTimelineWheel}
              aria-label={lang === 'EN' ? 'Project timeline' : 'Linimasa proyek'}
            >
              <div className="works-timeline-track">
                <Motion.div
                  className="works-timeline-line"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: false, amount: 0.15 }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  aria-hidden="true"
                />
                {works.map((work, index) => (
                  <div
                    key={work.id}
                    className={`works-timeline-item ${index % 2 === 0 ? 'is-top' : 'is-bottom'}`}
                  >
                    <div className="works-card-slot">
                      <ProjectCard work={work} index={index} onClick={setSelectedWork} />
                    </div>
                    <Motion.div
                      className="works-timeline-node"
                      initial={{ opacity: 0, scale: 0.6 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: false, amount: 0.15 }}
                      transition={{ duration: 0.35, ease: 'easeOut', delay: Math.min(index, 6) * 0.05 }}
                    >
                      <span className="works-year-label">{work.year || 'TBA'}</span>
                      <span className="works-node-dot" />
                    </Motion.div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {selectedWork && (
          <WorkModal
            work={selectedWork}
            onClose={() => setSelectedWork(null)}
            lang={lang}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export default Works
