import { useState } from 'react'
import { motion as Motion } from 'framer-motion'
import { FiLock, FiMail, FiEye, FiEyeOff, FiArrowLeft } from 'react-icons/fi'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

const FALLBACK_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'yurr2026'

const AdminLogin = ({ onLogin }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [shaking, setShaking] = useState(false)

  const triggerShake = (message) => {
    setError(message)
    setShaking(true)
    setTimeout(() => setShaking(false), 500)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (isSupabaseConfigured) {
      setSubmitting(true)
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      setSubmitting(false)
      if (authError) {
        triggerShake('Email atau password salah. Periksa akun admin Supabase Anda.')
        return
      }
      onLogin()
      return
    }

    if (password === FALLBACK_PASSWORD) {
      sessionStorage.setItem('yurr_admin_authed', '1')
      onLogin()
    } else {
      triggerShake('Password salah. Coba lagi.')
    }
  }

  return (
    <div className="adm-login-root">
      <div className="adm-login-bg" />

      <Motion.div
        className={`adm-login-card${shaking ? ' adm-shake' : ''}`}
        initial={{ opacity: 0, y: 32, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="adm-login-logo">
          <FiLock size={22} />
        </div>
        <h1 className="adm-login-title">Admin Panel</h1>
        <p className="adm-login-sub">Yur Portfolio: Area Terbatas</p>

        <form onSubmit={handleSubmit} className="adm-login-form">
          {isSupabaseConfigured && (
            <div className="adm-field">
              <label className="adm-field-label" htmlFor="adm-email">Email Admin</label>
              <div className="adm-input-wrap">
                <FiMail size={14} className="adm-input-icon" />
                <input
                  id="adm-email"
                  type="email"
                  className="adm-input"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError('') }}
                  placeholder="email@domain.com"
                  autoComplete="email"
                  required
                  autoFocus
                />
              </div>
            </div>
          )}

          <div className="adm-field">
            <label className="adm-field-label" htmlFor="adm-password">Password</label>
            <div className="adm-input-wrap">
              <FiLock size={14} className="adm-input-icon" />
              <input
                id="adm-password"
                type={showPass ? 'text' : 'password'}
                className="adm-input"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError('') }}
                placeholder="Masukkan password admin"
                autoComplete="current-password"
                required
                autoFocus={!isSupabaseConfigured}
              />
              <button
                type="button"
                className="adm-eye-btn"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showPass ? <FiEyeOff size={15} /> : <FiEye size={15} />}
              </button>
            </div>
            {error && <p className="adm-login-error">{error}</p>}
          </div>

          <Motion.button
            type="submit"
            className="adm-submit-btn"
            disabled={submitting}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
          >
            {submitting ? 'Memverifikasi…' : 'Masuk ke Dashboard'}
          </Motion.button>
        </form>

        {!isSupabaseConfigured && (
          <div className="adm-login-hint">
            <p>Mode lokal (localStorage). Isi <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> untuk mengaktifkan backend Supabase.</p>
          </div>
        )}

        <a href="/" className="adm-back-link">
          <FiArrowLeft size={14} />
          Kembali ke Portofolio
        </a>
      </Motion.div>
    </div>
  )
}

export default AdminLogin
