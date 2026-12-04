import { useEffect, useState } from 'react'
import { BatteryFull, ChevronUp, Search, Volume2, Wifi } from 'lucide-react'

type Weather = {
  temperature: number
  label: string
  icon: string
}

type WeatherResponse = {
  current: { temperature_2m: number; weather_code: number }
}

type TaskbarProps<T extends string> = {
  apps: { id: T; name: string; icon: string }[]
  openIds: T[]
  activeId: T | undefined
  menuOpen: boolean
  onToggleMenu: () => void
  onSelectApp: (id: T) => void
}

function describeWeather(code: number): { label: string; icon: string } {
  if (code === 0) return { label: 'Despejado', icon: '☀️' }
  if (code === 1) return { label: 'Mayorm. despejado', icon: '🌤️' }
  if (code === 2) return { label: 'Parcialm. nublado', icon: '⛅' }
  if (code === 3) return { label: 'Nublado', icon: '☁️' }
  if (code === 45 || code === 48) return { label: 'Niebla', icon: '🌫️' }
  if (code >= 51 && code <= 57) return { label: 'Llovizna', icon: '🌦️' }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: 'Lluvia', icon: '🌧️' }
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: 'Nieve', icon: '❄️' }
  }
  if (code >= 95) return { label: 'Tormenta', icon: '⛈️' }
  return { label: 'Variable', icon: '🌡️' }
}

function useWeather() {
  const [weather, setWeather] = useState<Weather | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const url =
      'https://api.open-meteo.com/v1/forecast?latitude=39.47&longitude=-0.38&current=temperature_2m,weather_code'

    fetch(url, { signal: controller.signal })
      .then((response) => response.json())
      .then((data: WeatherResponse) => {
        setWeather({
          temperature: Math.round(data.current.temperature_2m),
          ...describeWeather(data.current.weather_code),
        })
      })
      .catch(() => setWeather(null))

    return () => controller.abort()
  }, [])

  return weather
}

function useNow() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return now
}

function Taskbar<T extends string>({
  apps,
  openIds,
  activeId,
  menuOpen,
  onToggleMenu,
  onSelectApp,
}: TaskbarProps<T>) {
  const now = useNow()
  const weather = useWeather()

  return (
    <div className="bar">
      <div className="bar-left">
        {weather && (
          <div className="bar-weather">
            <span className="bar-weather-icon">{weather.icon}</span>
            <div className="bar-weather-text">
              <span>{weather.temperature}°C</span>
              <span className="bar-dim">{weather.label}</span>
            </div>
          </div>
        )}
      </div>

      <div className="bar-center">
        <button
          className={menuOpen ? 'bar-start open' : 'bar-start'}
          aria-expanded={menuOpen}
          aria-label="Menú de inicio"
          onClick={onToggleMenu}
        >
          <span className="bar-start-mark">FG</span>
        </button>

        <button className="bar-search" onClick={onToggleMenu}>
          <Search size={16} />
          <span>Buscar</span>
        </button>

        {apps.map((app) => {
          const classes = ['bar-app']
          if (openIds.includes(app.id)) classes.push('open')
          if (app.id === activeId) classes.push('active')

          return (
            <button
              key={app.id}
              className={classes.join(' ')}
              title={app.name}
              aria-label={app.name}
              onClick={() => onSelectApp(app.id)}
            >
              {app.icon}
            </button>
          )
        })}
      </div>

      <div className="bar-right">
        <div className="bar-tray">
          <ChevronUp size={16} />
          <Wifi size={16} />
          <Volume2 size={16} />
          <BatteryFull size={16} />
        </div>
        <div className="bar-clock">
          <span>
            {now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
          </span>
          <span>
            {now.toLocaleDateString('es-ES', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            })}
          </span>
        </div>
      </div>
    </div>
  )
}

export default Taskbar  