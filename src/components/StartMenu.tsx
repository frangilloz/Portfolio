import { useEffect } from 'react'

type StartMenuProps<T extends string> = {
  apps: { id: T; name: string; icon: string }[]
  onSelect: (id: T) => void
  onClose: () => void
}

function StartMenu<T extends string>({ apps, onSelect, onClose }: StartMenuProps<T>) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <>
      <div className="menu-backdrop" onClick={onClose} />
      <div className="start-menu">
        <div className="menu-header">
          <div className="avatar avatar-small">FG</div>
          <div>
            <div className="menu-name">Francisco Gil</div>
            <div className="menu-role">Técnico de programación</div>
          </div>
        </div>

        <div className="menu-list">
          {apps.map((app) => (
            <button key={app.id} className="menu-item" onClick={() => onSelect(app.id)}>
              <span className="menu-icon">{app.icon}</span>
              {app.name}
            </button>
          ))}
        </div>

        <div className="menu-footer">
          <button className="menu-item" onClick={() => window.location.reload()}>
            <span className="menu-icon">↻</span>
            Reiniciar
          </button>
        </div>
      </div>
    </>
  )
}

export default StartMenu