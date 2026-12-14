import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

type Line = { kind: 'input' | 'output'; text: string }

const prompt = 'fran@franciscogil:~$'

const outputs: Record<string, string[]> = {
  help: [
    'Comandos disponibles:',
    '  whoami       quién soy',
    '  skills       tecnologías que uso',
    '  proyectos    mis proyectos',
    '  experiencia  dónde he trabajado',
    '  contacto     cómo escribirme',
    '  clear        limpiar la pantalla',
  ],
  whoami: [
    'Francisco Gil · Técnico de programación',
    'Quart de Poblet, Valencia',
  ],
  skills: [
    'Java, PHP, JavaScript, Python',
    'Angular, React, Laravel',
    'MySQL, MongoDB',
    'Git, Docker, Postman, Linux',
  ],
  proyectos: [
    'Francisco Gil: este portfolio, un sistema operativo en el navegador (React + TypeScript)',
  ],
  experiencia: [
    'Operadora Ibérica de Redes · Técnico de Programación (mar 2026 - sep 2026)',
    'Ranktop · Prácticas de SEO (mar 2025 - jun 2025)'
  ],
  contacto: [
    'Email:    fgillozano9@gmail.com',
    'GitHub:   github.com/frangilloz',
    'LinkedIn: linkedin.com/in/francisco-gil-41095b422',
  ],
  contratar: [
    'Buena decisión. Escríbeme a fgillozano9@gmail.com y hablamos.',
  ],
}

function TerminalApp() {
  const [lines, setLines] = useState<Line[]>([
    { kind: 'output', text: 'Francisco Gil Terminal. Escribe help para ver los comandos.' },
  ])
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const screen = screenRef.current
    if (screen) screen.scrollTop = screen.scrollHeight
  }, [lines])

  const run = (e: FormEvent) => {
    e.preventDefault()
    const command = value.trim().toLowerCase()
    setValue('')
    if (command === '') return

    if (command === 'clear') {
      setLines([])
      return
    }

    const result = Object.hasOwn(outputs, command)
      ? outputs[command]
      : [`comando no encontrado: ${command}. Escribe help.`]

    const outputLines: Line[] = result.map((text) => ({ kind: 'output', text }))
    setLines((prev) => [...prev, { kind: 'input', text: command }, ...outputLines])
  }

  return (
    <div className="terminal" ref={screenRef} onClick={() => inputRef.current?.focus()}>
      {lines.map((line, index) => (
        <div
          key={index}
          className={line.kind === 'input' ? 'term-line term-input' : 'term-line'}
        >
          {line.kind === 'input' ? `${prompt} ${line.text}` : line.text}
        </div>
      ))}

      <form onSubmit={run} className="term-form">
        <span className="term-prompt">{prompt}</span>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="term-field"
          autoFocus
          spellCheck={false}
          autoComplete="off"
        />
      </form>
    </div>
  )
}

export default TerminalApp