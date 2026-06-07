import { Vector3 } from 'three'

export type Vec3Tuple = [number, number, number]

export const EYE_RADIUS_MM = 12

export function degToRad(degrees: number) {
  return (degrees * Math.PI) / 180
}

export function tupleToVector(tuple: Vec3Tuple) {
  return new Vector3(tuple[0], tuple[1], tuple[2])
}

export function vectorToTuple(vector: Vector3): Vec3Tuple {
  return [vector.x, vector.y, vector.z]
}

export function pointOnSphereFromAngles(radius: number, polarDeg: number, azimuthDeg: number) {
  const polar = degToRad(polarDeg)
  const azimuth = degToRad(azimuthDeg)
  const horizontal = Math.sin(polar) * radius

  return new Vector3(
    Math.cos(azimuth) * horizontal,
    Math.cos(polar) * radius,
    Math.sin(azimuth) * horizontal,
  )
}

export function raySphereIntersection(
  origin: Vector3,
  direction: Vector3,
  radius = EYE_RADIUS_MM,
) {
  const unitDirection = direction.clone().normalize()
  const a = unitDirection.dot(unitDirection)
  const b = 2 * origin.dot(unitDirection)
  const c = origin.dot(origin) - radius * radius
  const discriminant = b * b - 4 * a * c

  if (discriminant < 0) {
    return null
  }

  const sqrtDiscriminant = Math.sqrt(discriminant)
  const roots = [
    (-b - sqrtDiscriminant) / (2 * a),
    (-b + sqrtDiscriminant) / (2 * a),
  ].filter((distance) => distance > 0.0001)

  if (roots.length === 0) {
    return null
  }

  const nearest = Math.min(...roots)
  return origin.clone().add(unitDirection.multiplyScalar(nearest))
}

export function projectToMicroscopeView(
  point: Vector3,
  radius = EYE_RADIUS_MM,
  magnification = 1,
  size = 220,
) {
  const visibleDiameter = (radius * 2) / magnification
  const scale = size / visibleDiameter

  return {
    x: size / 2 + point.x * scale,
    y: size / 2 - point.z * scale,
  }
}

export function formatMm(value: number) {
  return `${value.toFixed(2)} mm`
}
