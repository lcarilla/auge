import { Euler, Vector3 } from 'three'

import type { Vec3Tuple } from './geometry'
import { tupleToVector, vectorToTuple } from './geometry'

export type ForcepsPoseInput = {
  center: Vec3Tuple
  openingMm: number
  yawDeg: number
  pitchDeg: number
  rollDeg: number
}

export type ForcepsPose = {
  center: Vector3
  leftTip: Vector3
  rightTip: Vector3
  axis: Vector3
  jawDirection: Vector3
  openingMm: number
}

export function calculateForcepsPose(input: ForcepsPoseInput): ForcepsPose {
  const center = tupleToVector(input.center)
  const euler = new Euler(
    (input.pitchDeg * Math.PI) / 180,
    (input.yawDeg * Math.PI) / 180,
    (input.rollDeg * Math.PI) / 180,
    'YXZ',
  )
  const jawDirection = new Vector3(1, 0, 0).applyEuler(euler).normalize()
  const axis = new Vector3(0, 1, 0).applyEuler(euler).normalize()
  const halfOpening = input.openingMm / 2

  return {
    center,
    leftTip: center.clone().add(jawDirection.clone().multiplyScalar(-halfOpening)),
    rightTip: center.clone().add(jawDirection.clone().multiplyScalar(halfOpening)),
    axis,
    jawDirection,
    openingMm: input.openingMm,
  }
}

export function createForcepsPoseInput(
  center: Vector3,
  openingMm: number,
  yawDeg: number,
  pitchDeg: number,
  rollDeg: number,
): ForcepsPoseInput {
  return {
    center: vectorToTuple(center),
    openingMm,
    yawDeg,
    pitchDeg,
    rollDeg,
  }
}
