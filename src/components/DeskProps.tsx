import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

type Vec3 = [number, number, number]
const DESK_TOP = 0.46

/* Cilindro que une dos puntos */
function Segment({
  from,
  to,
  radius = 0.03,
  color = '#1d2230',
}: {
  from: Vec3
  to: Vec3
  radius?: number
  color?: string
}) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    const len = dir.length()
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize(),
    )
    return { position: a.clone().add(b).multiplyScalar(0.5), quaternion: q, length: len }
  }, [from, to])

  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[radius, radius, length, 12]} />
      <meshStandardMaterial color={color} metalness={0.8} roughness={0.35} />
    </mesh>
  )
}

/* ---------- Lámpara de escritorio ---------- */
function Lamp({ compact }: { compact: boolean }) {
  const base: Vec3 = compact ? [1.65, DESK_TOP + 0.03, -0.5] : [3.6, DESK_TOP + 0.03, -0.3]
  const elbow: Vec3 = compact ? [1.6, 2.5, -0.5] : [3.4, 2.2, -0.3]
  const head: Vec3 = compact ? [1.1, 2.3, -0.5] : [2.75, 2.0, -0.3]

  const target = useMemo(() => new THREE.Object3D(), [])
  const shadeQuat = useMemo(() => {
    const dir = new THREE.Vector3(-0.45, -0.9, 0.1).normalize()
    return new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.negate(),
    )
  }, [])

  return (
    <group>
      <mesh position={base}>
        <cylinderGeometry args={[0.32, 0.34, 0.06, 32]} />
        <meshStandardMaterial color="#1d2230" metalness={0.8} roughness={0.35} />
      </mesh>
      <Segment from={base} to={elbow} />
      <mesh position={elbow}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="#1d2230" metalness={0.8} roughness={0.35} />
      </mesh>
      <Segment from={elbow} to={head} />

            <group position={head} quaternion={shadeQuat}>
        <mesh>
          <cylinderGeometry args={[0.1, 0.3, 0.34, 32, 1, true]} />
          <meshStandardMaterial
            color="#4a5470"
            emissive="#ffb86b"
            emissiveIntensity={0.35}
            metalness={0.6}
            roughness={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, -0.08, 0]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color="#ffe2b0" toneMapped={false} />
        </mesh>
        {/* halo de la bombilla */}
        <mesh position={[0, -0.1, 0]}>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshBasicMaterial
            color="#ffb86b"
            transparent
            opacity={0.22}
            depthWrite={false}
            toneMapped={false}
            fog={false}
          />
        </mesh>
      </group>

      <primitive object={target} position={compact ? [0.3, DESK_TOP, 0.9] : [1.6, DESK_TOP, 0.9]} />
      <spotLight
        position={[head[0] - 0.05, head[1] - 0.15, head[2]]}
        target={target}
        color="#ffc98a"
        intensity={10}
        angle={0.8}
        penumbra={0.9}
        distance={9}
        decay={2}
      />
    </group>
  )
}

/* ---------- Vapor del café ---------- */
function Steam({ position }: { position: Vec3 }) {
  const refs = useRef<(THREE.Mesh | null)[]>([])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    refs.current.forEach((mesh, i) => {
      if (!mesh) return
      const p = (t * 0.18 + i / 6) % 1
      mesh.position.set(
        Math.sin(t * 1.3 + i * 2) * 0.12 * p,
        p * 0.55,
        Math.cos(t + i) * 0.03,
      )
      mesh.scale.setScalar(0.5 + p * 1.2)
      const material = mesh.material as THREE.MeshBasicMaterial
      material.opacity = 0.28 * (1 - p) * Math.min(1, p * 6)
    })
  })

  return (
    <group position={position}>
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
        >
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial
            color="#dfe6ff"
            transparent
            opacity={0}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- Taza de café ---------- */
function Mug({ compact }: { compact: boolean }) {
  return (
    <group position={compact ? [-0.95, DESK_TOP, 1.45] : [-2.6, DESK_TOP, 1.3]}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.16, 0.14, 0.3, 32]} />
        <meshStandardMaterial color="#e8e2d6" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.302, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.15, 32]} />
        <meshStandardMaterial color="#3b2314" roughness={0.3} />
      </mesh>
      <mesh position={[0.17, 0.15, 0]}>
        <torusGeometry args={[0.08, 0.025, 8, 16]} />
        <meshStandardMaterial color="#e8e2d6" roughness={0.45} />
      </mesh>
      <Steam position={[0, 0.32, 0]} />
    </group>
  )
}

/* ---------- Ratón con alfombrilla ---------- */
function Mouse() {
  return (
    <group position={[2.5, DESK_TOP, 1.4]}>
      <mesh position={[0, 0.006, 0]}>
        <boxGeometry args={[1.0, 0.012, 0.8]} />
        <meshStandardMaterial color="#11141d" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.047, 0]} scale={[0.15, 0.06, 0.24]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color="#20252f" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.093, -0.08]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.04, 12]} />
        <meshBasicMaterial color="#4f8cff" toneMapped={false} />
      </mesh>
    </group>
  )
}

/* ---------- Planta ---------- */
function Plant({ compact }: { compact: boolean }) {
  const leaves = useMemo(
    () =>
      Array.from({ length: 8 }).map((_, i) => ({
        angle: (i / 8) * Math.PI * 2,
        scale: 0.8 + (i % 3) * 0.2,
        tilt: 0.35 + (i % 2) * 0.25,
      })),
    [],
  )

  return (
      <group position={compact ? [-1.15, DESK_TOP, 0.05] : [-3.5, DESK_TOP, -0.55]}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.22, 0.16, 0.3, 24]} />
        <meshStandardMaterial color="#b5654a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.302, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.2, 24]} />
        <meshStandardMaterial color="#2a1c14" roughness={1} />
      </mesh>
      {leaves.map((leaf, i) => (
        <group key={i} position={[0, 0.3, 0]} rotation={[0, -leaf.angle, 0]}>
          <mesh
            position={[0.08 * leaf.scale, 0.26 * leaf.scale, 0]}
            rotation={[0, 0, -leaf.tilt]}
            scale={[0.05, 0.28 * leaf.scale, 0.015]}
          >
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#2f7d4f" roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ---------- Libreta y boli ---------- */
function Notebook({ compact }: { compact: boolean }) {
  return (
    <group
      position={compact ? [0.95, DESK_TOP, 1.5] : [-2.8, DESK_TOP, 0.5]}
      rotation={[0, compact ? -0.3 : 0.25, 0]}
    >
      <mesh position={[0, 0.006, 0]}>
        <boxGeometry args={[0.85, 0.012, 1.1]} />
        <meshStandardMaterial color="#1f3a5f" roughness={0.7} />
      </mesh>
      <mesh position={[0.015, 0.032, 0]}>
        <boxGeometry args={[0.8, 0.04, 1.05]} />
        <meshStandardMaterial color="#d9d4c7" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.058, 0]}>
        <boxGeometry args={[0.85, 0.012, 1.1]} />
        <meshStandardMaterial color="#1f3a5f" roughness={0.7} />
      </mesh>
      <mesh position={[0.05, 0.08, 0.1]} rotation={[0, 0.5, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.6, 10]} />
        <meshStandardMaterial color="#f1f1f1" roughness={0.4} />
      </mesh>
    </group>
  )
}

export default function DeskProps({ compact = false }: { compact?: boolean }) {
  return (
    <group>
      <Lamp compact={compact} />
      <Mug compact={compact} />
      {!compact && <Mouse />}
      <Plant compact={compact} />
      <Notebook compact={compact} />
    </group>
  )
}