import { Html, Line } from '@react-three/drei'
import { DoubleSide, Quaternion, Vector3 } from 'three'

type LightProbeProps = {
  lightedCenter: Vector3
  showCone: boolean
  showLabels: boolean
  tip: Vector3
  trocar: Vector3
}

export function LightProbe({
  lightedCenter,
  showCone,
  showLabels,
  tip,
  trocar,
}: LightProbeProps) {
  const coneHeight = tip.distanceTo(lightedCenter)
  const coneRadius = Math.max(coneHeight * 0.26, 0.2)
  const conePosition = tip.clone().add(lightedCenter).multiplyScalar(0.5)
  const coneDirection = tip.clone().sub(lightedCenter).normalize()
  const coneQuaternion = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), coneDirection)

  return (
    <group>
      <Line color="#f7cc5b" lineWidth={4} points={[trocar, tip]} />
      <Line color="#ffe9a6" dashed dashScale={0.8} lineWidth={2} points={[tip, lightedCenter]} />

      {showCone ? (
        <mesh position={conePosition} quaternion={coneQuaternion}>
          <coneGeometry args={[coneRadius, coneHeight, 48, 1, true]} />
          <meshBasicMaterial
            color="#ffd666"
            depthWrite={false}
            opacity={0.15}
            side={DoubleSide}
            transparent
          />
        </mesh>
      ) : null}

      <mesh position={trocar}>
        <sphereGeometry args={[0.35, 24, 16]} />
        <meshStandardMaterial color="#f59e0b" emissive="#5a3300" />
      </mesh>
      <mesh position={tip}>
        <sphereGeometry args={[0.42, 24, 16]} />
        <meshStandardMaterial color="#ffe08a" emissive="#8a5e00" />
      </mesh>
      <mesh position={lightedCenter}>
        <sphereGeometry args={[0.34, 24, 16]} />
        <meshStandardMaterial color="#fff7cc" emissive="#c68a00" />
      </mesh>

      {showLabels ? (
        <>
          <Html center className="scene-label warm" position={trocar}>
            light trocar
          </Html>
          <Html center className="scene-label warm" position={tip}>
            light tip
          </Html>
          <Html center className="scene-label warm" position={lightedCenter}>
            lighted center
          </Html>
        </>
      ) : null}
    </group>
  )
}
