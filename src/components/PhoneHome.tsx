import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

const LINKEDIN = 'https://www.linkedin.com/in/francisco-gil-41095b422/'
const GITHUB = 'https://github.com/frangilloz'

type IconProps = { children: ReactNode }

function Glyph({ children }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="30"
      height="30"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

type Tile = {
  id: string
  name: string
  background: string
  glyph: ReactNode
  href?: string
}

const tiles: Record<string, Tile> = {
  'sobre-mi': {
    id: 'sobre-mi',
    name: 'Sobre mí',
    background: 'linear-gradient(160deg, #6f9bff, #3a5bd9)',
    glyph: (
      <Glyph>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
      </Glyph>
    ),
  },
  experiencia: {
    id: 'experiencia',
    name: 'Experiencia',
    background: 'linear-gradient(160deg, #ffb35c, #ee6c2c)',
    glyph: (
      <Glyph>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
      </Glyph>
    ),
  },
  proyectos: {
    id: 'proyectos',
    name: 'Proyectos',
    background: 'linear-gradient(160deg, #ffd978, #f2a02a)',
    glyph: (
      <Glyph>
        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      </Glyph>
    ),
  },
  linkedin: {
    id: 'linkedin',
    name: 'LinkedIn',
    background: 'linear-gradient(160deg, #2a8be0, #0a66c2)',
    href: LINKEDIN,
    glyph: <span className="ios-letters">in</span>,
  },
  cv: {
    id: 'cv',
    name: 'CV.pdf',
    background: 'linear-gradient(160deg, #b39dff, #7c5cf0)',
    glyph: (
      <Glyph>
        <path d="M6 3h8l4 4v14H6z" />
        <path d="M14 3v4h4M9 12h6M9 16h6" />
      </Glyph>
    ),
  },
  terminal: {
    id: 'terminal',
    name: 'Terminal',
    background: 'linear-gradient(160deg, #3a3d48, #11131a)',
    glyph: (
      <Glyph>
        <path d="M5 8l4 4-4 4M12 17h7" />
      </Glyph>
    ),
  },
  contacto: {
    id: 'contacto',
    name: 'Contacto',
    background: 'linear-gradient(160deg, #54b6ff, #1f6fe0)',
    glyph: (
      <Glyph>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </Glyph>
    ),
  },
  github: {
    id: 'github',
    name: 'GitHub',
    background: 'linear-gradient(160deg, #4a515c, #1c2128)',
    href: GITHUB,
    glyph: <span className="ios-letters">GH</span>,
  },
}

const gridIds = ['sobre-mi', 'experiencia', 'proyectos', 'linkedin']
const dockIds = ['cv', 'terminal', 'contacto', 'github']

function useClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(timer)
  }, [])

  return now
}

type PhoneHomeProps = {
  onOpen: (id: string) => void
  onView3D?: () => void
}

export function PhoneStatus() {
  const now = useClock()
  const time = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })

  return (
    <>
      <div className="ios-island" aria-hidden="true" />
      <div className="ios-status" aria-hidden="true">
        <span className="ios-time">{time}</span>
        <span className="ios-icons">
          <span className="ios-signal">
            <i />
            <i />
            <i />
            <i />
          </span>
          <svg viewBox="0 0 20 14" width="18" height="13" fill="currentColor">
            <path d="M10 13.2l2.3-2.6a3.4 3.4 0 0 0-4.6 0L10 13.2zM10 8.4c1.5 0 2.9.6 3.9 1.6l1.3-1.5a7.3 7.3 0 0 0-10.4 0L6.1 10c1-1 2.4-1.6 3.9-1.6zM10 3.6c2.7 0 5.2 1.1 7 2.9l1.3-1.5a11.7 11.7 0 0 0-16.6 0L3 6.5a9.8 9.8 0 0 1 7-2.9z" />
          </svg>
          <span className="ios-battery">
            <i />
          </span>
        </span>
      </div>
      <div className="ios-indicator" aria-hidden="true" />
    </>
  )
}

function AppTile({ tile, onOpen }: { tile: Tile; onOpen: (id: string) => void }) {
  const icon = (
    <span className="ios-icon" style={{ background: tile.background }}>
      {tile.glyph}
    </span>
  )

  if (tile.href) {
    return (
      <a className="ios-app" href={tile.href} target="_blank" rel="noreferrer">
        {icon}
        <span className="ios-label">{tile.name}</span>
      </a>
    )
  }

  return (
    <button type="button" className="ios-app" onClick={() => onOpen(tile.id)}>
      {icon}
      <span className="ios-label">{tile.name}</span>
    </button>
  )
}

export default function PhoneHome({ onOpen, onView3D }: PhoneHomeProps) {
  const now = useClock()
  const date = now.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <div className="ios-home">
      <div className="ios-widget">
        <span className="ios-widget-date">{date}</span>
        <strong>Francisco Gil</strong>
        <span className="ios-widget-role">Técnico de programación</span>
      </div>

      <div className="ios-grid">
        {gridIds.map((id) => (
          <AppTile key={id} tile={tiles[id]} onOpen={onOpen} />
        ))}
      </div>

      {onView3D && (
        <button type="button" className="ios-3d" onClick={onView3D}>
          Ver habitación
        </button>
      )}

      <div className="ios-dots" aria-hidden="true">
        <i className="on" />
        <i />
      </div>

      <div className="ios-dock">
        {dockIds.map((id) => (
          <AppTile key={id} tile={tiles[id]} onOpen={onOpen} />
        ))}
      </div>
    </div>
  )
}
