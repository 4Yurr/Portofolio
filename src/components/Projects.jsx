import { motion as Motion } from 'framer-motion'
import { FaFolderOpen } from 'react-icons/fa'

const Projects = () => {
  return (
    <section className="section-container" id="projects">
      <Motion.div
        className="projects-content"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true, amount: 0.2 }}
      >
        <h2>Projects</h2>

        <div className="projects-placeholder">
          <FaFolderOpen className="projects-placeholder-icon" aria-hidden="true" />
          <p>Projects — Coming Soon / Under Curation</p>
        </div>
      </Motion.div>
    </section>
  )
}

export default Projects
