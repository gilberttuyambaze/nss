import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getFirestore, writeBatch } from 'firebase/firestore'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const campusSeed = JSON.parse(readFileSync(resolve(projectRoot, 'src/data/campusFacilities.json'), 'utf8'))

function loadEnvFile(fileName) {
  try {
    return Object.fromEntries(readFileSync(resolve(projectRoot, fileName), 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#') && line.includes('='))
      .map((line) => {
        const index = line.indexOf('=')
        return [line.slice(0, index).trim(), line.slice(index + 1).trim().replace(/^['"]|['"]$/g, '')]
      }))
  } catch {
    return {}
  }
}

const env = { ...loadEnvFile('.env'), ...loadEnvFile('.env.local') }
const requiredConfig = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID']
if (requiredConfig.some((key) => !env[key])) throw new Error('Firebase web configuration is missing from .env or .env.local.')
const seedEmail = env.FIREBASE_SERVER_EMAIL || env.VITE_ADMIN_EMAILS?.split(',')[0]?.trim()
const seedPassword = env.FIREBASE_SERVER_PASSWORD || env.SUPERADMIN_PASSWORD
if (!seedEmail || !seedPassword) {
  throw new Error('Campus seed requires FIREBASE_SERVER_EMAIL and FIREBASE_SERVER_PASSWORD (or VITE_ADMIN_EMAILS and SUPERADMIN_PASSWORD) in .env.local.')
}

function validateRing(ring) {
  if (!Array.isArray(ring) || ring.length < 4) throw new Error('Polygon requires a closed ring of at least four positions.')
  for (const position of ring) {
    if (!Array.isArray(position) || position.length !== 2 || !Number.isFinite(position[0]) || !Number.isFinite(position[1])) throw new Error('Polygon contains an invalid position.')
    if (position[0] < -180 || position[0] > 180 || position[1] < -90 || position[1] > 90) throw new Error('Polygon contains an out-of-range longitude or latitude.')
  }
  const first = ring[0]
  const last = ring[ring.length - 1]
  if (first[0] !== last[0] || first[1] !== last[1]) throw new Error('Polygon ring is not closed.')
}

validateRing(campusSeed.campus.boundary.coordinates[0])
for (const facility of campusSeed.facilities) validateRing(facility.geometry.coordinates[0])

const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
})
const db = getFirestore(app)
const auth = getAuth(app)
const batch = writeBatch(db)
const serializePolygon = (geometry) => JSON.stringify(geometry)
const toStoredCampus = (campus) => {
  const { boundary, ...record } = campus
  return { ...record, boundaryJson: serializePolygon(boundary) }
}
const toStoredFacility = (facility) => {
  const { geometry, ...record } = facility
  return { ...record, geometryJson: serializePolygon(geometry) }
}

try {
  await signInWithEmailAndPassword(auth, seedEmail, seedPassword)
} catch (error) {
  throw new Error(`Campus seed could not sign in as the configured admin: ${error instanceof Error ? error.message : 'unknown authentication error'}`)
}

// Fixed document IDs make this seed safe to re-run without duplicates.
batch.set(doc(db, 'campuses', campusSeed.campus.id), toStoredCampus(campusSeed.campus), { merge: true })
for (const facility of campusSeed.facilities) {
  batch.set(doc(db, 'campus_facilities', facility.id), toStoredFacility(facility), { merge: true })
}
await batch.commit()

console.log(JSON.stringify({ ok: true, campus: campusSeed.campus.id, facilities: campusSeed.facilities.length, actor: seedEmail }, null, 2))
