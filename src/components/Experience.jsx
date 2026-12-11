import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { FiBriefcase, FiChevronLeft, FiChevronRight, FiMapPin, FiX } from 'react-icons/fi'
import { useExperiences } from '../data/portfolioStore'
import { useLang } from '../data/portfolioLang.jsx'
import { useDialogFocus } from '../hooks/useDialogFocus'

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

const EmptyState = ({ lang }) => (
  <Motion.div
    className="exp-empty"
    initial={{ opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: false, amount: 0.15 }}
  >
    <FiBriefcase size={28} className="exp-empty-icon" />
    <p className="exp-empty-label">
      {lang === 'EN' ? 'Experience records coming soon…' : 'Data pengalaman sedang diperbarui…'}
    </p>
  </Motion.div>
)

const ExperienceModal = ({ experience, onClose, lang }) => {
  const dialogRef = useDialogFocus(onClose)
  if (!experience) return null
  const { role, organization, year, period, location, description, highlights = [], logoUrl } = experience
  const dateLabel = year || period || ''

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
      aria-label={role}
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
        <button
          type="button"
          className="works-modal-close"
          onClick={onClose}
          aria-label={lang === 'EN' ? 'Close modal' : 'Tutup detail'}
        >
          <FiX size={18} />
        </button>

        {logoUrl && (
          <div className="exp-modal-img-wrap">
            <img src={logoUrl} alt={`${role}, ${organization}`} className="exp-modal-img" />
          </div>
        )}

        <div className="works-modal-body">
          {dateLabel && <span className="works-modal-year">{dateLabel}</span>}
          <h2 className="works-modal-title">{role}</h2>
          <p className="exp-card-org">{organization}</p>
          {location && (
            <span className="exp-meta-item" style={{ marginBottom: '0.75rem' }}>
              <FiMapPin size={12} />
              {location}
            </span>
          )}
          {description && <p className="works-modal-desc">{description}</p>}
          {highlights.length > 0 && (
            <ul className="exp-highlights" style={{ marginTop: '0.75rem' }}>
              {highlights.map((highlight, idx) => (
                <li key={`${highlight}-${idx}`} className="exp-highlight-item">
                  <FiChevronRight size={12} className="exp-highlight-icon" />
                  {highlight}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Motion.div>
    </Motion.div>
  )
}

const ExperienceCard = ({ experience, index, onSelect }) => {
  const {
    role,
    organization,
    year,
    period,
    location,
    description,
    highlights = [],
    logoUrl,
  } = experience
  const dateLabel = year || period || 'TBA'

  return (
    <article className={`exp-timeline-item ${index % 2 === 0 ? 'is-top' : 'is-bottom'}`}>
      <div className="exp-card-slot">
        <div
          className="exp-card exp-card-interactive"
          onClick={() => onSelect(experience)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onSelect(experience)
            }
          }}
          role="button"
          tabIndex={0}
          aria-label={`${role}, ${organization}`}
        >
          {logoUrl && (
            <div className="exp-card-media">
              <img
                src={logoUrl}
                alt={`${role}, ${organization}`}
                width={640}
                height={360}
                loading="lazy"
                className="exp-card-photo"
              />
            </div>
          )}
          <div className="exp-card-content">
            <span className="exp-year-mobile">{dateLabel}</span>
            <h3 className="exp-card-role">{role}</h3>
            <p className="exp-card-org">{organization}</p>
            {location && (
              <span className="exp-meta-item">
                <FiMapPin size={12} />
                {location}
              </span>
            )}
            {description && <p className="exp-card-desc exp-card-desc-clamp">{description}</p>}
            {highlights.length > 0 && !logoUrl && (
              <ul className="exp-highlights">
                {highlights.slice(0, 3).map((highlight, highlightIndex) => (
                  <li key={`${highlight}-${highlightIndex}`} className="exp-highlight-item">
                    <FiChevronRight size={12} className="exp-highlight-icon" />
                    {highlight}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      <div className="exp-timeline-node" aria-label={dateLabel}>
        <span className="exp-year-label">{dateLabel}</span>
        <span className="exp-timeline-dot" />
      </div>
    </article>
  )
}

const Experience = () => {
  const lang = useLang()
  const { data: experiences, loading } = useExperiences()
  const [selectedExp, setSelectedExp] = useState(null)
  const timelineRef = useRef(null)
  const dragRef = useRef(null)
  const draggedRef = useRef(false)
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
  }, [experiences.length, loading])

  const scrollTimeline = (direction) => {
    const timeline = timelineRef.current
    timeline?.scrollBy({
      left: direction * Math.max(280, timeline.clientWidth * 0.75),
      behavior: 'smooth',
    })
  }

  const handleWheel = (event) => {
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

  const handlePointerDown = (event) => {
    const timeline = event.currentTarget
    if (event.pointerType !== 'mouse' || event.button !== 0 || timeline.scrollWidth <= timeline.clientWidth) return
    draggedRef.current = false
    dragRef.current = { x: event.clientX, scrollLeft: timeline.scrollLeft }
    timeline.setPointerCapture(event.pointerId)
    timeline.classList.add('is-dragging')
  }

  const handlePointerMove = (event) => {
    if (!dragRef.current) return
    const delta = event.clientX - dragRef.current.x
    if (Math.abs(delta) > 6) draggedRef.current = true
    event.currentTarget.scrollLeft = dragRef.current.scrollLeft - delta
  }

  const handlePointerUp = (event) => {
    if (!dragRef.current) return
    dragRef.current = null
    event.currentTarget.classList.remove('is-dragging')
  }

  const handleSelect = (experience) => {
    if (draggedRef.current) {
      draggedRef.current = false
      return
    }
    setSelectedExp(experience)
  }

  return (
    <section className="section-container exp-section" id="experience">
      <div className="exp-inner" data-nav-content>
        <div data-nav-heading className="section-heading">
          <p className="section-kicker">
            {lang === 'EN' ? 'Journey' : 'Perjalanan'}
          </p>
          <h2 className="section-title">
            {lang === 'EN' ? (
              <>Organization &amp; <span className="text-gradient-accent">Experience.</span></>
            ) : (
              <>Organisasi &amp; <span className="text-gradient-accent">Pengalaman.</span></>
            )}
          </h2>
        </div>
        {loading ? (
          <div className="exp-skeleton-wrap">
            {[1, 2, 3].map((item) => <div key={item} className="exp-skeleton" />)}
          </div>
        ) : experiences.length === 0 ? (
          <EmptyState lang={lang} />
        ) : (
          <div className="exp-timeline-shell">
            <div className="exp-timeline-controls" aria-label="Experience timeline navigation">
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
              className="exp-timeline-scroller"
              ref={timelineRef}
              onWheel={handleWheel}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              aria-label={lang === 'EN' ? 'Experience timeline' : 'Linimasa pengalaman'}
            >
              <div className="exp-timeline-track">
                <div className="exp-timeline-line" aria-hidden="true" />
                {experiences.map((experience, index) => (
                  <ExperienceCard
                    key={experience.id}
                    experience={experience}
                    index={index}
                    onSelect={handleSelect}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedExp && (
          <ExperienceModal
            experience={selectedExp}
            onClose={() => setSelectedExp(null)}
            lang={lang}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

export default Experience
