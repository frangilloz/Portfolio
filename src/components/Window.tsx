import { useRef, useState } from 'react'
import type { PointerEvent, ReactNode } from 'react'

type WindowProps = {
  title: string
  index: number
  zIndex: number
  onFocus: () => void
  onClose: () => void
  children: ReactNode
}

type DragState = {
  startX: number
  startY: number
  posX: number
  posY: number
  scale: number
}

function Window({ title, index, zIndex, onFocus, onClose, children }: WindowProps) {
  const [pos, setPos] = useState({ x: 180 + index * 30, y: 80 + index * 30 })
  const [closing, setClosing] = useState(false)
  const drag = useRef<DragState | null>(null)

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const desktop = e.currentTarget.closest('.desktop') as HTMLElement | null
    const scale =
      desktop && desktop.offsetWidth > 0
        ? desktop.getBoundingClientRect().width / desktop.offsetWidth
        : 1
    drag.current = {
      startX: e.clientX,
      startY: e.clientY,
      posX: pos.x,
      posY: pos.y,
      scale,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const { startX, startY, posX, posY, scale } = drag.current
    setPos({
      x: posX + (e.clientX - startX) / scale,
      y: Math.max(0, posY + (e.clientY - startY) / scale),
    })
  }

  const handlePointerUp = () => {
    drag.current = null
  }

  const handleClose = () => {
    setClosing(true)
    setTimeout(onClose, 180)
  }

  return (
    <div
      className={closing ? 'window window-closing' : 'window'}
      style={{ left: pos.x, top: pos.y, zIndex }}
      onPointerDown={onFocus}
    >
      <div
        className="window-bar"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <span>{title}</span>
        <button
          className="window-close"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={handleClose}
        >
          ✕
        </button>
      </div>
      <div className="window-body">{children}</div>
    </div>
  )
}

export default Window