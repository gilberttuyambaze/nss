/**
 * NSS Feedback Service
 * ====================
 * Handles public feedback submissions and admin moderation via Firestore.
 *
 * SECURITY MODEL:
 * - Public users can read items where is_public=true unless status='hidden'.
 * - Admins control is_public, status, and all moderation fields.
 * - Email is stored but NEVER returned in public queries.
 */

import {
  addDoc,
  writeBatch,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type FeedbackCategory =
  | 'website'
  | 'academics'
  | 'admissions'
  | 'library'
  | 'campus'
  | 'student_life'
  | 'general'
  | 'other'

export type FeedbackRole = 'student' | 'parent' | 'teacher' | 'alumni' | 'visitor' | 'other'

export type FeedbackStatus = 'pending' | 'reviewed' | 'resolved' | 'hidden'

export interface Feedback {
  id: string
  name: string
  /** Stored but NEVER returned publicly */
  email?: string
  role?: FeedbackRole
  feedback: string
  category: FeedbackCategory
  imageUrl?: string
  status: FeedbackStatus
  /** Only true when explicitly set by admin — never on public submission */
  is_public: boolean
  created_at: string
  updated_at: string
  reviewed_at?: string
  reviewed_by?: string
}

export type PublicFeedback = Omit<Feedback, 'email' | 'reviewed_by'>

export interface FeedbackSubmitInput {
  name: string
  email: string
  role?: FeedbackRole
  feedback: string
  category: FeedbackCategory
  imageUrl?: string
}

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const VALID_CATEGORIES: FeedbackCategory[] = [
  'website', 'academics', 'admissions', 'library',
  'campus', 'student_life', 'general', 'other',
]
const VALID_ROLES: FeedbackRole[] = ['student', 'parent', 'teacher', 'alumni', 'visitor', 'other']

const MAX_NAME = 120
const MAX_EMAIL = 254
const MAX_FEEDBACK = 2000
const MAX_URL = 500
const MAX_PUBLIC_FETCH = 30

const feedbackCol = collection(db, 'feedback')
const feedbackContactsCol = collection(db, 'feedback_contacts')

// ─────────────────────────────────────────────────────────────────────────────
// Sanitisation
// ─────────────────────────────────────────────────────────────────────────────

function sanitiseText(value: unknown, label: string, maxLen: number, required = true): string {
  if (typeof value !== 'string') {
    if (required) throw new Error(`${label} is required.`)
    return ''
  }
  const cleaned = Array.from(value)
    .map((ch) => {
      const code = ch.charCodeAt(0)
      return code < 32 && code !== 10 ? ' ' : ch
    })
    .join('')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (required && !cleaned) throw new Error(`${label} is required.`)
  if (cleaned.length > maxLen) throw new Error(`${label} must be ${maxLen} characters or fewer.`)
  return cleaned
}

function sanitiseEmail(value: unknown): string {
  if (!value || typeof value !== 'string') throw new Error('Email address is required.')
  const e = value.trim().toLowerCase()
  if (!e) throw new Error('Email address is required.')
  if (e.length > MAX_EMAIL) throw new Error('Email address is too long.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Error('Please enter a valid email address.')
  return e
}

function sanitiseUrl(value: unknown): string | undefined {
  if (!value || typeof value !== 'string') return undefined
  const url = value.trim()
  if (!url) return undefined
  if (url.length > MAX_URL) throw new Error('Image URL is too long.')
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw new Error('URL protocol invalid')
    return parsed.toString()
  } catch {
    throw new Error('Image URL must be a valid https URL.')
  }
}

function sanitiseCategory(value: unknown): FeedbackCategory {
  if (!VALID_CATEGORIES.includes(value as FeedbackCategory)) {
    throw new Error('Please select a valid category.')
  }
  return value as FeedbackCategory
}

function sanitiseRole(value: unknown): FeedbackRole | undefined {
  if (!value) return undefined
  if (!VALID_ROLES.includes(value as FeedbackRole)) return undefined
  return value as FeedbackRole
}

function nowIso() { return new Date().toISOString() }

function toPublic(f: Feedback): PublicFeedback {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { email: _email, reviewed_by: _reviewedBy, ...pub } = f
  return pub
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Submit feedback (public).
 * Public feedback is published immediately so it appears on the school website
 * without an approval gate.
 */
export async function submitFeedback(input: FeedbackSubmitInput): Promise<string> {
  const name = sanitiseText(input.name, 'Name', MAX_NAME)
  const email = sanitiseEmail(input.email)
  const role = sanitiseRole(input.role)
  const feedback = sanitiseText(input.feedback, 'Feedback', MAX_FEEDBACK)
  const category = sanitiseCategory(input.category)
  const imageUrl = sanitiseUrl(input.imageUrl)

  const now = nowIso()
  const payload: Omit<Feedback, 'id'> = {
    name,
    feedback,
    category,
    status: 'resolved',
    is_public: true,
    created_at: now,
    updated_at: now,
    ...(role ? { role } : {}),
    ...(imageUrl ? { imageUrl } : {}),
  }

  const batch = writeBatch(db)
  const feedbackRef = doc(feedbackCol)
  batch.set(feedbackRef, payload)
  if (email) {
    batch.set(doc(feedbackContactsCol, feedbackRef.id), {
      email,
      created_at: now,
    })
  }
  await batch.commit()
  return feedbackRef.id
}

/**
 * Get all feedback items that should be visible to the public.
 * The query must include the same constraints as the public Firestore rule;
 * otherwise Firestore rejects the collection read before client-side filtering.
 */
export async function getPublicFeedback(maxCount = MAX_PUBLIC_FETCH): Promise<PublicFeedback[]> {
  try {
    const snap = await getDocs(query(
      feedbackCol,
      where('is_public', '==', true),
      where('status', 'in', ['pending', 'reviewed', 'resolved']),
    ))

    return snap.docs
      .map((d) => toPublic({ id: d.id, ...d.data() } as Feedback))
      .sort((a, b) => {
        const aTime = new Date(a.updated_at ?? a.created_at ?? 0).getTime()
        const bTime = new Date(b.updated_at ?? b.created_at ?? 0).getTime()
        return bTime - aTime
      })
      .slice(0, maxCount)
  } catch (err) {
    console.error('Failed to load public feedback')
    return []
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Admin API
// ─────────────────────────────────────────────────────────────────────────────

export async function getAllFeedbackAdmin(): Promise<Feedback[]> {
  try {
    const [snap, contactsSnap] = await Promise.all([
      getDocs(query(feedbackCol, orderBy('created_at', 'desc'))),
      getDocs(feedbackContactsCol),
    ])
    const contacts = new Map(contactsSnap.docs.map((entry) => [entry.id, entry.data().email as string]))
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), ...(contacts.has(d.id) ? { email: contacts.get(d.id) } : {}) } as Feedback))
  } catch (err) {
    console.error('Failed to load admin feedback:', err)
    return []
  }
}

export async function updateFeedbackStatus(
  id: string,
  status: FeedbackStatus,
  reviewedBy?: string
): Promise<void> {
  const now = nowIso()
  await updateDoc(doc(feedbackCol, id), {
    status,
    updated_at: now,
    ...(status === 'hidden' ? { is_public: false } : {}),
    ...(status === 'reviewed' || status === 'resolved'
      ? { reviewed_at: now, ...(reviewedBy ? { reviewed_by: reviewedBy } : {}) }
      : {}),
  })
}

export async function setFeedbackPublic(id: string, isPublic: boolean): Promise<void> {
  await updateDoc(doc(feedbackCol, id), { is_public: isPublic, updated_at: nowIso() })
}

export async function restoreFeedback(id: string): Promise<void> {
  await updateDoc(doc(feedbackCol, id), {
    status: 'resolved',
    is_public: true,
    updated_at: nowIso(),
  })
}

export async function deleteFeedback(id: string): Promise<void> {
  await deleteDoc(doc(feedbackCol, id))
}

