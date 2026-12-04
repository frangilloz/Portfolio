type Job = {
  role: string
  company: string
  period: string
  description: string
}

type Study = {
  title: string
  center: string
}

const jobs: Job[] = [
  {
    role: 'Técnico de Programación',
    company: 'OPERADORA IBÉRICA DE REDES',
    period: 'Mar 2026 – Sep 2026',
    description:
      'Desarrollo y mantenimiento de aplicaciones web, y automatización y gestión de procesos internos.',
  },
  {
    role: 'Prácticas de SEO',
    company: 'Ranktop',
    period: 'Mar 2025 – Jun 2025',
    description:
      'Optimización SEO para mejorar la visibilidad orgánica y análisis de tráfico.',
  },
]

const studies: Study[] = [
  {
    title: 'Desarrollo de Aplicaciones Multiplataforma (DAM)',
    center: 'CIPFP Mislata',
  },
  {
    title: 'Desarrollo de Aplicaciones Web (DAW)',
    center: 'Centro de F.P. Solvam',
  },
]

function ExperienceApp() {
  return (
    <div className="experience">
      <h2 className="section-title">Experiencia</h2>
      <div className="timeline">
        {jobs.map((job) => (
          <div key={job.role + job.company} className="timeline-item">
            <div className="timeline-period">{job.period}</div>
            <div className="timeline-role">
              {job.role} · {job.company}
            </div>
            <p className="timeline-text">{job.description}</p>
          </div>
        ))}
      </div>

      <h2 className="section-title">Formación</h2>
      <div className="timeline">
        {studies.map((study) => (
          <div key={study.title} className="timeline-item">
            <div className="timeline-role">{study.title}</div>
            <p className="timeline-text">{study.center}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ExperienceApp