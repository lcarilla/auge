import { Vector3 } from 'three'

import { EYE_RADIUS_MM } from './geometry'

export type CalibrationInput = {
  limbusRadiusMm: number
  limbusRadiusPx: number
  trocarDistanceMm: number
  trocarDistancePx: number
  magnification: number
}

export function calculateLimbusScale(input: CalibrationInput) {
  const visibleLimbusPx = input.limbusRadiusPx * input.magnification
  return input.limbusRadiusMm / visibleLimbusPx
}

export function calculateTrocarScale(input: CalibrationInput) {
  const visibleTrocarPx = input.trocarDistancePx * input.magnification
  return input.trocarDistanceMm / visibleTrocarPx
}

export function estimateSurfacePointFromMicroscope(
  xPx: number,
  yPx: number,
  scaleMmPerPx: number,
  imageCenterPx: number,
  lowerHemisphere: boolean,
) {
  const x = (xPx - imageCenterPx) * scaleMmPerPx
  const z = -(yPx - imageCenterPx) * scaleMmPerPx
  const horizontalSquared = x * x + z * z
  const yMagnitude = Math.sqrt(Math.max(EYE_RADIUS_MM * EYE_RADIUS_MM - horizontalSquared, 0))

  return new Vector3(x, lowerHemisphere ? -yMagnitude : yMagnitude, z)
}
