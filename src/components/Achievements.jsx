import { useLayoutEffect, useRef, useState } from 'react'
import { FiArrowLeft, FiExternalLink, FiX } from 'react-icons/fi'
import { achievementYears, useAchievements } from '../data/portfolioStore'
import { useLang } from '../data/portfolioLang'
import Folder, { FOLDER_CAPACITY } from './Folder'
import './AchievementArchive.css'

const archiveEase = 'cubic-bezier(.22,1,.36,1)'
const archiveOpenDuration = 720
const archiveCloseDuration = 660

function folderTransform(from, to) {
  return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`
}

function CertificateFolder({ year, entries, page = 0, open = false, onOpenChange, onSelect }) {
  const papers = entries.slice(page * FOLDER_CAPACITY, (page + 1) * FOLDER_CAPACITY)
    .map(entry => ({ ...entry, image: entry.imageUrl }))
  return <Folder label={year} variant="clear" mode="flap" layout="spread"
    paperColor="#f3f4f6" frost={0.35} items={papers} open={open} intro={false}
    draggable={false} zoomOnClick={false} closeOnOutsideClick={false}
    onOpenChange={onOpenChange} onItemClick={onSelect}/>
}
function Entry({ item, onDetail, english }) {
  return <article className="archive-entry">
    {item.imageUrl && <button onClick={() => onDetail(item)} aria-label={(english ? 'View certificate: ' : 'Lihat sertifikat: ') + item.title}><img src={item.imageUrl} alt={item.title} loading="lazy"/></button>}
    <h3>{item.title}</h3>
    <p>{[item.issuer, item.date || item.year, item.level].filter(Boolean).join(' · ')}</p>
    {item.description && <p>{item.description}</p>}
    {item.credentialUrl && <a href={item.credentialUrl} target="_blank" rel="noreferrer"><FiExternalLink/> {english ? 'View credential' : 'Lihat kredensial'}</a>}
  </article>
}

export default function Achievements() {
  const english = useLang() === 'EN'
  const { data } = useAchievements()
  const [year, setYear] = useState(null)
  const [stage, setStage] = useState('closed')
  const [detail, setDetail] = useState(null)
  const [page, setPage] = useState(0)
  const dialog = useRef(null)
  const primary = useRef(null)
  const trigger = useRef(null)
  const origin = useRef(null)
  const animation = useRef(null)
  const open = stage !== 'closed'
  useLayoutEffect(() => {
    if (!open) return
    const el = dialog.current
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    el.showModal()
    return () => {
      el.close()
      delete el.dataset.closing
      document.body.style.overflow = previous
      trigger.current?.focus({ preventScroll:true })
    }
  }, [open])
  useLayoutEffect(() => {
    if (!open) return
    const el = dialog.current
    delete el.dataset.closing
    primary.current?.focus({ preventScroll: true })

    const from = origin.current
    origin.current = null
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    if (stage === 'preview' && from) {
      const folder = el.querySelector('.archive-motion')
      const to = folder.getBoundingClientRect()
      animation.current = folder.animate([
        { transform: folderTransform(from, to) },
        { transform: 'none' },
      ], { duration: archiveOpenDuration, easing: archiveEase })
    } else {
      animation.current = el.animate([
        { opacity: 0, transform: 'translateY(8px) scale(.985)' },
        { opacity: 1, transform: 'none' },
      ], { duration: archiveOpenDuration, easing: archiveEase })
    }
    return () => {
      animation.current?.cancel()
      animation.current = null
    }
  }, [stage, open])

  async function leave(nextStage) {
    const el = dialog.current
    if (!el.open || el.hasAttribute('data-closing')) return
    el.dataset.closing = nextStage

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const folder = stage === 'preview' ? el.querySelector('.archive-motion') : null
      const source = folder && trigger.current?.closest('.folder-root')?.getBoundingClientRect()
      const current = folder?.getBoundingClientRect()
      const { opacity, transform } = getComputedStyle(el)
      animation.current?.cancel()

      if (source?.width && current.width) {
        const position = folder.getBoundingClientRect()
        const start = folderTransform(current, position)
        animation.current = folder.animate([
          { transform: start },
          { transform: start, offset: 0.19 },
          { transform: folderTransform(source, position) },
        ], { duration: archiveCloseDuration, easing: archiveEase, fill: 'forwards' })
      } else {
        animation.current = el.animate([
          { opacity, transform },
          { opacity: 0, transform: 'translateY(6px) scale(.985)' },
        ], { duration: archiveCloseDuration, easing: archiveEase, fill: 'forwards' })
      }

      try {
        await animation.current.finished
      } catch {
        if (!el.isConnected) return
      }
    }

    setStage(nextStage)
    setDetail(null)
    if (nextStage === 'closed') setYear(null)
  }
  const close = () => leave('closed')
  const back = () => leave(year ? 'preview' : 'closed')
  function viewDetail(item) {
    if (dialog.current.hasAttribute('data-closing')) return
    if (!open) trigger.current = document.activeElement
    setDetail(item)
    setStage('detail')
  }
  const entries = data.filter(item => String(item.year).trim() === year)
  const unfiled = data.filter(item => !achievementYears.includes(String(item.year).trim()))
  const card = item => <Entry key={item.id} item={item} onDetail={viewDetail} english={english}/>
  return <section className="section-container ach-section" id="achievements">
    <div className="ach-inner" data-nav-content>
      <div className="section-heading" data-nav-heading>
        <p className="section-kicker">{english ? 'Recognition' : 'Penghargaan'}</p>
        <h2 className="section-title">{english && 'Honors & '}<span className="text-gradient-accent">{english ? 'Achievements.' : 'Achievement.'}</span></h2>
        <p className="section-copy">{english ? 'Certifications, awards, and recognitions earned along the journey.' : 'Sertifikasi, penghargaan, dan pencapaian selama perjalanan belajar.'}</p>
      </div>
      <div className="archive-grid">{achievementYears.map(value => <div key={value}
        className="archive-slot" data-lifted={open && year === value}>
        <CertificateFolder year={value} entries={data.filter(item => String(item.year).trim() === value)}
          onOpenChange={() => {
            const slot = dialog.current.closest('section').querySelectorAll('.archive-slot')[achievementYears.indexOf(value)]
            trigger.current = slot.querySelector('.folder-stage')
            origin.current = slot.querySelector('.folder-root').getBoundingClientRect()
            setPage(0)
            setYear(value)
            setStage('preview')
          }}/>
      </div>)}</div>
      {unfiled.length > 0 && <div className="archive-list">{unfiled.map(card)}</div>}
    </div>
    <dialog ref={dialog} className="archive-dialog" data-stage={stage} aria-label={detail?.title || 'Achievement ' + year}
      onCancel={e => {e.preventDefault(); close()}} onClick={e => {if (e.target === dialog.current) close()}}>
      <div className="archive-sheet">
        <header>{stage !== 'preview' && <button ref={primary} onClick={back}><FiArrowLeft/>{english ? 'Back' : 'Kembali'}</button>}
          <button ref={stage === 'preview' ? primary : undefined} className="archive-close" onClick={close} aria-label={english ? 'Close' : 'Tutup'}><FiX/></button></header>
        {stage === 'preview' && <>
          <div className="archive-motion">
            <CertificateFolder year={year} entries={entries} page={page} open onOpenChange={close} onSelect={viewDetail}/>
          </div>
          {!entries.length && <p className="archive-note">{english ? 'No certificates in this folder.' : 'Belum ada sertifikat di folder ini.'}</p>}
          {entries.length > FOLDER_CAPACITY && <nav className="archive-pages" aria-label={english ? 'Certificates' : 'Sertifikat'}>
            <button disabled={page === 0} onClick={() => setPage(page - 1)} aria-label={english ? 'Previous' : 'Sebelumnya'}>‹</button>
            <span>{page + 1} / {Math.ceil(entries.length / FOLDER_CAPACITY)}</span>
            <button disabled={(page + 1) * FOLDER_CAPACITY >= entries.length} onClick={() => setPage(page + 1)} aria-label={english ? 'Next' : 'Berikutnya'}>›</button>
          </nav>}
        </>}
        {stage === 'detail' && detail && <><h2>{detail.title}</h2>
          {detail.imageUrl && <img className="archive-image" src={detail.imageUrl} alt={detail.title}/>}
          <p>{[detail.issuer, detail.date || detail.year, detail.level].filter(Boolean).join(' · ')}</p>
          {detail.description && <p>{detail.description}</p>}
          {detail.credentialUrl && <a href={detail.credentialUrl} target="_blank" rel="noreferrer"><FiExternalLink/> {english ? 'View credential' : 'Lihat kredensial'}</a>}
        </>}
      </div>
    </dialog>
  </section>
}
