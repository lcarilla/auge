import { Html, Line } from '@react-three/drei'
import { Vector3 } from 'three'

import type { ForcepsPose } from '../math/forcepsPose'

type ForcepsProps = {
  pose: ForcepsPose
  showLabels: boolean
  trocar: Vector3
}

export function Forceps({ pose, showLabels, trocar }: ForcepsProps) {
  const handleEnd = pose.center.clone().sub(pose.axis.clone().multiplyScalar(7))
  const jawHinge = pose.center.clone().sub(pose.axis.clone().multiplyScalar(2.2))
  const leftHinge = jawHinge
    .clone()
    .add(pose.jawDirection.clone().multiplyScalar(-pose.openingMm * 0.32))
  const rightHinge = jawHinge
    .clone()
    .add(pose.jawDirection.clone().multiplyScalar(pose.openingMm * 0.32))

  return (
    <group>
      <Line color="#94a3b8" lineWidth={3} points={[trocar, handleEnd, jawHinge]} />
      <Line color="#dbeafe" lineWidth={5} points={[leftHinge, pose.leftTip]} />
      <Line color="#dbeafe" lineWidth={5} points={[rightHinge, pose.rightTip]} />
      <Line color="#38bdf8" lineWidth={2} points={[pose.leftTip, pose.rightTip]} />

      <mesh position={trocar}>
        <sphereGeometry args={[0.32, 24, 16]} />
        <meshStandardMaterial color="#60a5fa" emissive="#123a66" />
      </mesh>
      <mesh position={pose.center}>
        <sphereGeometry args={[0.28, 24, 16]} />
        <meshStandardMaterial color="#38bdf8" emissive="#064e63" />
      </mesh>
      <mesh position={pose.leftTip}>
        <sphereGeometry args={[0.28, 24, 16]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#155e75" />
      </mesh>
      <mesh position={pose.rightTip}>
        <sphereGeometry args={[0.28, 24, 16]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#155e75" />
      </mesh>

      {showLabels ? (
        <>
          <Html center className="scene-label cool" position={trocar}>
            forceps trocar
          </Html>
          <Html center className="scene-label cool" position={pose.center}>
            grasp center
          </Html>
          <Html center className="scene-label cool" position={pose.leftTip}>
            left tip
          </Html>
          <Html center className="scene-label cool" position={pose.rightTip}>
            right tip
          </Html>
        </>
      ) : null}
    </group>
  )
}
