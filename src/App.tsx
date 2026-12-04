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
  const small = useMediaQuery('(max-width: 820px)')
  const [classic, setClassic] = useState(false)

  if (classic) {
    return <ClassicView onBack={() => setClassic(false)} />
  }

  if (small) {
    return (
      <div className="flat-view">
        <Desktop />
      </div>
    )
  }

  return <Scene onQuickView={() => setClassic(true)} />
}

export default App