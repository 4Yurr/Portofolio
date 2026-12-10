const SCROLL_EASE = 'cubic-bezier(0.35, 0.05, 0.25, 1)'
const TAP_EASE = 'cubic-bezier(0.4, 0.04, 0.2, 1)'
const SPRING_EASE = 'cubic-bezier(0.34, 1.15, 0.45, 1)'
const PACE = 2.5

export const SECTION_META = {
  home: { code: '01', labelId: 'Home', labelEn: 'Home' },
  'about-me': { code: '02', labelId: 'About Me', labelEn: 'About Me' },
  'tech-stack': { code: '03', labelId: 'Tech Stack', labelEn: 'Tech Stack' },
  works: { code: '04', labelId: 'Karya', labelEn: 'Work' },
  experience: { code: '05', labelId: 'Organisasi & Pengalaman', labelEn: 'Organization & Experience' },
  achievements: { code: '06', labelId: 'Achievement', labelEn: 'Achievement' },
  contact: { code: '07', labelId: 'Kontak', labelEn: 'Contact' },
}

function makeRunner(baseDelay = 0) {
  const anims = []
  const run = (el, keyframes, { duration = 500, delay = 0, easing = SCROLL_EASE } = {}) => {
    if (!el || typeof el.animate !== 'function') return
    anims.push(
      el.animate(keyframes, {
        fill: 'backwards',
        easing,
        duration: Math.round(duration * PACE),
        delay: baseDelay + Math.round(delay * PACE),
      })
    )
  }
  const runAll = (list, buildKeyframes, buildOptions) => {
    Array.from(list || []).forEach((el, index, arr) => {
      run(el, buildKeyframes(el, index, arr), buildOptions(el, index, arr))
    })
  }
  const heading = (el, mode, direction, delay = 0) => {
    if (mode === 'tap') {
      run(
        el,
        [
          { opacity: 0, clipPath: 'inset(0 100% 0 0)', transform: 'translateX(-16px)' },
          { opacity: 1, clipPath: 'inset(0 0% 0 0)', transform: 'none' },
        ],
        { duration: 480, delay, easing: TAP_EASE }
      )
      return
    }
    run(
      el,
      [
        { opacity: 0.15, transform: `translateY(${24 * direction}px)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 560, delay, easing: SCROLL_EASE }
    )
  }
  return { anims, run, runAll, heading }
}

function animateHome(section, mode, direction, ctx) {
  const { run, runAll } = ctx
  const letters = section.querySelectorAll('#ae-name span')
  const portrait = section.querySelector('.ae-portrait')
  const intro = section.querySelector('.ae-intro')
  const introItems = section.querySelectorAll('.ae-intro > *')
  const dockItems = section.querySelectorAll('.ae-dock-actions > li')
  const meta = section.querySelector('.ae-meta')

  if (mode === 'tap') {
    const center = (letters.length - 1) / 2
    runAll(
      letters,
      (_, i) => [
        { opacity: 0, transform: `translate(${(i - center) * 10}px, -16px) scaleY(0.75)` },
        { opacity: 1, transform: 'none' },
      ],
      (_, i) => ({
        duration: 460,
        delay: 30 + Math.round(Math.abs(i - center) * 42),
        easing: TAP_EASE,
      })
    )
    run(
      portrait,
      [
        { opacity: 0.12, clipPath: 'circle(14% at 50% 62%)', transform: 'scale(1.06)' },
        { opacity: 1, clipPath: 'circle(95% at 50% 62%)', transform: 'scale(1)' },
      ],
      { duration: 600, delay: 80, easing: TAP_EASE }
    )
    run(
      intro,
      [
        { opacity: 0, transform: 'translateX(-34px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 520, delay: 130, easing: TAP_EASE }
    )
    // Animate dock items and meta directly without double-transforming .ae-details.
    runAll(
      dockItems,
      () => [
        { opacity: 0, scale: '0.72' },
        { opacity: 1, scale: '1.06', offset: 0.72 },
        { opacity: 1, scale: '1' },
      ],
      (_, i) => ({ duration: 420, delay: 150 + i * 55, easing: TAP_EASE })
    )
    run(
      meta,
      [
        { opacity: 0, transform: 'translateX(24px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 480, delay: 220, easing: TAP_EASE }
    )
    return
  }

  runAll(
    letters,
    () => [
      { opacity: 0.15, transform: `translateY(${18 * direction}px)` },
      { opacity: 1, transform: 'none' },
    ],
    (_, i) => ({ duration: 520, delay: i * 28, easing: SCROLL_EASE })
  )
  run(
    portrait,
    [
      { opacity: 0.2, transform: `translateY(${24 * direction}px) scale(0.97)` },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 640, delay: 50, easing: SCROLL_EASE }
  )
  runAll(
    introItems,
    () => [
      { opacity: 0.1, transform: `translate(-14px, ${14 * direction}px)` },
      { opacity: 1, transform: 'none' },
    ],
    (_, i) => ({ duration: 520, delay: 60 + i * 48, easing: SCROLL_EASE })
  )
  runAll(
    dockItems,
    () => [
      { opacity: 0.12, scale: '0.88' },
      { opacity: 1, scale: '1' },
    ],
    (_, i) => ({ duration: 480, delay: 100 + i * 50, easing: SCROLL_EASE })
  )
  run(
    meta,
    [
      { opacity: 0.1, transform: `translateY(${12 * direction}px)` },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 480, delay: 200, easing: SCROLL_EASE }
  )
}

function animateAbout(section, mode, direction, ctx) {
  const { run, runAll, heading } = ctx
  const kicker = section.querySelector('.about-identity-kicker')
  const title = section.querySelector('#about-title')
  const logoSlot = section.querySelector('.about-logo-slot')
  const paragraphs = section.querySelectorAll('.about-identity-copy > p')
  const facts = section.querySelectorAll('.about-identity-facts > div')

  if (mode === 'tap') {
    heading(kicker, 'tap', direction, 20)
    heading(title, 'tap', direction, 70)
    run(
      logoSlot,
      [
        { opacity: 0, transform: 'scale(0.8) rotate(-16deg)' },
        { opacity: 1, transform: 'scale(1.03) rotate(2deg)', offset: 0.72 },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 620, delay: 40, easing: TAP_EASE }
    )
    runAll(
      paragraphs,
      () => [
        { opacity: 0, transform: 'translateX(28px)' },
        { opacity: 1, transform: 'none' },
      ],
      (_, i) => ({ duration: 480, delay: 130 + i * 75, easing: TAP_EASE })
    )
    runAll(
      facts,
      () => [
        { opacity: 0, transform: 'translateX(24px)', borderTopColor: 'rgba(255, 138, 0, 0.72)' },
        { opacity: 1, transform: 'none', borderTopColor: 'rgba(255, 255, 255, 0.16)' },
      ],
      (_, i) => ({ duration: 480, delay: 230 + i * 70, easing: TAP_EASE })
    )
    return
  }

  run(
    kicker,
    [
      { opacity: 0.1, transform: `translate(-14px, ${12 * direction}px)` },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 500, easing: SCROLL_EASE }
  )
  run(
    logoSlot,
    [
      { opacity: 0.15, transform: `translateY(${28 * direction}px) scale(0.94)` },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 680, delay: 40, easing: SCROLL_EASE }
  )
  run(
    title,
    [
      {
        opacity: 0.12,
        clipPath: direction > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)',
        transform: `translateY(${16 * direction}px)`,
      },
      { opacity: 1, clipPath: 'inset(0 0 0 0)', transform: 'none' },
    ],
    { duration: 580, delay: 60, easing: SCROLL_EASE }
  )
  runAll(
    paragraphs,
    () => [
      { opacity: 0.1, transform: `translateY(${20 * direction}px)` },
      { opacity: 1, transform: 'none' },
    ],
    (_, i) => ({ duration: 560, delay: 110 + i * 75, easing: SCROLL_EASE })
  )
  runAll(
    facts,
    () => [
      { opacity: 0.1, transform: `translateY(${16 * direction}px)` },
      { opacity: 1, transform: 'none' },
    ],
    (_, i) => ({ duration: 500, delay: 190 + i * 65, easing: SCROLL_EASE })
  )
}

function animateTechStack(section, mode, direction, ctx) {
  const { run, runAll, heading } = ctx
  const title = section.querySelector('.section-title')
  const sectors = section.querySelectorAll('.sky-sectors span')
  const lines = section.querySelectorAll('.sky-lines line')
  const nodes = Array.from(section.querySelectorAll('.sky-node'))
  const panel = section.querySelector('.sky-panel')

  heading(title, mode, direction, 20)

  if (mode === 'tap') {
    // Keep .sky-scroll unclipped so radial stars and lines never clash with frame clipping.
    runAll(
      sectors,
      () => [
        { opacity: 0, transform: 'translateY(-10px)' },
        { opacity: 1, transform: 'none' },
      ],
      (_, i) => ({ duration: 420, delay: 40 + i * 65, easing: TAP_EASE })
    )

    nodes
      .map((el) => {
        const x = parseFloat(el.style.left) || 50
        const y = parseFloat(el.style.top) || 50
        return { el, dist: Math.hypot(x - 50, y - 50) }
      })
      .sort((a, b) => a.dist - b.dist)
      .forEach(({ el, dist }) => {
        run(
          el,
          [
            { opacity: 0, scale: '0.28' },
            { opacity: 1, scale: '1.14', offset: 0.72 },
            { opacity: 1, scale: '1' },
          ],
          { duration: 420, delay: 70 + Math.round(dist * 4.5), easing: SPRING_EASE }
        )
      })

    runAll(
      lines,
      (line) => [
        { opacity: 0, stroke: '#FF8A00' },
        { opacity: line.classList.contains('lit') ? 1 : 0.65, stroke: '#FF8A00', offset: 0.45 },
        { opacity: line.classList.contains('lit') ? 1 : 0.2, stroke: line.classList.contains('lit') ? '#f97316' : '#95959b' },
      ],
      (_, i) => ({ duration: 520, delay: 130 + Math.min(i, 12) * 18, easing: TAP_EASE })
    )
    run(
      panel,
      [
        { opacity: 0, transform: 'translateY(22px) scale(0.97)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 460, delay: 220, easing: TAP_EASE }
    )
    return
  }

  runAll(
    sectors,
    () => [
      { opacity: 0.1, transform: 'translateY(-8px)' },
      { opacity: 1, transform: 'none' },
    ],
    (_, i) => ({ duration: 460, delay: 60 + i * 70, easing: SCROLL_EASE })
  )

  nodes
    .map((el) => ({ el, x: parseFloat(el.style.left) || 0 }))
    .sort((a, b) => a.x - b.x)
    .forEach(({ el, x }) => {
      run(
        el,
        [
          { opacity: 0.08, scale: '0.72' },
          { opacity: 1, scale: '1' },
        ],
        { duration: 480, delay: 70 + Math.round(x * 3.4), easing: SCROLL_EASE }
      )
    })

  runAll(
    lines,
    (line) => [
      { opacity: 0 },
      { opacity: line.classList.contains('lit') ? 1 : 0.2 },
    ],
    (_, i) => ({ duration: 500, delay: 120 + Math.min(i, 14) * 16, easing: SCROLL_EASE })
  )
  run(
    panel,
    [
      { opacity: 0.1, transform: `translateY(${24 * direction}px)` },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 560, delay: 170, easing: SCROLL_EASE }
  )
}

function animateWorks(section, mode, direction, ctx) {
  const { run, heading } = ctx
  const fallback = section.querySelector('.works-empty, .works-loading')
  heading(section.querySelector('.section-heading'), mode, direction, 20)

  if (fallback) {
    run(
      fallback,
      [
        { opacity: 0.1, transform: mode === 'tap' ? 'scale(0.95)' : `translateY(${24 * direction}px)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 520, delay: 90, easing: mode === 'tap' ? TAP_EASE : SCROLL_EASE }
    )
    return
  }

  const controls = section.querySelector('.works-timeline-controls')
  const line = section.querySelector('.works-timeline-line')
  const items = Array.from(section.querySelectorAll('.works-timeline-item'))
  const isTap = mode === 'tap'

  run(
    controls,
    [
      { opacity: 0.1, transform: isTap ? 'translateX(20px)' : `translateY(${14 * direction}px)` },
      { opacity: 1, transform: 'none' },
    ],
    { duration: isTap ? 420 : 480, delay: 60, easing: isTap ? TAP_EASE : SCROLL_EASE }
  )
  run(
    line,
    [
      { transform: 'scaleX(0)', transformOrigin: isTap ? 'center center' : 'left center' },
      { transform: 'scaleX(1)', transformOrigin: isTap ? 'center center' : 'left center' },
    ],
    { duration: isTap ? 560 : 720, delay: 60, easing: isTap ? TAP_EASE : SCROLL_EASE }
  )

  items.forEach((item, index) => {
    const isTop = item.classList.contains('is-top')
    const slot = item.querySelector('.works-card-slot')
    const node = item.querySelector('.works-timeline-node')
    const step = Math.min(index, 6) * (isTap ? 58 : 65)

    run(
      node,
      isTap
        ? [
            { opacity: 0, transform: 'scale(0.25)' },
            { opacity: 1, transform: 'scale(1.22)', offset: 0.7 },
            { opacity: 1, transform: 'scale(1)' },
          ]
        : [
            { opacity: 0.1, transform: 'scale(0.6)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
      { duration: 420, delay: 100 + step, easing: isTap ? TAP_EASE : SCROLL_EASE }
    )

    run(
      slot,
      isTap
        ? [
            {
              opacity: 0,
              transformOrigin: isTop ? 'center bottom' : 'center top',
              transform: isTop
                ? 'perspective(900px) rotateX(18deg) translateY(16px) scale(0.95)'
                : 'perspective(900px) rotateX(-18deg) translateY(-16px) scale(0.95)',
            },
            {
              opacity: 1,
              transformOrigin: isTop ? 'center bottom' : 'center top',
              transform: 'none',
            },
          ]
        : [
            { opacity: 0.08, transform: `translateY(${isTop ? 26 : -26}px)` },
            { opacity: 1, transform: 'none' },
          ],
      { duration: isTap ? 540 : 560, delay: 130 + step, easing: isTap ? TAP_EASE : SCROLL_EASE }
    )
  })
}

function animateExperience(section, mode, direction, ctx) {
  const { run, heading } = ctx
  const fallback = section.querySelector('.exp-empty, .exp-skeleton-wrap')
  heading(section.querySelector('.section-heading'), mode, direction, 20)

  if (fallback) {
    run(
      fallback,
      [
        { opacity: 0.1, transform: mode === 'tap' ? 'translateX(24px)' : `translateY(${24 * direction}px)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 520, delay: 90, easing: mode === 'tap' ? TAP_EASE : SCROLL_EASE }
    )
    return
  }

  const controls = section.querySelector('.exp-timeline-controls')
  const line = section.querySelector('.exp-timeline-line')
  const items = Array.from(section.querySelectorAll('.exp-timeline-item'))
  const isTap = mode === 'tap'

  run(
    controls,
    [
      { opacity: 0.1, transform: isTap ? 'translateX(20px)' : `translateY(${14 * direction}px)` },
      { opacity: 1, transform: 'none' },
    ],
    { duration: isTap ? 420 : 480, delay: 60, easing: isTap ? TAP_EASE : SCROLL_EASE }
  )
  run(
    line,
    [
      { transform: 'scaleX(0)', transformOrigin: 'left center' },
      { transform: 'scaleX(1)', transformOrigin: 'left center' },
    ],
    { duration: isTap ? 500 : 740, delay: 50, easing: isTap ? TAP_EASE : SCROLL_EASE }
  )

  items.forEach((item, index) => {
    const card = item.querySelector('.exp-card')
    const node = item.querySelector('.exp-timeline-node')
    const step = Math.min(index, 6) * (isTap ? 62 : 70)

    run(
      node,
      isTap
        ? [
            { opacity: 0, transform: 'scale(0.25)' },
            { opacity: 1, transform: 'scale(1.26)', offset: 0.68 },
            { opacity: 1, transform: 'scale(1)' },
          ]
        : [
            { opacity: 0.1, transform: 'scale(0.55)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
      { duration: 400, delay: 100 + step, easing: isTap ? TAP_EASE : SCROLL_EASE }
    )

    run(
      card,
      isTap
        ? [
            { opacity: 0, transform: 'perspective(900px) translateX(40px) rotateY(-12deg) scale(0.94)' },
            { opacity: 1, transform: 'none' },
          ]
        : [
            { opacity: 0.08, transform: `translate(-24px, ${10 * direction}px)` },
            { opacity: 1, transform: 'none' },
          ],
      { duration: isTap ? 520 : 560, delay: 130 + step, easing: isTap ? TAP_EASE : SCROLL_EASE }
    )
  })
}

function animateAchievements(section, mode, direction, ctx) {
  const { runAll, heading } = ctx
  const slots = section.querySelectorAll('.archive-slot')
  const entries = section.querySelectorAll('.archive-entry')

  heading(section.querySelector('.section-heading'), mode, direction, 20)

  if (mode === 'tap') {
    const mid = (slots.length - 1) / 2
    runAll(
      slots,
      (_, i) => {
        const spread = i - mid
        return [
          { opacity: 0, transform: `translate(${-spread * 34}px, 18px) rotate(${-spread * 5}deg) scale(0.84)` },
          { opacity: 1, transform: 'translateY(-3px) scale(1.02)', offset: 0.74 },
          { opacity: 1, transform: 'none' },
        ]
      },
      (_, i) => ({
        duration: 560,
        delay: 80 + Math.round(Math.abs(i - mid) * 70),
        easing: TAP_EASE,
      })
    )
    runAll(
      entries,
      () => [
        { opacity: 0, transform: 'translateY(16px) scale(0.96)' },
        { opacity: 1, transform: 'none' },
      ],
      (_, i) => ({ duration: 440, delay: 200 + i * 50, easing: TAP_EASE })
    )
    return
  }

  runAll(
    slots,
    () => [
      { opacity: 0.08, transform: `translateY(${28 * direction}px) rotate(-2.5deg) scale(0.95)` },
      { opacity: 1, transform: 'none' },
    ],
    (_, i) => ({ duration: 580, delay: 80 + i * 80, easing: SCROLL_EASE })
  )
  runAll(
    entries,
    () => [
      { opacity: 0.1, transform: `translateY(${20 * direction}px)` },
      { opacity: 1, transform: 'none' },
    ],
    (_, i) => ({ duration: 500, delay: 160 + i * 55, easing: SCROLL_EASE })
  )
}

function animateContact(section, mode, direction, ctx) {
  const { run, runAll, heading } = ctx
  const title = section.querySelector('.section-title')
  const terminal = section.querySelector('.signal-terminal')
  const header = section.querySelector('.signal-terminal header')
  const dots = section.querySelectorAll('.signal-dots i')
  const bootLines = section.querySelectorAll('.signal-boot p')
  const labels = section.querySelectorAll('.signal-terminal form label')
  const sendBtn = section.querySelector('.signal-send')
  const marqueeRows = section.querySelectorAll('.signal-row')

  heading(title, mode, direction, 20)

  if (mode === 'tap') {
    // Animate header + dots + inner terminal lines cleanly without clipping children mid-flight.
    run(
      header,
      [
        { opacity: 0, transform: 'translateY(-10px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 380, delay: 40, easing: TAP_EASE }
    )
    runAll(
      dots,
      () => [
        { opacity: 0, transform: 'scale(0.2)' },
        { opacity: 1, transform: 'scale(1.25)', offset: 0.65 },
        { opacity: 1, transform: 'scale(1)' },
      ],
      (_, i) => ({ duration: 300, delay: 80 + i * 55, easing: TAP_EASE })
    )
    runAll(
      [...bootLines, ...labels],
      () => [
        { opacity: 0, transform: 'translateX(-18px)' },
        { opacity: 1, transform: 'none' },
      ],
      (_, i) => ({ duration: 380, delay: 130 + i * 55, easing: TAP_EASE })
    )
    run(
      sendBtn,
      [
        { opacity: 0, transform: 'scale(0.92)' },
        { opacity: 1, transform: 'scale(1.03)', offset: 0.72 },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 380, delay: 360, easing: TAP_EASE }
    )
    runAll(
      marqueeRows,
      (_, i) => [
        { opacity: 0, transform: `translateX(${i % 2 === 0 ? -36 : 36}px)` },
        { opacity: 1, transform: 'none' },
      ],
      (_, i) => ({ duration: 540, delay: 220 + i * 70, easing: TAP_EASE })
    )
    return
  }

  // On scroll, animate the terminal container cleanly as one cohesive unit (no double opacity/Y on children).
  run(
    terminal,
    [
      { opacity: 0.12, transform: `translateY(${28 * direction}px)` },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 640, delay: 50, easing: SCROLL_EASE }
  )
  runAll(
    marqueeRows,
    () => [
      { opacity: 0.1, transform: `translateY(${16 * direction}px)` },
      { opacity: 1, transform: 'none' },
    ],
    (_, i) => ({ duration: 540, delay: 160 + i * 80, easing: SCROLL_EASE })
  )
}

const SECTION_HANDLERS = {
  home: animateHome,
  'about-me': animateAbout,
  'tech-stack': animateTechStack,
  works: animateWorks,
  experience: animateExperience,
  achievements: animateAchievements,
  contact: animateContact,
}

export function animateSection(section, { mode = 'scroll', direction = 1, baseDelay = 0 } = {}) {
  if (!section) return []
  const ctx = makeRunner(baseDelay)
  const handler = SECTION_HANDLERS[section.id]
  if (!handler) {
    ctx.run(
      section.querySelector('[data-nav-content]') ?? section,
      [
        { opacity: 0.12, transform: `translateY(${24 * direction}px)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 580, easing: mode === 'tap' ? TAP_EASE : SCROLL_EASE }
    )
    return ctx.anims
  }
  handler(section, mode, direction, ctx)
  return ctx.anims
}
