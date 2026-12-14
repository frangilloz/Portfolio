import { useEffect, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent, ReactNode } from 'react'

interface ClassicViewProps {
  onBack: () => void
}

const EMAIL = 'fgillozano9@gmail.com'
const LINKEDIN = 'https://www.linkedin.com/in/francisco-gil-41095b422/'
const GITHUB = 'https://github.com/frangilloz'

const navItems = [
  { id: 'sobre-mi', label: 'Sobre mí' },
  { id: 'experiencia', label: 'Experiencia' },
  { id: 'proyectos', label: 'Proyectos' },
  { id: 'habilidades', label: 'Habilidades' },
  { id: 'contacto', label: 'Contacto' },
]

const jobs = [
  {
    period: 'Mar 2026 — Sep 2026',
    role: 'Técnico de programación',
    place: 'Operadora Ibérica de Redes',
    text: 'Desarrollo y mantenimiento de herramientas internas, análisis de datos y administración de plataformas.',
  },
  {
    period: 'Mar 2025 — Jun 2025',
    role: 'Prácticas de SEO',
    place: 'Ranktop',
    text: 'Prácticas en posicionamiento web y SEO.',
  },
]

const studies = [
  { place: 'CIPFP Mislata', title: 'Desarrollo de Aplicaciones Multiplataforma (DAM)' },
  { place: 'Centro de F.P. Solvam', title: 'Desarrollo de Aplicaciones Web (DAW)' },
]

const skillGroups = [
  { title: 'Frontend', items: ['JavaScript', 'React', 'Angular'] },
  { title: 'Backend', items: ['PHP', 'Laravel', 'Java', 'Python'] },
  { title: 'Bases de datos', items: ['MySQL', 'MongoDB'] },
  { title: 'Herramientas', items: ['Git', 'Docker', 'Postman', 'Linux'] },
]

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d="M4 12L12 4M6 4h6v6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section id={id} ref={ref} className={`c-section ${seen ? 'shown' : ''}`}>
      <h2 className="c-section-title">{title}</h2>
      {children}
    </section>
  )
}

export default function ClassicView({ onBack }: ClassicViewProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState('sobre-mi')

  // Foco de luz que sigue al cursor
  const onMove = (event: ReactMouseEvent<HTMLDivElement>) => {
    const root = rootRef.current
    if (!root) return
    root.style.setProperty('--mx', `${event.clientX}px`)
    root.style.setProperty('--my', `${event.clientY}px`)
  }

    // Marca en el menú la última sección que ya ha pasado el 40 % de la pantalla
  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const update = () => {
      const line = root.clientHeight * 0.4
      let current = navItems[0].id
      for (const item of navItems) {
        const el = document.getElementById(item.id)
        if (el && el.getBoundingClientRect().top <= line) current = item.id
      }
      setActive(current)
    }

    update()
    root.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      root.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div className="classic" data-theme="dark" ref={rootRef} onMouseMove={onMove}>
      <div className="c-spotlight" />

      <div className="c-layout">
        <aside className="c-side">
          <div>
            <span className="c-available">
              <i /> Disponible para trabajar
            </span>
            <h1>Francisco Gil</h1>
            <p className="c-role">Técnico de programación</p>
            <p className="c-tagline">Creo aplicaciones web y multiplataforma.</p>

            <nav className="c-menu" aria-label="Secciones">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`c-menu-link ${active === item.id ? 'active' : ''}`}
                  onClick={() => scrollToSection(item.id)}
                >
                  <span className="c-menu-line" />
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="c-side-bottom">
            <div className="c-socials">
              <a href={GITHUB} target="_blank" rel="noreferrer">
                GitHub <Arrow />
              </a>
              <a href={LINKEDIN} target="_blank" rel="noreferrer">
                LinkedIn <Arrow />
              </a>
              <a href={`mailto:${EMAIL}`}>
                Email <Arrow />
              </a>
            </div>

            <div className="c-side-actions">
              <a className="c-btn primary" href="/CV-Francisco-Gil.pdf" download>
                Descargar CV
              </a>
              <button type="button" className="c-btn" onClick={onBack}>
                Ver habitación
              </button>
            </div>
          </div>
        </aside>

        <main className="c-main">
          <Section id="sobre-mi" title="Sobre mí">
            <p className="c-text">
              Soy Francisco, técnico de programación. Me formé en desarrollo web y multiplataforma, y lo que más me motiva es crear cosas que se noten, por eso este portfolio no es un PDF más. Busco un equipo en el que aprender, aportar y seguir creciendo como desarrollador.
            </p>
            <ul className="c-facts">
              <li>Español: nativo</li>
              <li>Inglés: intermedio</li>
              <li>Disponibilidad horaria y para viajar</li>
              <li>Carné y vehículo propio</li>
            </ul>
          </Section>

          <Section id="experiencia" title="Experiencia">
            <div className="c-rows">
              {jobs.map((job) => (
                <article className="c-row" key={job.place}>
                  <p className="c-period">{job.period}</p>
                  <div>
                    <h3>
                      {job.role} <span>· {job.place}</span>
                    </h3>
                    <p>{job.text}</p>
                  </div>
                </article>
              ))}
            </div>

            <h3 className="c-subhead">Formación</h3>
            <div className="c-rows">
              {studies.map((study) => (
                <article className="c-row" key={study.title}>
                  <p className="c-period">{study.place}</p>
                  <div>
                    <h3>{study.title}</h3>
                  </div>
                </article>
              ))}
            </div>
          </Section>

                    <Section id="proyectos" title="Proyectos">
            <div className="c-rows">
              <article className="c-row single">
                <div>
                  <h3>
                    <button type="button" className="c-link-title" onClick={onBack}>
                      Este portfolio <Arrow />
                    </button>
                    <em className="c-status done">Online</em>
                  </h3>
                  <p>
                    Un portfolio en el que entras a una habitación, te acercas a un
                    portátil y usas un escritorio de verdad dentro de su pantalla. Lo
                    hice así porque un PDF más no se diferencia de nadie: quería que el
                    propio portfolio fuera una muestra de lo que sé hacer. Esta versión
                    clásica existe para quien prefiera leerlo normal.
                  </p>

                  <h4 className="c-how">Cómo está hecho</h4>
                  <ul className="c-bullets">
                    <li>
                      <strong>La escena 3D.</strong> El portátil, la mesa, la lámpara y la
                      habitación están modelados con código usando Three.js y React
                      Three Fiber, sin modelos ni imágenes externas. Hasta la ciudad que
                      se ve por la ventana se dibuja por código.
                    </li>
                    <li>
                      <strong>La pantalla.</strong> El escritorio es HTML real, con
                      ventanas arrastrables, terminal y menú de inicio, no un vídeo ni una
                      imagen. Se proyecta sobre la pantalla del portátil con una
                      transformación de perspectiva (matrix3d de CSS) que se recalcula en
                      cada fotograma a partir de las esquinas de la pantalla en 3D.
                    </li>
                    <li>
                      <strong>La cámara.</strong> Al entrar hace un acercamiento mientras
                      arranca el sistema, y en la vista de la habitación se mueve con el
                      ratón para dar sensación de profundidad.
                    </li>
                    <li>
                      <strong>Los detalles.</strong> La lámpara y la propia pantalla
                      iluminan la escena, el vapor del café está animado y el tiempo de la
                      barra de tareas viene de la API de Open-Meteo.
                    </li>
                    <li>
                      <strong>Móvil y accesibilidad.</strong> En pantallas pequeñas se
                      carga solo el escritorio, sin 3D, para que vaya fluido, y hay una
                      versión clásica con scroll.
                    </li>
                  </ul>

                  <div className="c-tags">
                    {[
                      'React',
                      'TypeScript',
                      'Vite',
                      'Three.js',
                      'React Three Fiber',
                      'CSS',
                      'Open-Meteo API',
                      'Git',
                    ].map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                </div>
              </article>
            </div>
          </Section>

          <Section id="habilidades" title="Habilidades">
            <div className="c-skills">
              {skillGroups.map((group) => (
                <div className="c-skill-row" key={group.title}>
                  <p className="c-period">{group.title}</p>
                  <div className="c-tags">
                    {group.items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>

                    <Section id="contacto" title="Contacto">
            <p className="c-text">
              Estoy buscando mi siguiente oportunidad. Si te encaja mi perfil o quieres
              comentarme algo, escríbeme.
            </p>

            <div className="c-contact-list">
              <a className="c-contact-link" href={`mailto:${EMAIL}`}>
                <p className="c-period">Email</p>
                <span>
                  {EMAIL} <Arrow />
                </span>
              </a>
              <a className="c-contact-link" href={GITHUB} target="_blank" rel="noreferrer">
                <p className="c-period">GitHub</p>
                <span>
                  github.com/frangilloz <Arrow />
                </span>
              </a>
              <a className="c-contact-link" href={LINKEDIN} target="_blank" rel="noreferrer">
                <p className="c-period">LinkedIn</p>
                <span>
                  Francisco Gil <Arrow />
                </span>
              </a>
              <a className="c-contact-link" href="/CV-Francisco-Gil.pdf" download>
                <p className="c-period">Currículum</p>
                <span>
                  Descargar CV (PDF) <Arrow />
                </span>
              </a>
            </div>
          </Section>

        <footer className="c-footer">© {new Date().getFullYear()} Francisco Gil</footer>
        </main>
      </div>
    </div>
  )
}