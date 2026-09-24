/**
 * Community Email Client — src/lib/communityEmail.ts
 * ====================================================
 * Thin wrapper around the /api/community-email serverless endpoint.
 * All calls are fire-and-forget safe: a rejected email NEVER breaks
 * the form submission that triggered it.
 *
 * IMPORTANT: The Brevo API key is NEVER exposed here — it lives only
 * on the server side in the Vercel environment.
 */

const API_ENDPOINT = '/api/community-email'

interface CommunityEmailBase {
  email: string
  name?: string
}

interface PasswordResetEmailPayload extends CommunityEmailBase {
  type: 'password_reset'
  resetLink: string
}

interface FeedbackThanksPayload extends CommunityEmailBase {
  type: 'feedback_thanks'
  category?: string
}

interface TestimonialThanksPayload extends CommunityEmailBase {
  type: 'testimonial_thanks'
  role?: string
}

interface NewsletterWelcomePayload extends CommunityEmailBase {
  type: 'newsletter_welcome'
}

interface CommentThanksPayload extends CommunityEmailBase {
  type: 'comment_thanks'
  contentType: 'feedback' | 'testimonial'
}

type CommunityEmailPayload =
  | PasswordResetEmailPayload
  | FeedbackThanksPayload
  | TestimonialThanksPayload
  | NewsletterWelcomePayload
  | CommentThanksPayload

async function postCommunityEmail(payload: CommunityEmailPayload): Promise<void> {
  const res = await fetch(API_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(err?.error || `Community email API returned ${res.status}`)
  }
}

/**
 * Send a branded NSS password-reset email via Brevo ONLY (no Firebase email).
 * The server generates the real Firebase reset link using returnOobLink=true,
 * then sends only the Brevo email — so users receive exactly ONE email.
 * Throws on failure so the caller can show a proper error state.
 */
export async function sendPasswordResetEmail(
  email: string,
  name: string,
): Promise<void> {
  const res = await fetch('/api/password-reset', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(err?.error || `Password reset API returned ${res.status}`)
  }
}

/**
 * Send a warm thank-you email after someone submits feedback.
 * Silently swallowed if the email is absent or the API fails —
 * the feedback submission has already been saved to Firestore.
 */
export async function sendFeedbackThanksEmail(
  email: string | undefined,
  name: string | undefined,
  category?: string
): Promise<void> {
  if (!email?.trim()) return // email is optional on feedback form
  try {
    await postCommunityEmail({
      type: 'feedback_thanks',
      email: email.trim(),
      name: name?.trim() || 'Friend',
      category,
    })
  } catch {
    // Swallow — feedback is already saved, thank-you email is best-effort
  }
}

/**
 * Send a warm thank-you email after someone shares a testimonial.
 * Silently swallowed if the email is absent or the API fails.
 */
export async function sendTestimonialThanksEmail(
  email: string | undefined,
  name: string | undefined,
  role?: string
): Promise<void> {
  if (!email?.trim()) return // email is optional on testimonial form
  try {
    await postCommunityEmail({
      type: 'testimonial_thanks',
      email: email.trim(),
      name: name?.trim() || 'Friend',
      role,
    })
  } catch {
    // Swallow — testimonial is already saved, thank-you email is best-effort
  }
}

/** Send a branded NSS welcome email after newsletter signup. */
export async function sendNewsletterWelcomeEmail(email: string): Promise<void> {
  if (!email.trim()) return
  try {
    await postCommunityEmail({
      type: 'newsletter_welcome',
      email: email.trim(),
      name: 'NSS Community Member',
    })
  } catch {
    // The subscription is already saved; delivery is best effort.
  }
}

export async function sendCommentThanksEmail(
  email: string,
  name: string,
  contentType: 'feedback' | 'testimonial',
): Promise<void> {
  try {
    await postCommunityEmail({ type: 'comment_thanks', email, name, contentType })
  } catch {
    // The comment is already published; delivery is best effort.
  }
}

