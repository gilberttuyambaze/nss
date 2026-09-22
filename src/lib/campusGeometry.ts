import type { CampusLocale, GeoJsonPolygon, GeoJsonPosition } from '@/types/campus'

const EARTH_RADIUS_METRES = 6_371_008.8

const isPosition = (value: unknown): value is GeoJsonPosition =>
  Array.isArray(value)
  && value.length === 2
  && typeof value[0] === 'number'
  && Number.isFinite(value[0])
  && typeof value[1] === 'number'
  && Number.isFinite(value[1])

export function validatePolygon(geometry: unknown): { valid: boolean; error?: string } {
  if (!geometry || typeof geometry !== 'object' || (geometry as GeoJsonPolygon).type !== 'Polygon') {
    return { valid: false, error: 'Geometry must be a GeoJSON Polygon.' }
  }

  const rings = (geometry as GeoJsonPolygon).coordinates
  if (!Array.isArray(rings) || rings.length === 0 || !Array.isArray(rings[0])) {
    return { valid: false, error: 'A Polygon must include an outer coordinate ring.' }
  }

  const outerRing = rings[0]
  if (outerRing.length < 4) {
    return { valid: false, error: 'A polygon ring needs at least four positions.' }
  }

  for (const position of outerRing) {
    if (!isPosition(position)) return { valid: false, error: 'Every position must contain numeric longitude and latitude.' }
    const [longitude, latitude] = position
    if (longitude < -180 || longitude > 180 || latitude < -90 || latitude > 90) {
      return { valid: false, error: 'A polygon position is outside the valid longitude or latitude range.' }
    }
  }

  const first = outerRing[0]
  const last = outerRing[outerRing.length - 1]
  if (first[0] !== last[0] || first[1] !== last[1]) {
    return { valid: false, error: 'The outer polygon ring must be closed.' }
  }

  return { valid: true }
}

/**
 * Firestore does not allow nested arrays. Keep the original GeoJSON, including
 * coordinate ordering and precision, as a JSON string at rest and rehydrate it
 * at the data-access boundary.
 */
export function serializePolygon(geometry: GeoJsonPolygon) {
  const validation = validatePolygon(geometry)
  if (!validation.valid) throw new Error(validation.error)
  return JSON.stringify(geometry)
}

export function parseStoredPolygon(value: unknown): GeoJsonPolygon {
  if (typeof value !== 'string') throw new Error('Stored campus geometry is missing.')
  let geometry: unknown
  try {
    geometry = JSON.parse(value)
  } catch {
    throw new Error('Stored campus geometry is not valid JSON.')
  }
  const validation = validatePolygon(geometry)
  if (!validation.valid) throw new Error(validation.error)
  return geometry as GeoJsonPolygon
}

/** Calculates the geodesic area of the outer ring in square metres. */
export function calculatePolygonAreaSqM(geometry: GeoJsonPolygon): number {
  const validation = validatePolygon(geometry)
  if (!validation.valid) throw new Error(validation.error)

  const ring = geometry.coordinates[0]
  let area = 0
  for (let index = 0; index < ring.length - 1; index += 1) {
    const [longitudeA, latitudeA] = ring[index]
    const [longitudeB, latitudeB] = ring[index + 1]
    const longitudeDelta = ((longitudeB - longitudeA) * Math.PI) / 180
    const latitudeARadians = (latitudeA * Math.PI) / 180
    const latitudeBRadians = (latitudeB * Math.PI) / 180
    area += longitudeDelta * (2 + Math.sin(latitudeARadians) + Math.sin(latitudeBRadians))
  }
  return Math.abs((area * EARTH_RADIUS_METRES * EARTH_RADIUS_METRES) / 2)
}

export function withTranslationFallback<T>(translations: Partial<Record<CampusLocale, T>>, locale: CampusLocale): T | undefined {
  return translations[locale] ?? translations.en ?? translations.fr ?? translations.rw
}
