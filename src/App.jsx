import { useState, useEffect } from 'react'
import { AnimatePresence, MotionConfig, motion as Motion } from 'framer-motion'
import Navigasi from './components/Navigasi'
import IntroScreen from './components/IntroScreen'
import Preloader from './components/Preloader'
import Utama from './components/Utama'
import TechStack3D from './components/TechStack3D'
import Works from './components/Works'
import Experience from './components/Experience'
import Achievements from './components/Achievements'
import Contact from './components/Contact'
import Footer from './components/Footer'
import SwarmCursor from './components/SwarmCursor'
import GhostFibers from './components/GhostFibers'
import ScrollProgress from './components/ScrollProgress'
import { PageTransitionOverlay } from './components/PageTransition'
import { LangProvider } from './data/portfolioLang.jsx'
import AdminLogin from './pages/AdminLogin.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'

// ─── Detect /admin route (works with Vite SPA + vercel.json rewrites) ────────
const isAdminRoute =
  window.location.pathname.replace(/\/+$/, '') === '/admin'

// ─── Admin shell (login gate) ─────────────────────────────────────────────────
function AdminShell() {
  const [authed, setAuthed] = useState(
    () => sessionStorage.getItem('yurr_admin_authed') === '1'
  )

  const handleLogout = () => {
    sessionStorage.removeItem('yurr_admin_authed')
    setAuthed(false)
  }

  if (!authed) return <AdminLogin onLogin={() => setAuthed(true)} />
  return <AdminDashboard onLogout={handleLogout} />
}

// ─── Main portfolio app ───────────────────────────────────────────────────────
function PortfolioApp() {
  const [isLoaded, setIsLoaded] = useState(false)

  return (
    <LangProvider>
      <SwarmCursor
        className="site-shell"
        count={400}
        color="#b4a5cd"
        accentColor="#dfd1fc"
        size={2.6}
        spread={90}
        swirl={0.6}
        clickEffect="burst"
        hideCursor
      >
        <AnimatePresence mode="wait">
          {!isLoaded ? (
            <Preloader
              key="preloader"
              onComplete={() => setIsLoaded(true)}
            />
          ) : (
            <Motion.main
              key="portfolio"
              className="site-main"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <Navigasi />
              <IntroScreen />
              <Utama />
              <section className="section-container tech-section" id="tech-stack">
                <TechStack3D />
              </section>
              <Works />
              <Experience />
              <Achievements />
              <Contact />
              <Footer />
            </Motion.main>
          )}
        </AnimatePresence>
        {isLoaded && <ScrollProgress />}
        {isLoaded && <PageTransitionOverlay />}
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
      <GhostFibers
        className="site-background"
        aria-hidden="true"
        glowColor="#8b5cf6"
        lineColor="#dfd1fc"
        secondaryColor="#6f4ac5"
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
