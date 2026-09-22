/**
 * NSS Testimonials Seed Script
 * ============================
 * Run this ONCE to push the three original hardcoded testimonials into Firestore.
 * The script is idempotent — it checks for existing entries before inserting.
 *
 * Usage: node scripts/seed-testimonials.mjs
 *
 * Requires: FIREBASE_SERVICE_ACCOUNT env var (path to service account JSON)
 * OR run inside the admin panel via the seed button on the testimonials admin page.
 */

import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// ─────────────────────────────────────────────────────────────────────────────
// Firebase admin init
// ─────────────────────────────────────────────────────────────────────────────
const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
  || resolve(process.cwd(), 'firebase-service-account.json')

let app
try {
  const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'))
  app = initializeApp({ credential: cert(serviceAccount) })
} catch (err) {
  console.error('❌  Could not load Firebase service account.')
  console.error('   Set GOOGLE_APPLICATION_CREDENTIALS or place firebase-service-account.json in project root.')
  console.error('   Error:', err.message)
  process.exit(1)
}

const db = getFirestore(app)

// ─────────────────────────────────────────────────────────────────────────────
// Seed data — the original hardcoded testimonials
// ─────────────────────────────────────────────────────────────────────────────
const now = new Date().toISOString()

const SEED_TESTIMONIALS = [
  {
    name: 'Origene KWIZERA',
    role: 'alumni',
    achievement: 'Pursuing Mechanical Engineering',
    testimonial:
      'NSS provided me with the analytical discipline and laboratory foundation I needed for university. The practical STEM programs and supportive science instructors made all the difference.',
    permissionToPublish: true,
    status: 'approved',
    is_seed: true,
    created_at: now,
    updated_at: now,
    approved_at: now,
    approved_by: 'seed-script',
  },
  {
    name: 'Gilbert TUYAMBAZE',
    role: 'alumni',
    achievement: 'Software Engineer & Web Platform Creator',
    testimonial:
      'The computer science guidance and encouraging academic environment at NSS enabled me to build real-world digital platforms. The school instils confidence and problem-solving from an early stage.',
    permissionToPublish: true,
    status: 'approved',
    is_seed: true,
    created_at: now,
    updated_at: now,
    approved_at: now,
    approved_by: 'seed-script',
  },
  {
    name: 'Grace Mukamana',
    role: 'alumni',
    achievement: 'Top Division 1 National Candidate',
    testimonial:
      'The disciplined routine, library resources, and dedicated mentoring at Nyagatare Secondary School prepared me thoroughly for competitive national examinations.',
    permissionToPublish: true,
    status: 'approved',
    is_seed: true,
    created_at: now,
    updated_at: now,
    approved_at: now,
    approved_by: 'seed-script',
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// Seed with deduplication
// ─────────────────────────────────────────────────────────────────────────────
async function seed() {
  const col = db.collection('testimonials')

  for (const t of SEED_TESTIMONIALS) {
    // Check for existing entry by name + is_seed to avoid duplicates
    const existing = await col
      .where('name', '==', t.name)
      .where('is_seed', '==', true)
      .limit(1)
      .get()

    if (!existing.empty) {
      console.log(`⏭️  Skipping "${t.name}" — already seeded.`)
      continue
    }

    const ref = await col.add(t)
    console.log(`✅  Seeded "${t.name}" → ${ref.id}`)
  }

  console.log('\n🎉  Seed complete. Run the build or refresh the admin panel to verify.')
  process.exit(0)
}

seed().catch((err) => {
  console.error('❌  Seed failed:', err)
  process.exit(1)
})

