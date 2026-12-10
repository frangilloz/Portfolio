import { useEffect, useState } from 'react'
import Scene from './components/Scene'
import Desktop from './Desktop'
import ClassicView from './components/ClassicView'

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = () => setMatches(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [query])

  return matches
}

function App() {
  const small = useMediaQuery('(orientation: portrait) and (max-width: 1100px)')
  const [classic, setClassic] = useState(false)
  // Si el usuario prefiere menos movimiento, empezamos en el escritorio plano
  const [flat, setFlat] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  if (classic) {
    return <ClassicView onBack={() => setClassic(false)} />
  }

  if (small) {
    if (!flat) {
      return <Scene mobile onEnter={() => setFlat(true)} />
    }

    return (
      <div className="flat-view">
        <Desktop phone onView3D={() => setFlat(false)} />
      </div>
    )
  }

  return <Scene onQuickView={() => setClassic(true)} />
}

export default App