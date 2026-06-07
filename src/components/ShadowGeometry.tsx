import { Html, Line } from '@react-three/drei'
import type { Vector3 } from 'three'

import type { ForcepsPose } from '../math/forcepsPose'

type ShadowGeometryProps = {
  forcepsPose: ForcepsPose
  leftShadow: Vector3 | null
  lightTip: Vector3
  rightShadow: Vector3 | null
  showLabels: boolean
  showRays: boolean
}

export function ShadowGeometry({
  forcepsPose,
  leftShadow,
  lightTip,
  rightShadow,
  showLabels,
  showRays,
}: ShadowGeometryProps) {
  return (
    <group>
      {showRays && leftShadow ? (
        <Line
          color="#fb7185"
          dashed
          dashScale={0.7}
          lineWidth={2}
          points={[lightTip, forcepsPose.leftTip, leftShadow]}
        />
      ) : null}
      {showRays && rightShadow ? (
        <Line
          color="#f43f5e"
          dashed
          dashScale={0.7}
          lineWidth={2}
          points={[lightTip, forcepsPose.rightTip, rightShadow]}
        />
      ) : null}
      {leftShadow && rightShadow ? (
        <Line color="#fb7185" lineWidth={3} points={[leftShadow, rightShadow]} />
      ) : null}

      {leftShadow ? (
        <mesh position={leftShadow}>
          <sphereGeometry args={[0.32, 24, 16]} />
          <meshStandardMaterial color="#fb7185" emissive="#7f1d1d" />
        </mesh>
      ) : null}
      {rightShadow ? (
        <mesh position={rightShadow}>
          <sphereGeometry args={[0.32, 24, 16]} />
          <meshStandardMaterial color="#f43f5e" emissive="#7f1d1d" />
        </mesh>
      ) : null}

      {showLabels ? (
        <>
          {leftShadow ? (
            <Html center className="scene-label shadow" position={leftShadow}>
              left shadow
            </Html>
          ) : null}
          {rightShadow ? (
            <Html center className="scene-label shadow" position={rightShadow}>
              right shadow
            </Html>
          ) : null}
        </>
      ) : null}
    </group>
  )
}
