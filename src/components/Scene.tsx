import { useEffect, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import Desktop from '../Desktop'
import Room from './Room'
import DeskProps from './DeskProps'

/* ---------- Medidas de la pantalla (DOM) ---------- */
const SCREEN_WIDTH = 1280
const SCREEN_HEIGHT = 720
const SCREEN_UNITS_W = 3.2
const SCREEN_UNITS_H = 1.8

const FOV_TAN = Math.tan((45 * Math.PI) / 180 / 2)
const INTRO_SECONDS = 3.4
const FAR_DISTANCE = 7.5
const OVERVIEW_EXTRA = 4.5
const OVERVIEW_TARGET = new THREE.Vector3(0.4, 1.1, 0.3)
const MOBILE_FIT_WIDTH = 7.4
const MOBILE_FIT_HEIGHT = 4.8
const MOBILE_TARGET = new THREE.Vector3(0, 1.3, 0.6)

/* ---------- Geometría de la tapa (bisagra + inclinación) ---------- */
const LID_POSITION = new THREE.Vector3(0, 0.58, -0.1)
const LID_TILT = -0.2 // negativo = la tapa se inclina hacia atrás
const SCREEN_LOCAL_Y = 1.08
const SCREEN_LOCAL_Z = 0.046

const lidMatrix = new THREE.Matrix4().compose(
  LID_POSITION,
  new THREE.Quaternion().setFromEuler(new THREE.Euler(LID_TILT, 0, 0)),
  new THREE.Vector3(1, 1, 1),
)

const lidPoint = (x: number, y: number) =>
  new THREE.Vector3(x, y, SCREEN_LOCAL_Z).applyMatrix4(lidMatrix)

const halfW = SCREEN_UNITS_W / 2
const halfH = SCREEN_UNITS_H / 2

// Orden: arriba-izq, arriba-der, abajo-der, abajo-izq
const screenCorners = [
  lidPoint(-halfW, SCREEN_LOCAL_Y + halfH),
  lidPoint(halfW, SCREEN_LOCAL_Y + halfH),
  lidPoint(halfW, SCREEN_LOCAL_Y - halfH),
  lidPoint(-halfW, SCREEN_LOCAL_Y - halfH),
]
const SCREEN_CENTER = lidPoint(0, SCREEN_LOCAL_Y)
const SCREEN_NORMAL = new THREE.Vector3(0, 0, 1).transformDirection(lidMatrix)

/* ---------- Utilidades ---------- */
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

// Homografía cuadrado unidad -> cuadrilátero (Heckbert) como matrix3d de CSS
function computeMatrix3d(
  p: { x: number; y: number }[],
  w: number,
  h: number,
): string | null {
  const [p0, p1, p2, p3] = p
  const dx1 = p1.x - p2.x
  const dx2 = p3.x - p2.x
  const dx3 = p0.x - p1.x + p2.x - p3.x
  const dy1 = p1.y - p2.y
  const dy2 = p3.y - p2.y
  const dy3 = p0.y - p1.y + p2.y - p3.y
  const det = dx1 * dy2 - dy1 * dx2
  if (Math.abs(det) < 1e-9) return null

  const g = (dx3 * dy2 - dy3 * dx2) / det
  const hh = (dx1 * dy3 - dy1 * dx3) / det
  const a = p1.x - p0.x + g * p1.x
  const b = p3.x - p0.x + hh * p3.x
  const c = p0.x
  const d = p1.y - p0.y + g * p1.y
  const e = p3.y - p0.y + hh * p3.y
  const f = p0.y

  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${hh / h},0,0,1,0,${c},${f},0,1)`
}

/* ---------- Cámara: se acerca a la pantalla al arrancar ---------- */
const ENTER_SECONDS = 1.2

function CameraRig({
  overview,
  mobile = false,
  entering = false,
  onEntered,
}: {
  overview: boolean
  mobile?: boolean
  entering?: boolean
  onEntered?: () => void
}) {
  const progress = useRef(0)
  const enter = useRef(0)
  const entered = useRef(false)
  const view = useRef(0)
  const mouse = useRef({ x: 0, y: 0 })
  const smooth = useRef({ x: 0, y: 0 })
  const target = useMemo(() => new THREE.Vector3(), [])
  const posFit = useMemo(() => new THREE.Vector3(), [])
  const posNear = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    const onMove = (ev: MouseEvent) => {
      mouse.current.x = (ev.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = (ev.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)

    progress.current = Math.min(1, progress.current + delta / INTRO_SECONDS)
    const e = easeInOutCubic(progress.current)

    const { width, height } = state.size
    const aspect = width / height
    const fovTan = Math.tan(
      ((state.camera as THREE.PerspectiveCamera).fov * Math.PI) / 360,
    )

    const nearByHeight = SCREEN_UNITS_H / (0.85 * 2 * fovTan)
    const nearByWidth = SCREEN_UNITS_W / (0.9 * 2 * fovTan * aspect)
    const near = Math.max(nearByHeight, nearByWidth)

    // Móvil: vista general donde cabe toda la escena; al pulsar "Abrir
    // escritorio" la cámara se acerca a la pantalla y avisamos al terminar
    if (mobile) {
      const fitByWidth = MOBILE_FIT_WIDTH / 2 / (fovTan * aspect)
      const fitByHeight = MOBILE_FIT_HEIGHT / 2 / fovTan
      const fit = Math.max(fitByWidth, fitByHeight)
      const distance = fit * (1 + 0.3 * (1 - e))

      posFit.set(
        MOBILE_TARGET.x + 1.2 * (1 - e),
        MOBILE_TARGET.y + 1.3 + 0.8 * (1 - e),
        MOBILE_TARGET.z + distance,
      )

      if (entering) {
        enter.current = Math.min(1, enter.current + delta / ENTER_SECONDS)
      }
      const z = easeInOutCubic(enter.current)

      posNear.copy(SCREEN_CENTER).addScaledVector(SCREEN_NORMAL, near)
      state.camera.position.copy(posFit).lerp(posNear, z)
      target.copy(MOBILE_TARGET).lerp(SCREEN_CENTER, z)
      state.camera.lookAt(target)

      if (entering && enter.current >= 1 && !entered.current) {
        entered.current = true
        onEntered?.()
      }
      return
    }

    view.current = THREE.MathUtils.damp(view.current, overview ? 1 : 0, 2.5, delta)
    smooth.current.x = THREE.MathUtils.damp(smooth.current.x, mouse.current.x, 3, delta)
    smooth.current.y = THREE.MathUtils.damp(smooth.current.y, mouse.current.y, 3, delta)

    const distance =
      near + (FAR_DISTANCE - near) * (1 - e) + view.current * OVERVIEW_EXTRA

    state.camera.position.set(
      SCREEN_CENTER.x +
        SCREEN_NORMAL.x * distance +
        1.2 * (1 - e) +
        view.current * 0.8 +
        smooth.current.x * 0.9 * e * view.current,
      SCREEN_CENTER.y +
        SCREEN_NORMAL.y * distance +
        0.55 * (1 - e) +
        view.current * 1.2 -
        smooth.current.y * 0.35 * e * view.current,
      SCREEN_CENTER.z + SCREEN_NORMAL.z * distance,
    )

    target.copy(SCREEN_CENTER).lerp(OVERVIEW_TARGET, view.current)
    state.camera.lookAt(target)
  })

  return null
}

/* ---------- Sincroniza el escritorio HTML con la pantalla 3D ---------- */
function ScreenSync({ layerRef }: { layerRef: RefObject<HTMLDivElement | null> }) {
  const { camera, size } = useThree()
  const vec = useMemo(() => new THREE.Vector3(), [])

  useFrame(() => {
    const layer = layerRef.current
    if (!layer) return

    camera.updateMatrixWorld()

    let visible = true
    const pts = screenCorners.map((corner) => {
      vec.copy(corner).project(camera)
      if (vec.z > 1) visible = false
      return {
        x: (vec.x * 0.5 + 0.5) * size.width,
        y: (-vec.y * 0.5 + 0.5) * size.height,
      }
    })

    const matrix = visible ? computeMatrix3d(pts, SCREEN_WIDTH, SCREEN_HEIGHT) : null
    if (!matrix) {
      layer.style.visibility = 'hidden'
      return
    }
    layer.style.transform = matrix
    layer.style.visibility = 'visible'
  })

  return null
}

/* ---------- Portátil ---------- */
const KEY_GEOMETRY = new THREE.BoxGeometry(1, 1, 1)
const KEY_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#161a24',
  emissive: '#2a4fbf',
  emissiveIntensity: 0.14,
  roughness: 0.6,
})

function Keyboard() {
  const keys = useMemo(() => {
    const list: { x: number; z: number; w: number }[] = []
    const pitch = 0.235
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 14; col++) {
        list.push({ x: (col - 6.5) * pitch, z: 0.3 + row * pitch, w: 0.2 })
      }
    }
    const z = 0.3 + 4 * pitch
    list.push(
      { x: -1.45, z, w: 0.2 },
      { x: -1.2, z, w: 0.2 },
      { x: 0, z, w: 1.7 },
      { x: 1.2, z, w: 0.2 },
      { x: 1.45, z, w: 0.2 },
    )
    return list
  }, [])

  return (
    <group>
      {/* hueco del teclado */}
      <mesh position={[0, 0.562, 0.78]}>
        <boxGeometry args={[3.36, 0.012, 1.5]} />
        <meshStandardMaterial color="#0b0e15" roughness={0.8} />
      </mesh>
      {keys.map((k, i) => (
        <mesh
          key={i}
          geometry={KEY_GEOMETRY}
          material={KEY_MATERIAL}
          position={[k.x, 0.588, k.z]}
          scale={[k.w, 0.04, 0.2]}
        />
      ))}
    </group>
  )
}

function Laptop() {
  return (
    <group>
      {/* base */}
      <mesh position={[0, 0.51, 1.0]}>
        <boxGeometry args={[3.5, 0.1, 2.3]} />
        <meshStandardMaterial color="#2a2f3a" metalness={0.8} roughness={0.35} />
      </mesh>

      <Keyboard />

      {/* trackpad */}
      <mesh position={[0, 0.566, 1.78]}>
        <boxGeometry args={[1.3, 0.012, 0.7]} />
        <meshStandardMaterial color="#1a1f2b" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* bisagra */}
      <mesh position={[0, 0.58, -0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 3.0, 16]} />
        <meshStandardMaterial color="#1d212b" metalness={0.9} roughness={0.3} />
      </mesh>

      {/* tapa */}
      <group position={LID_POSITION} rotation={[LID_TILT, 0, 0]}>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[3.5, 2.1, 0.08]} />
          <meshStandardMaterial color="#2a2f3a" metalness={0.8} roughness={0.35} />
        </mesh>

        {/* marco negro de la pantalla */}
        <mesh position={[0, 1.05, 0.041]}>
          <planeGeometry args={[3.38, 1.98]} />
          <meshBasicMaterial color="#050608" />
        </mesh>

        {/* cámara web + led */}
        <mesh position={[0, 2.01, 0.0425]}>
          <circleGeometry args={[0.018, 16]} />
          <meshBasicMaterial color="#1b2230" />
        </mesh>
        <mesh position={[0.07, 2.01, 0.0425]}>
          <circleGeometry args={[0.008, 12]} />
          <meshBasicMaterial color="#3dff8a" />
        </mesh>

        {/* luz de la pantalla sobre el teclado */}
        <pointLight position={[0, 1.0, 0.9]} color="#4f8cff" intensity={4} distance={4} />
      </group>
    </group>
  )
}

function Desk() {
  return (
    <group>
      <mesh position={[0, 0.4, 0.7]}>
        <boxGeometry args={[8, 0.12, 3.2]} />
        <meshStandardMaterial color="#141824" roughness={0.7} metalness={0.2} />
      </mesh>
      {[
        [-3.7, 2.1],
        [3.7, 2.1],
        [-3.7, -0.7],
        [3.7, -0.7],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, -0.23, z]}>
          <boxGeometry args={[0.18, 1.14, 0.18]} />
          <meshStandardMaterial color="#0f131d" roughness={0.8} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- Escena ---------- */
type SceneProps = {
  onQuickView?: () => void
  mobile?: boolean
  onEnter?: () => void
}

export default function Scene({ onQuickView, mobile = false, onEnter }: SceneProps) {
  const layerRef = useRef<HTMLDivElement>(null)
  const [overview, setOverview] = useState(false)
  const [entering, setEntering] = useState(false)

  return (
    <div className="stage">
      <Canvas
        key={mobile ? 'mobile' : 'desktop'}
        camera={{ position: [1.2, 2.3, 7], fov: mobile ? 60 : 45, near: 0.1, far: 80 }}
        dpr={mobile ? [1, 1.5] : [1, 2]}
      >
        <color attach="background" args={['#05070d']} />
        <fog attach="fog" args={mobile ? ['#05070d', 25, 70] : ['#05070d', 9, 24]} />

        <ambientLight intensity={0.4} />
        <pointLight position={[-3, 3, 3]} color="#4f8cff" intensity={25} />
        <pointLight position={[3.5, 2, 2.5]} color="#ff9a5a" intensity={10} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.8, 2.5]}>
          <planeGeometry args={[40, 15]} />
          <meshStandardMaterial color="#080b13" roughness={0.9} />
        </mesh>

        <Room />
        <Desk />
        <DeskProps />
        <Laptop />
        <CameraRig
          overview={overview}
          mobile={mobile}
          entering={entering}
          onEntered={onEnter}
        />
        <ScreenSync layerRef={layerRef} />
      </Canvas>

      <div
        ref={layerRef}
        className="screen-layer"
        style={{ width: SCREEN_WIDTH, height: SCREEN_HEIGHT }}
      >
        <Desktop />
      </div>

      <div className={mobile ? 'view-actions view-actions-mobile' : 'view-actions'}>
        {mobile ? (
          <button
            type="button"
            className="view-btn"
            disabled={entering}
            style={{ opacity: entering ? 0 : 1, transition: 'opacity 0.3s' }}
            onClick={() => setEntering(true)}
          >
            Abrir escritorio
          </button>
        ) : (
          <>
            <button
              type="button"
              className="view-btn"
              onClick={() => setOverview((value) => !value)}
            >
              {overview ? 'Abrir escritorio' : 'Ver habitación'}
            </button>
            <button type="button" className="view-btn" onClick={onQuickView}>
              Versión Clásica
            </button>
          </>
        )}
      </div>
    </div>
  )
}