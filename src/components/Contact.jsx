import { useState } from 'react'
import { FiTerminal } from 'react-icons/fi'
import { useLang } from '../data/portfolioLang'
import './ContactTerminal.css'

const email = 'yuraddin@yurr.my.id'

function Marquee({ children }) {
  return <div className="signal-row"><div className="signal-track">{[0,1].map(copy =>
    <div className="signal-copy" key={copy}>{[0,1,2].map(i => <span key={i}>{children}</span>)}</div>
  )}</div></div>
}

export default function Contact() {
  const english = useLang() === 'EN'
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState(false)
  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const [name, sender, message] = ['name','email','message'].map(key => fields.get(key).trim())
    for (const key of ['name','message']) {
      if (!fields.get(key).trim()) {
        const field = form.elements[key]
        field.setCustomValidity(english ? 'Please enter some text.' : 'Isi kolom ini dengan teks.')
        field.reportValidity()
        return
      }
    }
    setDraft({name, sender})
    try {
      const subject = encodeURIComponent('Portfolio inquiry from ' + name)
      const body = encodeURIComponent('Name: ' + name + '\nEmail: ' + sender + '\n\n' + message)
      window.location.href = 'mailto:' + email + '?subject=' + subject + '&body=' + body
      setError(false)
    } catch { setError(true) }
  }
  return <section className="signal-section" id="contact">
    <div className="signal-inner" data-nav-content>
      <p className="signal-kicker" data-nav-heading>GET IN TOUCH</p>
      <h2 className="section-title">Contact<span>.</span></h2>
      <div className="signal-terminal">
        <header><span className="signal-dots" aria-hidden="true"><i/><i/><i/></span><span>yurr@space-station:~/contact</span><small>SSH // ACTIVE</small></header>
        <div className="signal-boot"><p>YURR-OS v2.6 // {english ? 'Deep Space Comms Shell ready.' : 'Terminal komunikasi siap.'}</p>
          <p>{english ? 'Type your details below to prepare an email draft.' : 'Isi detail di bawah untuk menyiapkan draf email.'}</p></div>
        <form onSubmit={submit} onReset={() => {setDraft(null); setError(false)}} onInput={e => {e.target.setCustomValidity(''); setDraft(null)}}>
          <label><span>const name =</span><input name="name" autoComplete="name" required placeholder={english ? '"Your name"' : '"Nama Anda"'}/></label>
          <label><span>const email =</span><input type="email" autoComplete="email" name="email" required placeholder='"email@domain.com"'/></label>
          <label><span>const msg =</span><textarea name="message" rows={3} required placeholder={english ? '"Hello YURR, let’s collaborate..."' : '"Halo YURR, mari berkolaborasi..."'}/></label>
          <button className="signal-send" type="submit"><FiTerminal/>Execute Send()</button>
          <div role="status">{draft && <div className="signal-log">
            <p>$ send-signal --from "{draft.name}" &lt;{draft.sender}&gt;</p>
            <p>{error ? (english ? 'Could not open the email app. Retry or email ' : 'Aplikasi email gagal dibuka. Coba lagi atau kirim ke ') + email :
            (english ? 'Finish sending in your email app. If it did not open, email ' : 'Selesaikan pengiriman di aplikasi email. Jika aplikasi tidak terbuka, kirim ke ') + email}.</p>
          </div>}</div>
          {draft && <button className="signal-reset" type="reset">$ clear --new-message</button>}
        </form>
      </div>
    </div>
    <div className="signal-marquee" aria-hidden="true">
      <Marquee>Hello I'm YURR<b>.</b></Marquee>
      <Marquee>Fullstack Web Developer <b>&amp;</b> IoT Engineer</Marquee>
    </div>
  </section>
}