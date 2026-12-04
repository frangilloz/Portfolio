import { useState } from 'react'
import { createPortal } from 'react-dom'
import Window from '../Window'

interface Project {
  id: string
  file: string
  name: string
  status: string
  done: boolean
  summary: string
  how: { title: string; text: string }[]
  stack: string[]
}

const projects: Project[] = [
  {
    id: 'portfolio',
    file: 'este-portfolio.md',
    name: 'Este portfolio',
    status: 'Online',
    done: true,
    summary:
      'Un portfolio en el que entras a una habitación, te acercas a un portátil y usas un escritorio de verdad dentro de su pantalla. Lo hice así porque un PDF más no se diferencia de nadie, quería que el propio portfolio fuera una muestra de lo que sé hacer.',
    how: [
      {
        title: 'La escena 3D',
        text: 'El portátil, la mesa, la lámpara y la habitación están modelados con código usando Three.js y React Three Fiber, sin modelos ni imágenes externas. Hasta la ciudad que se ve por la ventana se dibuja por código.',
      },
      {
        title: 'La pantalla',
        text: 'Este escritorio es HTML real, con ventanas arrastrables, terminal y menú de inicio, no un vídeo ni una imagen. Se proyecta sobre la pantalla del portátil con una transformación de perspectiva (matrix3d de CSS) que se recalcula en cada fotograma a partir de las esquinas de la pantalla en 3D.',
      },
      {
        title: 'La cámara',
        text: 'Al entrar hace un acercamiento mientras arranca el sistema, y en la vista de la habitación se mueve con el ratón para dar sensación de profundidad.',
      },
      {
        title: 'Los detalles',
        text: 'La lámpara y la propia pantalla iluminan la escena, el vapor del café está animado y el tiempo de la barra de tareas viene de la API de Open-Meteo.',
      },
      {
        title: 'Móvil y accesibilidad',
        text: 'En pantallas pequeñas se carga solo el escritorio, sin 3D, para que vaya fluido, y hay una versión clásica con scroll.',
      },
    ],
    stack: [
      'React',
      'TypeScript',
      'Vite',
      'Three.js',
      'React Three Fiber',
      'CSS',
      'Open-Meteo API',
      'Git',
    ],
  },
]

export default function ProjectsApp() {
  const [openId, setOpenId] = useState<string | null>(null)
  const project = projects.find((item) => item.id === openId) ?? null
  const desktop = document.querySelector('.desktop')

  return (
    <div className="pf">
      <div className="pf-grid">
        {projects.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`pf-file ${openId === item.id ? 'selected' : ''}`}
            onClick={() => setOpenId(item.id)}
          >
            <span className="pf-icon">
              <span className="pf-sheet">
                <span className="pf-fold" />
                <span className="pf-lines" />
                <span className="pf-ext">MD</span>
              </span>
            </span>
            <span className="pf-name">{item.file}</span>
          </button>
        ))}
      </div>

      {project &&
        desktop &&
        createPortal(
          <Window
            title={project.file}
            index={3}
            zIndex={18}
            onFocus={() => {}}
            onClose={() => setOpenId(null)}
          >
            <article className="pf-paper">
              <header className="pf-doc-head">
                <h2>{project.name}</h2>
                <span className={`pf-status ${project.done ? 'done' : ''}`}>
                  {project.status}
                </span>
              </header>

              <p className="pf-summary">{project.summary}</p>

              <h3>Cómo está hecho</h3>
              <ul className="pf-how">
                {project.how.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}.</strong> {item.text}
                  </li>
                ))}
              </ul>

              <div className="pf-tags">
                {project.stack.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </article>
          </Window>,
          desktop,
        )}
    </div>
  )
}