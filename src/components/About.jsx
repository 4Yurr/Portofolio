import { motion as Motion } from 'framer-motion'

const experiences = [
  {
    number: '01',
    type: 'Magang',
    role: 'Intern MBKM',
    organization: 'BPJS Ketenagakerjaan Cabang Banda Aceh',
    detail: 'Portal Magang — React, TypeScript, Supabase, Google Drive API.',
  },
  {
    number: '02',
    type: 'Organisasi',
    role: 'Ketua Divisi PSDM',
    organization: 'HIMATEKKOM USK (Kabinet Nirantara 2026)',
    detail: 'Computer Study Session · Tekkom Learning Bootcamp · Computer Achievement Center.',
  },
  {
    number: '03',
    type: 'Komunitas',
    role: 'Pengurus',
    organization: 'Esports Indonesia (ESI) Provinsi Aceh (2024–2028)',
    detail: 'Turnamen regional dan nasional · Catoe Rimung Digital.',
  },
  {
    number: '04',
    type: 'Laboratorium',
    role: 'Asisten Laboratorium',
    organization: 'Teknik Komputer USK',
    detail: 'Pemrograman Python & Human-Computer Interaction.',
  },
]

const About = () => {
  return (
    <section className="section-container" id="about">
      <Motion.div
        className="about-content"
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        viewport={{ once: true, amount: 0.18 }}
      >
        <div className="section-heading">
          <p className="section-kicker">About Me</p>
          <h2 className="section-title">Karya, peran, dan proses belajar.</h2>
          <p className="section-copy">
            Saya belajar lewat membangun: dari aplikasi web dan sistem IoT sampai proses
            kolaborasi yang membuat produk terasa selesai.
          </p>
        </div>

        <div className="about-grid">
          <div className="about-intro-card">
            <p>
              Mahasiswa S1 Teknik Komputer USK dengan fokus pada pengembangan aplikasi web,
              AIoT, dan pengalaman pengguna. Saya nyaman bekerja di tim lintas fungsi,
              menerjemahkan kebutuhan menjadi antarmuka dan sistem yang benar-benar dipakai.
            </p>
          </div>

          <div className="experience-grid" id="experience">
            {experiences.map((experience) => (
              <article key={experience.number} className="experience-card">
                <span className="experience-number">{experience.number}</span>
                <div>
                  <span className="experience-type">{experience.type}</span>
                  <h3>{experience.role}</h3>
                  <p className="experience-org">{experience.organization}</p>
                  <p>{experience.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Motion.div>
    </section>
  )
}

export default About
