/**
 * AdminLogin.jsx
 * Hidden admin login page — accessed only via /admin URL.
 * Password stored in VITE_ADMIN_PASSWORD env var or defaults to "yurr2026".
 * Session tracked in sessionStorage key "yurr_admin_authed".
 */

import { useState } from 'react'
import { motion as Motion } from 'framer-motion'
import { FiLock, FiEye, FiEyeOff, FiArrowLeft } from 'react-icons/fi'

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'yurr2026'

const AdminLogin = ({ onLogin }) => {
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [shaking, setShaking] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem('yurr_admin_authed', '1')
      onLogin()
    } else {
      setError('Password salah. Coba lagi.')
      setShaking(true)
      setTimeout(() => setShaking(false), 500)
    }
  }

  return (
    <div className="adm-login-root">
      {/* Background grid */}
      <div className="adm-login-bg" />

      <Motion.div
        className={`adm-login-card${shaking ? ' adm-shake' : ''}`}
        initial={{ opacity: 0, y: 32, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Logo */}
        <div className="adm-login-logo">
          <FiLock size={22} />
        </div>
        <h1 className="adm-login-title">Admin Panel</h1>
        <p className="adm-login-sub">YURR Portfolio — Area Terbatas</p>

        <form onSubmit={handleSubmit} className="adm-login-form">
          <div className="adm-field">
            <label className="adm-field-label">Password</label>
            <div className="adm-input-wrap">
              <FiLock size={14} className="adm-input-icon" />
              <input
                type={showPass ? 'text' : 'password'}
                className="adm-input"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError('') }}
                placeholder="Masukkan password admin"
                autoComplete="current-password"
                autoFocus
              />
              <button
                type="button"
                className="adm-eye-btn"
                onClick={() => setShowPass((v) => !v)}
                tabIndex={-1}
                aria-label="Toggle password visibility"
              >
                {showPass ? <FiEyeOff size={15} /> : <FiEye size={15} />}
              </button>
            </div>
            {error && <p className="adm-login-error">{error}</p>}
          </div>

          <Motion.button
            type="submit"
            className="adm-submit-btn"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
          >
            Masuk ke Dashboard
          </Motion.button>
        </form>

        {/* Info hint */}
        <div className="adm-login-hint">
          <p>Default password: <code>yurr2026</code></p>
          <p>Ganti via variabel <code>VITE_ADMIN_PASSWORD</code> di file <code>.env</code></p>
        </div>

        <a href="/" className="adm-back-link">
          <FiArrowLeft size={14} />
          Kembali ke Portofolio
        </a>
      </Motion.div>
    </div>
  )
}

export default AdminLogin
