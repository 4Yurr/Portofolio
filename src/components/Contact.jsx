import { useState } from 'react'
import { motion as Motion } from 'framer-motion'
import { FaEnvelope, FaGithub, FaLinkedin } from 'react-icons/fa'
import ParticleSphere from './ParticleSphere'

const EMAIL = 'yuraddin@yurr.my.id'

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState('idle')

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (status === 'sending') return

    setStatus('sending')
    const subject = encodeURIComponent(`Portfolio inquiry from ${form.name || 'visitor'}`)
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`,
    )

    window.setTimeout(() => {
      setStatus('sent')
      window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`
    }, 800)
  }

  return (
    <section className="contact-section" id="contact">
      <div className="contact-inner">
        <div className="contact-grid">
          <Motion.div
            className="contact-form-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            viewport={{ once: false, amount: 0.15 }}
          >
            <p data-nav-heading className="contact-kicker">GET IN TOUCH</p>
            <h2 className="contact-title">
              <span className="text-gradient-accent">Contact.</span>
            </h2>

            <form className="contact-form" onSubmit={handleSubmit}>
              <label className="contact-field">
                <span>Your Name</span>
                <input
                  className="contact-input"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  placeholder="What's your name?"
                  autoComplete="name"
                  required
                />
              </label>

              <label className="contact-field">
                <span>Your Email</span>
                <input
                  className="contact-input"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={updateField}
                  placeholder="What's your email?"
                  autoComplete="email"
                  required
                />
              </label>

              <label className="contact-field">
                <span>Your Message</span>
                <textarea
                  className="contact-input contact-textarea"
                  name="message"
                  rows={5}
                  value={form.message}
                  onChange={updateField}
                  placeholder="What do you want to say?"
                  required
                />
              </label>

              <div className="contact-form-actions">
                <button className="contact-send" type="submit" disabled={status === 'sending'}>
                  {status === 'sending' ? 'Sending...' : 'Send'}
                </button>

                <div className="contact-quick-links">
                  <a
                    className="contact-quick-link"
                    href={`mailto:${EMAIL}`}
                    aria-label={`Email ${EMAIL}`}
                    title={EMAIL}
                  >
                    <FaEnvelope aria-hidden="true" />
                  </a>
                  <a
                    className="contact-quick-link"
                    href="https://github.com/4Yurr"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub 4Yurr"
                    title="GitHub: 4Yurr"
                  >
                    <FaGithub aria-hidden="true" />
                  </a>
                  <a
                    className="contact-quick-link"
                    href="https://www.linkedin.com/in/yuraddin-b0302b2aa/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn Yuraddin"
                    title="LinkedIn"
                  >
                    <FaLinkedin aria-hidden="true" />
                  </a>
                </div>
              </div>

              {status === 'sent' && (
                <p className="contact-form-status" role="status" aria-live="polite">
                  Message ready. Opening your email app.
                </p>
              )}
            </form>
          </Motion.div>

          <Motion.div
            className="contact-sphere-stage"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: 'easeOut', delay: 0.1 }}
            viewport={{ once: false, amount: 0.15 }}
          >
            <ParticleSphere />
          </Motion.div>
        </div>
      </div>
    </section>
  )
}

export default Contact
