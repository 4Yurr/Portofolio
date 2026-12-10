export const TRANSITION_EVENT = 'yurr:section-transition'

export function scrollToSection(id, { focus = false } = {}) {
  const section = document.getElementById(id)
  if (!section) return

  const content = section.querySelector('[data-nav-content]') ?? section.firstElementChild ?? section
  const navbarBottom = document.querySelector('.navbar')?.getBoundingClientRect().bottom ?? 0
  if (window.location.hash !== `#${id}`) {
    window.history.replaceState(null, '', `#${id}`)
  }
  if (focus) {
    const heading = section.querySelector('h1, h2') ?? section
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
  }
  const landingDelta = () => {
    const bounds = content.getBoundingClientRect()
    const gap = Math.max(20, (window.innerHeight - navbarBottom - bounds.height) / 2)
    return Math.max(section.getBoundingClientRect().top, bounds.top - navbarBottom - gap)
  }
  const top = window.scrollY + landingDelta()
  window.scrollTo({ top: id === 'home' ? 0 : top, behavior: 'instant' })
  if (id === 'home') return
  const landedAt = window.scrollY
  requestAnimationFrame(() => {
    if (window.scrollY !== landedAt || window.location.hash !== `#${id}`) return
    const delta = landingDelta()
    if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' })
  })
}

export function navigateToSection(targetId, { focus = false } = {}) {
  const id = String(targetId || '').replace(/^#/, '')
  if (!id) return

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    scrollToSection(id, { focus })
    return
  }

  window.dispatchEvent(new CustomEvent(TRANSITION_EVENT, { detail: { id, focus } }))
}
