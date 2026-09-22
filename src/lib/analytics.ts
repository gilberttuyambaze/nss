/**
 * First-party, consent-gated NSS analytics.
 * This deliberately excludes names, emails, IP addresses, form content, GPS,
 * recordings, and keystrokes. It records anonymous aggregate web activity only.
 */
import { addDoc, collection } from 'firebase/firestore'
import { db } from '@/firebase'
import { ANALYTICS_EVENT_NAMES, type AnalyticsDevice, type AnalyticsEventName } from '@/types/analytics'

type EventProps = Record<string, string | number | boolean | undefined>
type Consent = 'granted' | 'denied' | null

const CONSENT_KEY = 'nss-analytics-consent'
const VISITOR_KEY = 'nss-analytics-visitor'
const SESSION_KEY = 'nss-analytics-session'
const events = collection(db, 'analytics_events')
const sent = new Set<string>()
const knownEvents = new Set<string>(ANALYTICS_EVENT_NAMES)
let countryRequest: Promise<string | undefined> | undefined
let activePath = ''
let activeSince = Date.now()
let initialized = false

const randomId = () => globalThis.crypto?.randomUUID?.().replaceAll('-', '') ?? `${Date.now()}${Math.random().toString(36).slice(2)}`
const cleanPath = (value: string) => {
  const path = String(value || '/').split(/[?#]/)[0].trim().slice(0, 160)
  return path.startsWith('/') ? path : `/${path}`
}

function consent(): Consent {
  if (typeof window === 'undefined') return null
  const value = window.localStorage.getItem(CONSENT_KEY)
  return value === 'granted' || value === 'denied' ? value : null
}

export const getAnalyticsConsent = () => consent()

export function setAnalyticsConsent(value: Exclude<Consent, null>) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(CONSENT_KEY, value)
  if (value === 'granted') {
    sent.clear()
    trackPageView(`${window.location.pathname}${window.location.search}`)
  }
}

function withoutUndefined<T extends Record<string, unknown>>(value: T) {
  return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined)) as Partial<T>
}

function storedId(key: string, persistent = false) {
  const storage = persistent ? window.localStorage : window.sessionStorage
  const current = storage.getItem(key)
  if (current) return current
  const next = randomId()
  storage.setItem(key, next)
  return next
}

function getDevice(): AnalyticsDevice {
  const ua = navigator.userAgent.toLowerCase()
  if (/ipad|tablet/.test(ua)) return 'tablet'
  if (/mobi|android/.test(ua)) return 'mobile'
  if (/windows|macintosh|linux/.test(ua)) return 'desktop'
  return 'other'
}

function getBrowser() {
  const ua = navigator.userAgent
  if (/Edg\//.test(ua)) return 'Edge'
  if (/Firefox\//.test(ua)) return 'Firefox'
  if (/Chrome\//.test(ua)) return 'Chrome'
  if (/Safari\//.test(ua)) return 'Safari'
  return 'Other'
}

function getReferrerSource() {
  if (!document.referrer) return 'Direct'
  try {
    const host = new URL(document.referrer).hostname.toLowerCase()
    if (/(google\.|bing\.|duckduckgo\.)/.test(host)) return 'Search'
    if (/facebook\.com|fb\.com/.test(host)) return 'Facebook'
    if (/instagram\.com/.test(host)) return 'Instagram'
    if (/youtube\.com|youtu\.be/.test(host)) return 'YouTube'
    return 'Referral'
  } catch { return 'Direct' }
}

function suppliedCountry() {
  if (countryRequest) return countryRequest
  countryRequest = fetch('/api/analytics-geo', { credentials: 'same-origin' })
    .then(async (res) => res.ok ? res.json() : undefined)
    .then((body) => typeof body?.country === 'string' && /^[A-Z]{2}$/.test(body.country) ? body.country : undefined)
    .catch(() => undefined)
  return countryRequest
}

function safeText(value: unknown, max = 80) {
  return typeof value === 'string' ? value.replace(/[?#]/g, '').trim().slice(0, max) || undefined : undefined
}

function fields(props: EventProps) {
  const resultCount = typeof props.result_count === 'number' && Number.isFinite(props.result_count)
    ? Math.max(0, Math.min(Math.round(props.result_count), 10000)) : undefined
  const engagement = typeof props.engagement_seconds === 'number' && Number.isFinite(props.engagement_seconds)
    ? Math.max(0, Math.min(Math.round(props.engagement_seconds), 7200)) : undefined
  return {
    section_id: safeText(props.section),
    button_id: safeText(props.label),
    category: safeText(props.category) ?? safeText(props.context),
    content_type: safeText(props.resource_type) ?? safeText(props.subject),
    result_count: resultCount,
    engagement_seconds: engagement,
  }
}

async function writeEvent(name: AnalyticsEventName, props: EventProps = {}) {
  if (typeof window === 'undefined' || consent() !== 'granted') return
  const pagePath = cleanPath(typeof props.page === 'string' ? props.page : window.location.pathname)
  const eventFields = fields(props)
  const dedupeKey = `${name}:${pagePath}:${eventFields.section_id ?? eventFields.button_id ?? ''}`
  if (name !== 'page_engagement' && sent.has(dedupeKey)) return
  sent.add(dedupeKey)
  const now = new Date()
  const visitorId = storedId(VISITOR_KEY, true)
  const returning = window.localStorage.getItem(`${VISITOR_KEY}:seen`) === 'true'
  window.localStorage.setItem(`${VISITOR_KEY}:seen`, 'true')

  try {
    const country = await suppliedCountry()
    await addDoc(events, withoutUndefined({
      event_name: name,
      page_path: pagePath,
      event_date: now.toISOString().slice(0, 10),
      event_hour: now.getHours(),
      occurred_at: now.toISOString(),
      session_id: storedId(SESSION_KEY),
      visitor_id: visitorId,
      visitor_type: returning ? 'returning' : 'new',
      referrer_source: getReferrerSource(),
      device: getDevice(),
      browser: getBrowser(),
      ...eventFields,
      ...(country ? { country } : {}),
    }))
  } catch {
    // A failed measurement must never affect the website.
  }
}

function send(name: AnalyticsEventName, props?: EventProps) {
  if (!knownEvents.has(name)) return
  try {
    const zaraz = window as unknown as { zaraz?: { track: (event: string, options?: unknown) => void } }
    if (import.meta.env.VITE_ANALYTICS_PROVIDER === 'cloudflare') zaraz.zaraz?.track(name, props)
  } catch { /* Cloudflare is optional */ }
  void writeEvent(name, props)
}

export function initAnalytics() {
  if (typeof window === 'undefined' || initialized) return
  initialized = true
  const flush = () => {
    if (!activePath) return
    const seconds = Math.round((Date.now() - activeSince) / 1000)
    if (seconds >= 5) send('page_engagement', { page: activePath, engagement_seconds: seconds })
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
    else activeSince = Date.now()
  })
  window.addEventListener('pagehide', flush)
  document.addEventListener('click', (event) => {
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-analytics-id]')
    if (target) send('button_click', { label: target.dataset.analyticsId, context: target.dataset.analyticsContext })
  }, { capture: true })
}

export function trackPageView(path: string, title?: string) {
  activePath = cleanPath(path)
  activeSince = Date.now()
  send('page_view', { page: activePath, context: title })
}
export function trackEvent(name: AnalyticsEventName, props?: EventProps) { send(name, props) }
export function trackButtonClick(label: string, context?: string) { send('button_click', { label, context }) }
export function trackSectionView(section: string) { send('section_view', { section }) }
export function trackLibrarySearch(subject?: string, resultCount?: number) { send('library_search', { subject, result_count: resultCount }) }
export function trackBookOpen(resourceType?: string, subject?: string) { send('book_opened', { resource_type: resourceType, subject }) }
export function trackApplicationClick(step?: string) { send('application_started', { label: step }) }
export function trackHeroCtaClick(label: string) { send('button_click', { label, context: 'hero' }) }
export function trackTestimonialSubmit() { send('testimonial_submitted') }
export function trackFeedbackSubmit(category?: string) { send('feedback_submitted', { category }) }
export function trackContactClick(method: 'phone' | 'email' | 'map') { send('contact_clicked', { label: method, context: 'contact' }) }
