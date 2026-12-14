const skills = [
  'Java',
  'PHP',
  'JavaScript',
  'Python',
  'Angular',
  'React',
  'Laravel',
  'MySQL',
  'MongoDB',
  'Git',
  'Docker',
  'Postman',
  'Linux',
]

function AboutApp() {
  return (
    <div className="about">
      <div className="about-header">
        <div className="avatar">FG</div>
        <div>
          <h1 className="about-name">Francisco Gil</h1>
          <p className="about-role">Técnico de programación</p>
          <p className="about-place">Quart de Poblet, Valencia</p>
        </div>
      </div>

      <span className="badge-ok">● Disponible para trabajar</span>

      <p className="about-text">
        Me dedico al desarrollo de aplicaciones web y multiplataforma. Soy una persona
        responsable, me adapto rápido y me motivan los nuevos retos técnicos.
      </p>

      <div className="chips">
        {skills.map((skill) => (
          <span key={skill} className="chip">
            {skill}
          </span>
        ))}
      </div>

      <ul className="about-facts">
        <li>Español: nativo</li>
        <li>Inglés: intermedio</li>
        <li>Disponibilidad horaria y para viajar</li>
        <li>Carné de conducir y vehículo propio</li>
      </ul>
    </div>
  )
}

export default AboutApp