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
import CustomCursor from './components/CustomCursor'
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
      <div className="site-shell">
        <CustomCursor />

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
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="ambient-backdrop" aria-hidden="true">
                <div className="ambient-wash ambient-wash-cyan" />
                <div className="ambient-wash ambient-wash-indigo" />
                <div className="starfield" />
                <div className="chart-arc" />
                <div className="ambient-noise" />
              </div>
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
      </div>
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
