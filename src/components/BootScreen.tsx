import { useEffect, useState } from 'react'

const messages = [
  'Iniciando Francisco Gil...',
  'Cargando experiencia...',
  'Montando proyectos...',
  'Listo.',
]

type BootScreenProps = {
  onDone: () => void
}

function BootScreen({ onDone }: BootScreenProps) {
  const [step, setStep] = useState(1)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((current) => Math.min(current + 1, messages.length))
    }, 700)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (step < messages.length) return
    const timer = setTimeout(() => setLeaving(true), 500)
    return () => clearTimeout(timer)
  }, [step])

  useEffect(() => {
    if (!leaving) return
    const timer = setTimeout(onDone, 500)
    return () => clearTimeout(timer)
  }, [leaving, onDone])

  useEffect(() => {
    const skip = () => setLeaving(true)
    window.addEventListener('keydown', skip)
    return () => window.removeEventListener('keydown', skip)
  }, [])

  return (
    <div
      className={leaving ? 'boot boot-leaving' : 'boot'}
      onClick={() => setLeaving(true)}
    >
      <div className="boot-logo">Francisco Gil</div>

      <div className="boot-lines">
        {messages.slice(0, step).map((message) => (
          <div key={message}>{message}</div>
        ))}
      </div>

      <div className="boot-bar">
        <div
          className="boot-bar-fill"
          style={{ width: `${(step / messages.length) * 100}%` }}
        />
      </div>

      <div className="boot-skip">Toca o pulsa una tecla para saltar</div>
    </div>
  )
}

export default BootScreen