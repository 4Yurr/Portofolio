import { motion as Motion } from 'framer-motion'

const PlaceholderSection = ({ id, kicker, heading }) => (
  <section className="section-container section-placeholder" id={id}>
    <Motion.div
      className="section-placeholder-card"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      viewport={{ once: true, amount: 0.35 }}
    >
      <p className="section-kicker">{kicker}</p>
      <h2 className="section-title">{heading}</h2>
    </Motion.div>
  </section>
)

export const Works = () => (
  <PlaceholderSection id="works" kicker="Works" heading="Selected Works — Curating projects" />
)

export const Experience = () => (
  <PlaceholderSection
    id="experience"
    kicker="Experience"
    heading="Experience & Leadership — Updating records"
  />
)

export const Achievements = () => (
  <PlaceholderSection
    id="achievements"
    kicker="Achievements"
    heading="Honors & Achievements — Updating records"
  />
)
