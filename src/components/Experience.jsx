import { useEffect, useRef, useState } from 'react'
import { motion as Motion } from 'framer-motion'
import { FiBriefcase, FiChevronLeft, FiChevronRight, FiMapPin } from 'react-icons/fi'
import { useExperiences } from '../data/portfolioStore'
import { useLang } from '../data/portfolioLang.jsx'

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

const ExperienceCard = ({ experience, index }) => {
  const {
    role,
    organization,
    year,
    period,
    location,
    description,
    highlights = [],
  } = experience
  const dateLabel = year || period || 'TBA'

  return (
    <Motion.article
      className={`exp-timeline-item ${index % 2 === 0 ? 'is-top' : 'is-bottom'}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.15 }}
      transition={{ duration: 0.5, ease: 'easeOut', delay: Math.min(index, 6) * 0.05 }}
    >
      <div className="exp-card-slot">
        <div className="exp-card">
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
            {description && <p className="exp-card-desc">{description}</p>}
            {highlights.length > 0 && (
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
    </Motion.article>
  )
}

const Experience = () => {
  const lang = useLang()
  const { data: experiences, loading } = useExperiences()
  const timelineRef = useRef(null)
  const dragRef = useRef(null)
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
    dragRef.current = { x: event.clientX, scrollLeft: timeline.scrollLeft }
    timeline.setPointerCapture(event.pointerId)
    timeline.classList.add('is-dragging')
  }

  const handlePointerMove = (event) => {
    if (dragRef.current) {
      event.currentTarget.scrollLeft =
        dragRef.current.scrollLeft - (event.clientX - dragRef.current.x)
    }
  }

  const handlePointerUp = (event) => {
    if (!dragRef.current) return
    dragRef.current = null
    event.currentTarget.classList.remove('is-dragging')
  }

  return (
    <section className="section-container exp-section" id="experience">
      <div className="exp-inner">
        <Motion.div
          data-nav-heading className="section-heading"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          viewport={{ once: false, amount: 0.15 }}
        >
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
        </Motion.div>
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
                <Motion.div
                  className="exp-timeline-line"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: false, amount: 0.15 }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  aria-hidden="true"
                />
                {experiences.map((experience, index) => (
                  <ExperienceCard
                    key={experience.id}
                    experience={experience}
                    index={index}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default Experience
