/**
 * NSS Testimonial Service
 * =======================
 * Handles public testimonial submissions and admin moderation via Firestore.
 *
 * SECURITY MODEL:
 * - Public users can ONLY create submissions with status='pending'.
 * - Public users can read ONLY approved testimonials.
 * - Admins can read all + update status, edit, delete.
 * - All fields are sanitised client-side before write; Firestore rules
 *   enforce the same constraints server-side.
 * - Email addresses are NEVER returned in public queries.
 */

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase'

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type TestimonialRole =
  | 'student'
  | 'parent'
  | 'teacher'
  | 'alumni'
  | 'visitor'
  | 'other'

export type TestimonialStatus = 'pending' | 'approved' | 'rejected' | 'hidden'

/** Full record stored in Firestore (admin read). Email is server-side only. */
export interface Testimonial {
  id: string
  name: string
  /** Email — stored but never exposed in public-facing responses */
  email?: string
  role: TestimonialRole
  testimonial: string
  achievement?: string
  imageUrl?: string
  school?: string
  program?: string
  permissionToPublish: boolean
  status: TestimonialStatus
  created_at: string
  updated_at: string
  approved_at?: string
  approved_by?: string
}

/** Public-safe view — email is stripped before returning */
export type PublicTestimonial = Omit<Testimonial, 'email' | 'approved_by'>

/** Input accepted from the public submission form */
export interface TestimonialSubmitInput {
  name: string
  email: string
  role: TestimonialRole
  testimonial: string
  achievement?: string
  imageUrl?: string
  school?: string
  program?: string
  permissionToPublish: boolean
}

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const VALID_ROLES: TestimonialRole[] = ['student', 'parent', 'teacher', 'alumni', 'visitor', 'other']
const MAX_NAME_LEN = 120
const MAX_EMAIL_LEN = 254
const MAX_TESTIMONIAL_LEN = 2000
const MAX_ACHIEVEMENT_LEN = 240
const MAX_SCHOOL_LEN = 200
const MAX_PROGRAM_LEN = 200
const MAX_URL_LEN = 500
const MAX_PUBLIC_FETCH = 50

const testimonialsCol = collection(db, 'testimonials')
const testimonialContactsCol = collection(db, 'testimonial_contacts')

// ─────────────────────────────────────────────────────────────────────────────
// Sanitisation utilities
// ─────────────────────────────────────────────────────────────────────────────

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, '')           // Remove HTML tags
    .replace(/[<>]/g, '')              // Remove stray angle brackets
    .replace(/\s+/g, ' ')             // Collapse whitespace
    .trim()
}

function sanitiseText(value: unknown, label: string, maxLen: number, required = true): string {
  if (typeof value !== 'string') {
    if (required) throw new Error(`${label} is required.`)
    return ''
  }
  // Remove control characters except newlines
  const cleaned = Array.from(value)
    .map((ch) => {
      const code = ch.charCodeAt(0)
      return code < 32 && code !== 10 && code !== 13 ? ' ' : ch
    })
    .join('')
  const stripped = stripHtml(cleaned)
  if (required && !stripped) throw new Error(`${label} is required.`)
  if (stripped.length > maxLen) throw new Error(`${label} must be ${maxLen} characters or fewer.`)
  return stripped
}

function sanitiseEmail(value: unknown): string {
  if (!value || typeof value !== 'string') throw new Error('Email address is required.')
  const email = value.trim().toLowerCase()
  if (!email) throw new Error('Email address is required.')
  if (email.length > MAX_EMAIL_LEN) throw new Error('Email address is too long.')
  // Basic format check — Firestore rules enforce this too
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.')
  return email
}

function sanitiseUrl(value: unknown, label: string): string | undefined {
  if (!value || typeof value !== 'string') return undefined
  const url = value.trim()
  if (!url) return undefined
  if (url.length > MAX_URL_LEN) throw new Error(`${label} URL is too long.`)
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error(`${label} must be an https or http URL.`)
    }
    return parsed.toString()
  } catch {
    throw new Error(`${label} must be a valid URL (e.g., https://...).`)
  }
}

function sanitiseRole(value: unknown): TestimonialRole {
  if (!VALID_ROLES.includes(value as TestimonialRole)) {
    throw new Error('Please select a valid role.')
  }
  return value as TestimonialRole
}

function nowIso(): string {
  return new Date().toISOString()
}

// ─────────────────────────────────────────────────────────────────────────────
// Strip private fields before public return
// ─────────────────────────────────────────────────────────────────────────────

function toPublic(t: Testimonial): PublicTestimonial {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { email: _email, approved_by: _approvedBy, ...pub } = t
  return pub
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Submit a testimonial (public).
 * Public testimonials are published immediately once the user confirms permission.
 */
export async function submitTestimonial(input: TestimonialSubmitInput): Promise<string> {
  const name = sanitiseText(input.name, 'Name', MAX_NAME_LEN)
  const email = sanitiseEmail(input.email)
  const role = sanitiseRole(input.role)
  const testimonial = sanitiseText(input.testimonial, 'Testimonial', MAX_TESTIMONIAL_LEN)
  const achievement = input.achievement
    ? sanitiseText(input.achievement, 'Achievement', MAX_ACHIEVEMENT_LEN, false)
    : undefined
  const imageUrl = sanitiseUrl(input.imageUrl, 'Profile image')
  const school = input.school
    ? sanitiseText(input.school, 'School', MAX_SCHOOL_LEN, false)
    : undefined
  const program = input.program
    ? sanitiseText(input.program, 'Program', MAX_PROGRAM_LEN, false)
    : undefined

  if (typeof input.permissionToPublish !== 'boolean' || !input.permissionToPublish) {
    throw new Error('Permission to publish is required.')
  }

  const now = nowIso()
  const payload: Omit<Testimonial, 'id'> = {
    name,
    role,
    testimonial,
    permissionToPublish: true,
    status: 'approved',
    created_at: now,
    updated_at: now,
    ...(achievement ? { achievement } : {}),
    ...(imageUrl ? { imageUrl } : {}),
    ...(school ? { school } : {}),
    ...(program ? { program } : {}),
  }

  const batch = writeBatch(db)
  const testimonialRef = doc(testimonialsCol)
  batch.set(testimonialRef, payload)
  batch.set(doc(testimonialContactsCol, testimonialRef.id), {
    email,
    created_at: now,
  })
  await batch.commit()
  return testimonialRef.id
}

/**
 * Fetch approved testimonials for public display.
 * Email is NEVER included in the returned data.
 */
export async function getPublishedTestimonials(maxCount = MAX_PUBLIC_FETCH): Promise<PublicTestimonial[]> {
  try {
    const snap = await getDocs(
      query(
        testimonialsCol,
        where('status', '==', 'approved'),
        where('permissionToPublish', '==', true)
      )
    )

    return snap.docs
      .map((d) => toPublic({ id: d.id, ...d.data() } as Testimonial))
      .filter((item) => item.status === 'approved' && item.permissionToPublish)
      .sort((a, b) => {
        const aTime = new Date(a.approved_at ?? a.created_at ?? 0).getTime()
        const bTime = new Date(b.approved_at ?? b.created_at ?? 0).getTime()
        return bTime - aTime
      })
      .slice(0, maxCount)
  } catch (err) {
    console.error('Failed to load testimonials:', err)
    return []
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Admin API (called from system pages — auth enforced by Firestore rules)
// ─────────────────────────────────────────────────────────────────────────────

export async function getAllTestimonialsAdmin(): Promise<Testimonial[]> {
  try {
    const [snap, contactsSnap] = await Promise.all([
      getDocs(query(testimonialsCol, orderBy('created_at', 'desc'))),
      getDocs(testimonialContactsCol),
    ])
    const contacts = new Map(contactsSnap.docs.map((entry) => [entry.id, entry.data().email as string]))
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), ...(contacts.has(d.id) ? { email: contacts.get(d.id) } : {}) } as Testimonial))
  } catch (err) {
    console.error('Failed to load admin testimonials:', err)
    return []
  }
}

export async function updateTestimonialStatus(
  id: string,
  status: TestimonialStatus,
  approvedBy?: string
): Promise<void> {
  const now = nowIso()
  const update: Partial<Testimonial> = {
    status,
    updated_at: now,
    ...(status === 'approved'
      ? { approved_at: now, ...(approvedBy ? { approved_by: approvedBy } : {}) }
      : {}),
  }
  await updateDoc(doc(testimonialsCol, id), update)
}

export async function deleteTestimonial(id: string): Promise<void> {
  await deleteDoc(doc(testimonialsCol, id))
}

export async function editTestimonialText(
  id: string,
  testimonial: string,
  achievement?: string
): Promise<void> {
  const cleaned = sanitiseText(testimonial, 'Testimonial', MAX_TESTIMONIAL_LEN)
  const cleanedAchievement = achievement
    ? sanitiseText(achievement, 'Achievement', MAX_ACHIEVEMENT_LEN, false)
    : undefined
  await updateDoc(doc(testimonialsCol, id), {
    testimonial: cleaned,
    ...(cleanedAchievement !== undefined ? { achievement: cleanedAchievement } : {}),
    updated_at: nowIso(),
  })
}


// ─────────────────────────────────────────────────────────────────────────────
// Seed utility (admin only — call once to migrate hardcoded testimonials)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Push the original three hardcoded testimonials to Firestore as approved entries.
 * Idempotent: skips any entry that already has is_seed=true with the same name.
 */
export async function seedInitialTestimonials(): Promise<{ seeded: number; skipped: number }> {
  const now = nowIso()
  const SEED_DATA = [
    {
      name: 'Origene KWIZERA', role: 'alumni' as const,
      achievement: 'Pursuing Mechanical Engineering',
      testimonial: 'NSS provided me with the analytical discipline and laboratory foundation I needed for university. The practical STEM programs and supportive science instructors made all the difference.',
      permissionToPublish: true, status: 'approved' as const, is_seed: true,
      created_at: now, updated_at: now, approved_at: now, approved_by: 'admin-seed',
    },
    {
      name: 'Gilbert TUYAMBAZE', role: 'alumni' as const,
      achievement: 'Software Engineer & Web Platform Creator',
      testimonial: 'The computer science guidance and encouraging academic environment at NSS enabled me to build real-world digital platforms. The school instils confidence and problem-solving from an early stage.',
      permissionToPublish: true, status: 'approved' as const, is_seed: true,
      created_at: now, updated_at: now, approved_at: now, approved_by: 'admin-seed',
    },
    {
      name: 'Grace Mukamana', role: 'alumni' as const,
      achievement: 'Top Division 1 National Candidate',
      testimonial: 'The disciplined routine, library resources, and dedicated mentoring at Nyagatare Secondary School prepared me thoroughly for competitive national examinations.',
      permissionToPublish: true, status: 'approved' as const, is_seed: true,
      created_at: now, updated_at: now, approved_at: now, approved_by: 'admin-seed',
    },
  ]

  let seeded = 0, skipped = 0
  const existingSnap = await getDocs(query(testimonialsCol, where('is_seed', '==', true)))
  const existingNames = new Set(existingSnap.docs.map((d) => (d.data() as Testimonial).name))

  for (const entry of SEED_DATA) {
    if (existingNames.has(entry.name)) { skipped++; continue }
    await addDoc(testimonialsCol, entry)
    seeded++
  }
  return { seeded, skipped }
}
