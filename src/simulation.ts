import { Vector3 } from 'three'

import { calculateLimbusScale, calculateTrocarScale } from './math/calibration'
import { calculateForcepsPose } from './math/forcepsPose'
import {
  EYE_RADIUS_MM,
  pointOnSphereFromAngles,
  raySphereIntersection,
} from './math/geometry'

export type SimulationSettings = {
  forcepsX: number
  forcepsY: number
  forcepsZ: number
  openingMm: number
  forcepsYawDeg: number
  forcepsPitchDeg: number
  forcepsRollDeg: number
  lightAzimuthDeg: number
  lightPolarDeg: number
  lightInsertionMm: number
  lightTargetX: number
  lightTargetZ: number
  magnification: number
  showCone: boolean
  showLabels: boolean
  showRays: boolean
  showRetina: boolean
}

export type SimulationGeometry = ReturnType<typeof deriveSimulationGeometry>

export const defaultSettings: SimulationSettings = {
  forcepsX: 2.2,
  forcepsY: -1.2,
  forcepsZ: 1.2,
  openingMm: 2.4,
  forcepsYawDeg: -28,
  forcepsPitchDeg: 10,
  forcepsRollDeg: 8,
  lightAzimuthDeg: -135,
  lightPolarDeg: 34,
  lightInsertionMm: 9,
  lightTargetX: 1,
  lightTargetZ: 0.6,
  magnification: 1.15,
  showCone: true,
  showLabels: true,
  showRays: true,
  showRetina: true,
}

export function deriveSimulationGeometry(settings: SimulationSettings) {
  const lightTrocar = pointOnSphereFromAngles(
    EYE_RADIUS_MM,
    settings.lightPolarDeg,
    settings.lightAzimuthDeg,
  )
  const forcepsTrocar = pointOnSphereFromAngles(EYE_RADIUS_MM, 34, 42)
  const targetOnRetina = new Vector3(settings.lightTargetX, -EYE_RADIUS_MM, settings.lightTargetZ)
  const lightAxis = targetOnRetina.clone().sub(lightTrocar).normalize()
  const lightTip = lightTrocar.clone().add(lightAxis.clone().multiplyScalar(settings.lightInsertionMm))
  const lightedCenter =
    raySphereIntersection(lightTip, lightAxis, EYE_RADIUS_MM) ?? targetOnRetina.clone()

  const forcepsPose = calculateForcepsPose({
    center: [settings.forcepsX, settings.forcepsY, settings.forcepsZ],
    openingMm: settings.openingMm,
    yawDeg: settings.forcepsYawDeg,
    pitchDeg: settings.forcepsPitchDeg,
    rollDeg: settings.forcepsRollDeg,
  })

  const leftShadow = raySphereIntersection(
    lightTip,
    forcepsPose.leftTip.clone().sub(lightTip),
    EYE_RADIUS_MM,
  )
  const rightShadow = raySphereIntersection(
    lightTip,
    forcepsPose.rightTip.clone().sub(lightTip),
    EYE_RADIUS_MM,
  )

  const trocarPlanarDistanceMm = Math.hypot(
    lightTrocar.x - forcepsTrocar.x,
    lightTrocar.z - forcepsTrocar.z,
  )
  const limbusScaleMmPerPx = calculateLimbusScale({
    limbusRadiusMm: 6,
    limbusRadiusPx: 112,
    trocarDistanceMm: trocarPlanarDistanceMm,
    trocarDistancePx: 164,
    magnification: settings.magnification,
  })
  const trocarScaleMmPerPx = calculateTrocarScale({
    limbusRadiusMm: 6,
    limbusRadiusPx: 112,
    trocarDistanceMm: trocarPlanarDistanceMm,
    trocarDistancePx: 164,
    magnification: settings.magnification,
  })

  return {
    eyeRadiusMm: EYE_RADIUS_MM,
    forcepsPose,
    forcepsTrocar,
    leftShadow,
    lightAxis,
    lightedCenter,
    lightTip,
    lightTrocar,
    limbusScaleMmPerPx,
    rightShadow,
    targetOnRetina,
    trocarPlanarDistanceMm,
    trocarScaleMmPerPx,
  }
}
