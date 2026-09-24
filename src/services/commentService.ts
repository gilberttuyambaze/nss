/**
 * NSS Comment Service
 * ===================
 * Unified public comment system for both testimonials and feedback.
 *
 * SECURITY MODEL:
 * - Public users create comments that are published immediately.
 * - Approved comments are readable publicly (without email).
 * - Admin can hide or delete comments.
 * - Email is stored but NEVER returned in public responses.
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

export type CommentContentType = 'testimonial' | 'feedback'
export type CommentStatus = 'pending' | 'approved' | 'hidden'

export interface Comment {
  id: string
  content_type: CommentContentType
  content_id: string
  name: string
  /** Stored but never returned publicly */
  email?: string
  comment: string
  status: CommentStatus
  created_at: string
  updated_at: string
}

export type PublicComment = Omit<Comment, 'email'>

export interface CommentSubmitInput {
  content_type: CommentContentType
  content_id: string
  name: string
  email: string
  comment: string
}

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const MAX_NAME = 120
const MAX_COMMENT = 1000
const MAX_EMAIL = 254
const MAX_COMMENTS_PER_ITEM = 50

const commentsCol = collection(db, 'comments')
const commentContactsCol = collection(db, 'comment_contacts')

// ─────────────────────────────────────────────────────────────────────────────
// Sanitisation
// ─────────────────────────────────────────────────────────────────────────────

function sanitiseText(value: unknown, label: string, maxLen: number): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${label} is required.`)
  const cleaned = Array.from(value)
    .map((ch) => {
      const code = ch.charCodeAt(0)
      return code < 32 && code !== 10 ? ' ' : ch
    })
    .join('')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned) throw new Error(`${label} is required.`)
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

function toPublicComment(c: Comment): PublicComment {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { email: _email, ...pub } = c
  return pub
}

function nowIso() { return new Date().toISOString() }

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

/** Submit a comment (public). Comments are published immediately. */
export async function submitComment(input: CommentSubmitInput): Promise<string> {
  if (!['testimonial', 'feedback'].includes(input.content_type)) {
    throw new Error('Invalid content type.')
  }
  if (!input.content_id || typeof input.content_id !== 'string') {
    throw new Error('Content ID is required.')
  }
  const name = sanitiseText(input.name, 'Name', MAX_NAME)
  const email = sanitiseEmail(input.email)
  const comment = sanitiseText(input.comment, 'Comment', MAX_COMMENT)

  const now = nowIso()
  const payload: Omit<Comment, 'id'> = {
    content_type: input.content_type,
    content_id: input.content_id.trim(),
    name,
    comment,
    status: 'approved',
    created_at: now,
    updated_at: now,
  }

  const batch = writeBatch(db)
  const commentRef = doc(commentsCol)
  batch.set(commentRef, payload)
  batch.set(doc(commentContactsCol, commentRef.id), { email, created_at: now })
  await batch.commit()
  return commentRef.id
}

/** Get approved comments for a public content item. Email is stripped. */
export async function getApprovedComments(
  contentType: CommentContentType,
  contentId: string
): Promise<PublicComment[]> {
  try {
    const snap = await getDocs(query(commentsCol, where('status', '==', 'approved')))

    return snap.docs
      .map((d) => toPublicComment({ id: d.id, ...d.data() } as Comment))
      .filter((item) => item.content_type === contentType && item.content_id === contentId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .slice(0, MAX_COMMENTS_PER_ITEM)
  } catch (err) {
    console.error('Failed to load comments:', err)
    return []
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Admin API
// ─────────────────────────────────────────────────────────────────────────────

export async function getAllCommentsAdmin(
  contentType?: CommentContentType
): Promise<Comment[]> {
  try {
    const constraints = contentType
      ? [where('content_type', '==', contentType), orderBy('created_at', 'desc')]
      : [orderBy('created_at', 'desc')]
    const [snap, contactsSnap] = await Promise.all([
      getDocs(query(commentsCol, ...constraints)),
      getDocs(commentContactsCol),
    ])
    const contacts = new Map(contactsSnap.docs.map((entry) => [entry.id, entry.data().email as string]))
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), ...(contacts.has(d.id) ? { email: contacts.get(d.id) } : {}) } as Comment))
  } catch (err) {
    console.error('Failed to load admin comments:', err)
    return []
  }
}

export async function updateCommentStatus(id: string, status: CommentStatus): Promise<void> {
  await updateDoc(doc(commentsCol, id), { status, updated_at: nowIso() })
}

export async function deleteComment(id: string): Promise<void> {
  await deleteDoc(doc(commentsCol, id))
}

