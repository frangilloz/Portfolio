import { useMemo } from 'react'
import * as THREE from 'three'

const CANVAS_W = 2048
const CANVAS_H = 630

function makeSkylineTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = CANVAS_W
  canvas.height = CANVAS_H
  const ctx = canvas.getContext('2d')!

  let seed = 7
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  const between = (a: number, b: number) => a + rand() * (b - a)

  // cielo
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H)
  sky.addColorStop(0, '#05081a')
  sky.addColorStop(0.55, '#141a45')
  sky.addColorStop(1, '#3a2a6a')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

  // estrellas
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(232,234,246,${between(0.3, 1)})`
    ctx.beginPath()
    ctx.arc(rand() * CANVAS_W, rand() * CANVAS_H * 0.6, between(0.6, 1.8), 0, Math.PI * 2)
    ctx.fill()
  }

  // luna con halo
  const mx = CANVAS_W * 0.62
  const my = CANVAS_H * 0.4
  const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 150)
  halo.addColorStop(0, 'rgba(241,236,216,0.35)')
  halo.addColorStop(1, 'rgba(241,236,216,0)')
  ctx.fillStyle = halo
  ctx.fillRect(mx - 150, my - 150, 300, 300)
  ctx.fillStyle = '#f1ecd8'
  ctx.beginPath()
  ctx.arc(mx, my, 40, 0, Math.PI * 2)
  ctx.fill()

  // capas de edificios (de lejos a cerca)
  const layers = [
    { color: '#1c2052', minH: 0.28, maxH: 0.5, minW: 50, maxW: 120, lit: 0.18, alpha: 0.45 },
    { color: '#10132f', minH: 0.2, maxH: 0.55, minW: 60, maxW: 140, lit: 0.25, alpha: 0.7 },
    { color: '#080a1c', minH: 0.12, maxH: 0.4, minW: 70, maxW: 160, lit: 0.3, alpha: 1 },
  ]

  layers.forEach((layer, index) => {
    let x = -20
    while (x < CANVAS_W) {
      const w = between(layer.minW, layer.maxW)
      const h = between(layer.minH, layer.maxH) * CANVAS_H
      const top = CANVAS_H - h
      ctx.fillStyle = layer.color
      ctx.fillRect(x, top, w, h + 2)

      for (let wy = top + 16; wy < CANVAS_H - 10; wy += 17) {
        for (let wx = x + 9; wx < x + w - 9; wx += 15) {
          if (rand() < layer.lit) {
            ctx.fillStyle = `rgba(255,210,122,${layer.alpha * between(0.5, 1)})`
            ctx.fillRect(wx, wy, 5, 8)
          }
        }
      }
      x += w + between(0, 8)
    }

    // torre con cúpula en la capa cercana
    if (index === 2) {
      const tx = CANVAS_W * 0.36
      const tw = 46
      const th = CANVAS_H * 0.58
      ctx.fillStyle = layer.color
      ctx.fillRect(tx, CANVAS_H - th, tw, th)
      ctx.beginPath()
      ctx.arc(tx + tw / 2, CANVAS_H - th, tw * 0.62, Math.PI, 0)
      ctx.fill()
      ctx.fillRect(tx + tw / 2 - 1.5, CANVAS_H - th - tw * 0.62 - 34, 3, 34)
      ctx.fillStyle = 'rgba(255,210,122,0.9)'
      ctx.fillRect(tx + tw / 2 - 5, CANVAS_H - th + 40, 10, 16)
      ctx.fillRect(tx + tw / 2 - 5, CANVAS_H - th + 110, 10, 16)
    }
  })

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

const WALL_COLOR = '#0a0e18'
const FRAME_COLOR = '#05070d'

export default function Room() {
  const skyline = useMemo(() => makeSkylineTexture(), [])

  return (
    <group>
      {/* ciudad al otro lado del cristal */}
      <mesh position={[0, 2.5, -14]}>
        <planeGeometry args={[36, 11]} />
        <meshBasicMaterial map={skyline} fog={false} toneMapped={false} />
      </mesh>

      {/* pared con hueco de ventanal (x -5..5, y 0.2..4.2) */}
      <mesh position={[-12.5, 3, -5]}>
        <boxGeometry args={[15, 7.6, 0.3]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={1} />
      </mesh>
      <mesh position={[12.5, 3, -5]}>
        <boxGeometry args={[15, 7.6, 0.3]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={1} />
      </mesh>
      <mesh position={[0, -0.3, -5]}>
        <boxGeometry args={[10, 1, 0.3]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={1} />
      </mesh>
      <mesh position={[0, 5.5, -5]}>
        <boxGeometry args={[10, 2.6, 0.3]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={1} />
      </mesh>

      {/* marco y divisiones */}
      {[-1.67, 1.67].map((x) => (
        <mesh key={x} position={[x, 2.2, -4.9]}>
          <boxGeometry args={[0.1, 4, 0.12]} />
          <meshStandardMaterial color={FRAME_COLOR} metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 2.2, -4.9]}>
        <boxGeometry args={[10, 0.1, 0.12]} />
        <meshStandardMaterial color={FRAME_COLOR} metalness={0.6} roughness={0.5} />
      </mesh>

      {/* alféizar */}
      <mesh position={[0, 0.22, -4.7]}>
        <boxGeometry args={[10.4, 0.08, 0.5]} />
        <meshStandardMaterial color="#11151f" roughness={0.8} />
      </mesh>

      {/* luz fría de luna entrando por la ventana */}
      <pointLight position={[0, 3, -3.5]} color="#7f9bff" intensity={6} distance={10} />
    </group>
  )
}