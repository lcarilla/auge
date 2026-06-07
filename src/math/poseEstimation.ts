import { Vector3 } from 'three'

import { EYE_RADIUS_MM, projectToMicroscopeView } from './geometry'

export type TipEstimate = {
  denominator: number | null
  estimatedTip: Vector3 | null
  errorMm: number | null
  lightTipMm: Vector3
  lightProjectionMm: { x: number; z: number }
  magnification: number
  mmPerPx: number
  numerator: number | null
  observedPx: { x: number; y: number }
  observedShadowPx: { x: number; y: number } | null
  projectedRayMm: { x: number; z: number } | null
  projectedTipMm: { x: number; z: number }
  projectedTipOffsetMm: { x: number; z: number } | null
  rayParameter: number | null
  rayVectorMm: Vector3 | null
  shadowDepthMm: number | null
  shadowProjectionMm: { x: number; z: number } | null
  shadowRadicandMm2: number | null
  shadowReconstructedMm: Vector3 | null
  trueTipMm: Vector3
  viewCenterPx: number
  viewSizePx: number
}

export function estimateTipFromShadowRay({
  actualTip,
  lightTip,
  magnification,
  shadowPoint,
  viewSize,
}: {
  actualTip: Vector3
  lightTip: Vector3
  magnification: number
  shadowPoint: Vector3 | null
  viewSize: number
}): TipEstimate {
  const visibleDiameterMm = (EYE_RADIUS_MM * 2) / magnification
  const mmPerPx = visibleDiameterMm / viewSize
  const viewCenterPx = viewSize / 2
  const observedPx = projectToMicroscopeView(actualTip, 12, magnification, viewSize)
  const trueTipMm = actualTip.clone()
  const projectedTipMm = { x: actualTip.x, z: actualTip.z }
  const lightTipMm = lightTip.clone()
  const lightProjectionMm = { x: lightTip.x, z: lightTip.z }

  if (!shadowPoint) {
    return {
      denominator: null,
      estimatedTip: null,
      errorMm: null,
      lightTipMm,
      lightProjectionMm,
      magnification,
      mmPerPx,
      numerator: null,
      observedPx,
      observedShadowPx: null,
      projectedRayMm: null,
      projectedTipMm,
      projectedTipOffsetMm: null,
      rayParameter: null,
      rayVectorMm: null,
      shadowDepthMm: null,
      shadowProjectionMm: null,
      shadowRadicandMm2: null,
      shadowReconstructedMm: null,
      trueTipMm,
      viewCenterPx,
      viewSizePx: viewSize,
    }
  }

  const observedShadowPx = projectToMicroscopeView(shadowPoint, 12, magnification, viewSize)
  const shadowProjectionMm = {
    x: (observedShadowPx.x - viewCenterPx) * mmPerPx,
    z: -(observedShadowPx.y - viewCenterPx) * mmPerPx,
  }
  const shadowRadicandMm2 =
    EYE_RADIUS_MM * EYE_RADIUS_MM -
    shadowProjectionMm.x * shadowProjectionMm.x -
    shadowProjectionMm.z * shadowProjectionMm.z
  const shadowDepthMm = -Math.sqrt(Math.max(shadowRadicandMm2, 0))
  const shadowReconstructedMm = new Vector3(
    shadowProjectionMm.x,
    shadowDepthMm,
    shadowProjectionMm.z,
  )
  const rayVectorMm = shadowReconstructedMm.clone().sub(lightTip)
  const projectedRayMm = { x: rayVectorMm.x, z: rayVectorMm.z }
  const projectedTipOffsetMm = {
    x: projectedTipMm.x - lightProjectionMm.x,
    z: projectedTipMm.z - lightProjectionMm.z,
  }
  const denominator = projectedRayMm.x * projectedRayMm.x + projectedRayMm.z * projectedRayMm.z

  if (denominator < 0.000001) {
    return {
      denominator,
      estimatedTip: null,
      errorMm: null,
      lightTipMm,
      lightProjectionMm,
      magnification,
      mmPerPx,
      numerator: null,
      observedPx,
      observedShadowPx,
      projectedRayMm,
      projectedTipMm,
      projectedTipOffsetMm,
      rayParameter: null,
      rayVectorMm,
      shadowDepthMm,
      shadowProjectionMm,
      shadowRadicandMm2,
      shadowReconstructedMm,
      trueTipMm,
      viewCenterPx,
      viewSizePx: viewSize,
    }
  }

  const numerator =
    projectedTipOffsetMm.x * projectedRayMm.x + projectedTipOffsetMm.z * projectedRayMm.z
  const rayParameter = numerator / denominator
  const estimatedTip = lightTip.clone().add(rayVectorMm.clone().multiplyScalar(rayParameter))

  return {
    denominator,
    estimatedTip,
    errorMm: estimatedTip.distanceTo(actualTip),
    lightTipMm,
    lightProjectionMm,
    magnification,
    mmPerPx,
    numerator,
    observedPx,
    observedShadowPx,
    projectedRayMm,
    projectedTipMm,
    projectedTipOffsetMm,
    rayParameter,
    rayVectorMm,
    shadowDepthMm,
    shadowProjectionMm,
    shadowRadicandMm2,
    shadowReconstructedMm,
    trueTipMm,
    viewCenterPx,
    viewSizePx: viewSize,
  }
}

export function formatVector(vector: Vector3 | null) {
  if (!vector) {
    return 'not visible'
  }

  return `(${vector.x.toFixed(2)}, ${vector.y.toFixed(2)}, ${vector.z.toFixed(2)})`
}
