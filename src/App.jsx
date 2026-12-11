import { useState, useEffect } from 'react'
import { AnimatePresence, MotionConfig, motion as Motion } from 'framer-motion'
import Navigasi from './components/Navigasi'
import Preloader from './components/Preloader'
import Utama from './components/Utama'
import AboutMe from './components/AboutMe'
import TechStackConstellation from './components/TechStackConstellation'
import Works from './components/Works'
import Experience from './components/Experience'
import Achievements from './components/Achievements'
import Contact from './components/Contact'
import Footer from './components/Footer'
import SwarmCursor from './components/SwarmCursor'
import Galaxy from './components/Galaxy'
import ScrollProgress from './components/ScrollProgress'
import { PageTransitionOverlay } from './components/PageTransition'
import { LangProvider } from './data/portfolioLang.jsx'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import AdminLogin from './pages/AdminLogin.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'

// ─── Detect /admin route (works with Vite SPA + vercel.json rewrites) ────────
const isAdminRoute =
  window.location.pathname.replace(/\/+$/, '') === '/admin'

// ─── Admin shell (login gate) ─────────────────────────────────────────────────
function AdminShell() {
  const [checking, setChecking] = useState(isSupabaseConfigured)
  const [authed, setAuthed] = useState(
    () => !isSupabaseConfigured && sessionStorage.getItem('yurr_admin_authed') === '1'
  )

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setAuthed(Boolean(data.session))
      setChecking(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthed(Boolean(session))
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const handleLogout = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut()
    } else {
      sessionStorage.removeItem('yurr_admin_authed')
    }
    setAuthed(false)
  }

  if (checking) {
    return (
      <div className="adm-login-root">
        <p className="adm-login-sub">Memeriksa sesi admin…</p>
      </div>
    )
  }
  if (!authed) return <AdminLogin onLogin={() => setAuthed(true)} />
  return <AdminDashboard onLogout={handleLogout} />
}

// ─── Main portfolio app ───────────────────────────────────────────────────────
function PortfolioApp() {
  const [isLoaded, setIsLoaded] = useState(false)

  // Always return to Home on full page refresh instead of restoring prior scroll/hash.
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [])

  useEffect(() => {
    if (!isLoaded) return
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [isLoaded])

  return (
    <LangProvider>
      <SwarmCursor
        className="site-shell"
        count={400}
        color="#9CA3AF"
        accentColor="#FFD08A"
        size={2.6}
        spread={90}
        swirl={0.6}
        clickEffect="burst"
      >
        <AnimatePresence mode="wait">
          {!isLoaded ? (
            <Preloader
              key="preloader"
              onComplete={() => setIsLoaded(true)}
            />
          ) : (
            <main key="portfolio" className="site-main">
              <Navigasi />
              <Utama />
              <AboutMe />
              <section className="section-container tech-section" id="tech-stack">
                <TechStackConstellation />
              </section>
              <Works />
              <Experience />
              <Achievements />
              <Contact />
              <Footer />
              <PageTransitionOverlay />
            </main>
          )}
        </AnimatePresence>
        {isLoaded && <ScrollProgress />}
      </SwarmCursor>
    </LangProvider>
  )
}

// ─── Root — route split ───────────────────────────────────────────────────────
function App() {
  useEffect(() => {
    if (isAdminRoute) {
      document.body.classList.add('admin-mode');
    } else {
      document.body.classList.remove('admin-mode');
    }
    return () => document.body.classList.remove('admin-mode');
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <Galaxy
        className="site-background"
        aria-hidden="true"
        density={1}
        glowIntensity={0.3}
        flareIntensity={1}
        starSpeed={0.5}
        mouseRepulsion
        clickWarp
      />
      <AnimatePresence mode="wait">
        {isAdminRoute ? (
          <Motion.div
            key="admin-route"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <AdminShell />
          </Motion.div>
        ) : (
          <Motion.div
            key="portfolio-route"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PortfolioApp />
          </Motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}

export default App
