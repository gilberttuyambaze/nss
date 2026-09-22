export type CampusLocale = 'en' | 'fr' | 'rw'

export type CampusCategory =
  | 'classrooms'
  | 'science'
  | 'resource'
  | 'admin'
  | 'sports'
  | 'boarding_dining'

export type GeoJsonPosition = [longitude: number, latitude: number]

export interface GeoJsonPolygon {
  type: 'Polygon'
  coordinates: GeoJsonPosition[][]
}

export type CampusTranslations = Partial<Record<CampusLocale, { name: string; description: string }>>

export interface CampusPhoto {
  url: string
  alt: string
  caption?: string
}

export interface CampusFact {
  label: string
  value: string
}

export interface CampusCta {
  label: Partial<Record<CampusLocale, string>>
  href: string
}

export interface CampusRecord {
  id: string
  published: boolean
  name: Partial<Record<CampusLocale, string>>
  boundary: GeoJsonPolygon
  pin: {
    latitude: number
    longitude: number
    plusCode: string
    googleMapsUrl: string
  }
  updatedAt: string
  updatedBy?: string
}

export interface CampusFacility {
  id: string
  slug: string
  sortOrder: number
  published: boolean
  needsReview: boolean
  translations: CampusTranslations
  category: CampusCategory
  iconKey: string
  geometry: GeoJsonPolygon
  photos: CampusPhoto[]
  facts: CampusFact[]
  cta?: CampusCta
  updatedAt: string
  updatedBy?: string
}

export interface ResolvedCampusRecord extends Omit<CampusRecord, 'name'> {
  name: string
}

export interface ResolvedCampusFacility extends Omit<CampusFacility, 'translations' | 'cta'> {
  name: string
  description: string
  cta?: { label: string; href: string }
}

export interface CampusSeedData {
  campus: CampusRecord
  facilities: CampusFacility[]
}

/** Firestore does not support GeoJSON's nested coordinate arrays directly. */
export interface StoredCampusRecord extends Omit<CampusRecord, 'boundary'> {
  boundaryJson: string
}

/** The app always rehydrates this to CampusFacility before it reaches a map. */
export interface StoredCampusFacility extends Omit<CampusFacility, 'geometry'> {
  geometryJson: string
}
