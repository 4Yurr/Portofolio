import { useLang } from '../data/portfolioLang'
import OrbitalLogo3D from './OrbitalLogo3D'
import './AboutIdentity.css'

const profile = {
  ID: {
    intro: 'Saya merupakan mahasiswa Teknik Komputer Universitas Syiah Kuala yang memiliki ketertarikan pada pengembangan perangkat lunak dan integrasi teknologi. Saya senang memahami bagaimana sebuah sistem bekerja, mulai dari proses perancangan hingga implementasi.',
    development: 'Melalui pembelajaran dan pengembangan proyek, saya terus mengeksplorasi hubungan antara perangkat lunak dan perangkat keras untuk memperluas kemampuan dalam menyelesaikan permasalahan nyata.',
    education: ['Pendidikan', 'Teknik Komputer, Universitas Syiah Kuala'],
    interests: 'Bidang Minat',
    career: ['Arah Karier', 'Mengembangkan kompetensi rekayasa perangkat lunak dan integrasi sistem melalui pembelajaran dan pengalaman praktis.'],
    logo: 'Logo YURR., monogram YR dengan gelombang U',
  },
  EN: {
    intro: 'I am a Computer Engineering student at Universitas Syiah Kuala with an interest in software development and technology integration. I enjoy understanding how systems work, from design to implementation.',
    development: 'Through learning and project development, I continue to explore the relationship between software and hardware to improve my ability to solve real-world problems.',
    education: ['Education', 'Computer Engineering, Universitas Syiah Kuala'],
    interests: 'Fields of Interest',
    career: ['Career Direction', 'Develop software engineering and system integration competencies through learning and practical experience.'],
    logo: 'YURR. logo, YR monogram with a U-shaped wave',
  },
}

export default function AboutMe() {
  const copy = profile[useLang()]

  return (
    <section id="about-me" className="section-container about-identity notranslate" translate="no" aria-labelledby="about-title">
      <div data-nav-content>
        <p className="about-identity-kicker">01 / About Me</p>
        <div className="about-identity-grid">
          <h2 id="about-title" data-nav-heading>Behind the <span>Code.</span></h2>
          <OrbitalLogo3D label={copy.logo} />
          <div className="about-identity-copy">
            <p>{copy.intro}</p>
            <p>{copy.development}</p>
            <dl className="about-identity-facts">
              <div><dt>{copy.education[0]}</dt><dd>{copy.education[1]}</dd></div>
              <div><dt>{copy.interests}</dt><dd>Software Engineering, Web Development, Internet of Things, System Integration</dd></div>
              <div><dt>{copy.career[0]}</dt><dd>{copy.career[1]}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
