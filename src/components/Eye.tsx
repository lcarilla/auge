import { Html, Line } from '@react-three/drei'
import { DoubleSide } from 'three'

import { EYE_RADIUS_MM } from '../math/geometry'

type EyeProps = {
  showLabels: boolean
  showRetina: boolean
}

const limbusY = Math.sqrt(EYE_RADIUS_MM * EYE_RADIUS_MM - 6 * 6)

export function Eye({ showLabels, showRetina }: EyeProps) {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[EYE_RADIUS_MM, 64, 32]} />
        <meshPhysicalMaterial
          color="#9dd8ff"
          opacity={0.12}
          roughness={0.2}
          side={DoubleSide}
          transparent
          transmission={0.72}
          wireframe
        />
      </mesh>

      {showRetina ? (
        <mesh>
          <sphereGeometry
            args={[EYE_RADIUS_MM - 0.08, 64, 28, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]}
          />
          <meshStandardMaterial
            color="#b5425f"
            emissive="#2f0711"
            opacity={0.34}
            roughness={0.75}
            side={DoubleSide}
            transparent
          />
        </mesh>
      ) : null}

      <mesh position={[0, limbusY, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6, 0.045, 8, 144]} />
        <meshStandardMaterial color="#78e7ff" emissive="#174e5c" />
      </mesh>

      <Line
        color="#5a6b88"
        lineWidth={1}
        points={[
          [-EYE_RADIUS_MM, 0, 0],
          [EYE_RADIUS_MM, 0, 0],
        ]}
      />
      <Line
        color="#5a6b88"
        lineWidth={1}
        points={[
          [0, -EYE_RADIUS_MM, 0],
          [0, EYE_RADIUS_MM, 0],
        ]}
      />
      <Line
        color="#5a6b88"
        lineWidth={1}
        points={[
          [0, 0, -EYE_RADIUS_MM],
          [0, 0, EYE_RADIUS_MM],
        ]}
      />

      {showLabels ? (
        <>
          <Html center className="scene-label" position={[0, limbusY + 0.35, 6.8]}>
            limbus radius 6 mm
          </Html>
          <Html center className="scene-label" position={[0, -EYE_RADIUS_MM - 0.7, 0]}>
            spherical retina
          </Html>
        </>
      ) : null}
    </group>
  )
}
