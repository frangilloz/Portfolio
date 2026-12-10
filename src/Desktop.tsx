import { useCallback, useState } from 'react'
import Window from './components/Window'
import BootScreen from './components/BootScreen'
import StartMenu from './components/StartMenu'
import Taskbar from './components/Taskbar'
import AboutApp from './components/apps/AboutApp'
import ProjectsApp from './components/apps/ProjectsApp'
import ExperienceApp from './components/apps/ExperienceApp'
import ContactApp from './components/apps/ContactApp'
import CvApp from './components/apps/CvApp'
import TerminalApp from './components/apps/TerminalApp'
import Wallpaper from './components/Wallpaper'
import PhoneHome, { PhoneStatus } from './components/PhoneHome'

type AppId =
  | 'sobre-mi'
  | 'proyectos'
  | 'experiencia'
  | 'cv'
  | 'terminal'
  | 'contacto'

type AppInfo = { id: AppId; name: string; icon: string }

const apps: AppInfo[] = [
  { id: 'sobre-mi', name: 'Sobre mí', icon: '👤' },
  { id: 'proyectos', name: 'Proyectos', icon: '📁' },
  { id: 'experiencia', name: 'Experiencia', icon: '💼' },
  { id: 'cv', name: 'CV.pdf', icon: '📄' },
  { id: 'terminal', name: 'Terminal', icon: '⌨️' },
  { id: 'contacto', name: 'Contacto', icon: '✉️' },
]

function renderApp(id: AppId) {
  switch (id) {
    case 'sobre-mi':
      return <AboutApp />
    case 'proyectos':
      return <ProjectsApp />
    case 'experiencia':
      return <ExperienceApp />
    case 'cv':
      return <CvApp />
    case 'terminal':
      return <TerminalApp />
    case 'contacto':
      return <ContactApp />
  }
}

let hasBooted = false

function Desktop({ onView3D, phone = false }: { onView3D?: () => void; phone?: boolean }) {
  const [openIds, setOpenIds] = useState<AppId[]>([])
  const [booting, setBooting] = useState(!hasBooted)
  const [menuOpen, setMenuOpen] = useState(false)

    const finishBoot = useCallback(() => {
    hasBooted = true
    setBooting(false)
  }, [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  const openOrFocus = (id: AppId) => {
    setOpenIds((ids) => [...ids.filter((openId) => openId !== id), id])
  }

  const close = (id: AppId) => {
    setOpenIds((ids) => ids.filter((openId) => openId !== id))
  }

  const selectFromMenu = (id: AppId) => {
    openOrFocus(id)
    setMenuOpen(false)
  }

  const openApps = openIds
    .map((id) => apps.find((app) => app.id === id))
    .filter((app): app is AppInfo => app !== undefined)

  const activeId = openIds[openIds.length - 1]

  return (
      <div className="desktop">
      <Wallpaper />
      {booting && <BootScreen onDone={finishBoot} />}

      {phone ? (
        <PhoneHome onOpen={(id) => openOrFocus(id as AppId)} onView3D={onView3D} />
      ) : (
      <div className="icons">
        {apps.map((app) => (
          <button key={app.id} className="icon" onClick={() => openOrFocus(app.id)}>
            <span className="icon-emoji">{app.icon}</span>
            <span className="icon-name">{app.name}</span>
          </button>
        ))}
      </div>
      )}

      {openApps.map((app, index) => (
        <Window
          key={app.id}
          title={app.name}
          index={index}
          zIndex={10 + index}
          onFocus={() => openOrFocus(app.id)}
          onClose={() => close(app.id)}
        >
          {renderApp(app.id)}
        </Window>
      ))}

      {phone && <PhoneStatus />}

      {!phone && menuOpen && <StartMenu apps={apps} onSelect={selectFromMenu} onClose={closeMenu} />}

      {!phone && (
        <Taskbar
        apps={apps}
        openIds={openIds}
        activeId={activeId}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((open) => !open)}
        onSelectApp={selectFromMenu}
      />
      )}
    </div>
  )
}

export default Desktop