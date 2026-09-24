import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, orderBy, query, setDoc, updateDoc, where, writeBatch } from 'firebase/firestore'
import { db } from '../firebase'
import {
  ActivityLog,
  Application,
  BoardMember,
  ChatMessage,
  ChatThread,
  ClassTeacherAssignment,
  ContentMediaItem,
  ContentPost,
  DisciplineCase,
  Donation,
  Event,
  LearningResource,
  MarkComment,
  NewsletterSubscriber,
  PublicAiAssistantSettings,
  PublicAiConversationSummary,
  SchoolSubject,
  SchoolDayStructure,
  Student,
  StudentMark,
  TeacherTimetableSetting,
  TimetableDraft,
  TimetableEntry,
  TimetableSubjectRequirement,
  LibraryBookItem,
  LibraryReaderProfile,
  LibraryVerificationOtp,
} from '../types/database'
import {
  CampusCategory,
  CampusFacility,
  CampusLocale,
  CampusRecord,
  CampusTranslations,
  ResolvedCampusFacility,
  ResolvedCampusRecord,
  StoredCampusFacility,
  StoredCampusRecord,
} from '../types/campus'
import { parseStoredPolygon, serializePolygon, validatePolygon, withTranslationFallback } from '../lib/campusGeometry'
import { ClassPost, Classroom, ClassStudent, Invite, ParentRelationshipType, Role, SystemUser } from '../loginpage/types'
import { rolePermissions } from '../loginpage/lib/rbac'

type FirestoreEntity = {
  id: string
  created_at?: string
  updated_at?: string
}

const nowIso = () => new Date().toISOString()

const createInviteToken = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

const withId = <T extends Record<string, unknown>>(id: string, data: T | undefined): T & { id: string } => ({
  id,
  ...(data ?? {}),
}) as T & { id: string }

export const removeUndefined = <T>(value: T): T => {
  if (value === null || value === undefined) {
    return value
  }
  if (Array.isArray(value)) {
    return value.map((item) => removeUndefined(item)) as unknown as T
  }
  if (typeof value === 'object' && !(value instanceof Date)) {
    const cleaned: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        cleaned[k] = removeUndefined(v)
      }
    }
    return cleaned as T
  }
  return value
}

const sortByString = <T>(items: T[], accessor: (item: T) => string) =>
  [...items].sort((left, right) => accessor(left).localeCompare(accessor(right)))

const parentRelationshipTypes: ParentRelationshipType[] = ['mother', 'father', 'relative']
const MAX_PARENT_LINKS_PER_STUDENT = 3
const MAX_STUDENTS_PER_PARENT = 6

const generateApplicationId = () => {
  const stamp = Date.now().toString().slice(-6)
  const year = new Date().getFullYear()
  return `APP-${year}-${stamp}`
}

const applicationsCollection = collection(db, 'applications')
const eventsCollection = collection(db, 'events')
const donationsCollection = collection(db, 'donations')
const boardMembersCollection = collection(db, 'board_members')
const studentsCollection = collection(db, 'students')
const accessProfilesCollection = collection(db, 'access_profiles')
const invitesCollection = collection(db, 'invites')
const contentPostsCollection = collection(db, 'content_posts')
const subjectsCollection = collection(db, 'subjects')
const classTeacherAssignmentsCollection = collection(db, 'class_teacher_assignments')
const learningResourcesCollection = collection(db, 'learning_resources')
const studentMarksCollection = collection(db, 'student_marks')
const markCommentsCollection = collection(db, 'mark_comments')
const chatThreadsCollection = collection(db, 'chat_threads')
const chatMessagesCollection = collection(db, 'chat_messages')
const disciplineCasesCollection = collection(db, 'discipline_cases')
const activityLogsCollection = collection(db, 'activity_logs')
const classesCollection = collection(db, 'classes')
const classStudentsCollection = collection(db, 'class_students')
const classPostsCollection = collection(db, 'class_posts')
const systemSettingsCollection = collection(db, 'system_settings')
const newsletterSubscribersCollection = collection(db, 'newsletter_subscribers')
const publicAiConversationsCollection = collection(db, 'public_ai_conversations')
const schoolDayStructuresCollection = collection(db, 'school_day_structures')
const timetableSubjectRequirementsCollection = collection(db, 'timetable_subject_requirements')
const teacherTimetableSettingsCollection = collection(db, 'teacher_timetable_settings')
const timetableEntriesCollection = collection(db, 'timetable_entries')
const timetableDraftsCollection = collection(db, 'timetable_drafts')
const rebBooksCollection = collection(db, 'reb_books')
const campusesCollection = collection(db, 'campuses')
const campusFacilitiesCollection = collection(db, 'campus_facilities')
const newsletterSourceLabels = {
  footer: 'Homepage Footer',
  events: 'Events Page',
} as const

const campusReadCache = new Map<string, { value: unknown; expiresAt: number }>()
const CAMPUS_CACHE_MS = 60_000
const CAMPUS_CATEGORIES: CampusCategory[] = ['classrooms', 'science', 'resource', 'admin', 'sports', 'boarding_dining']
const CAMPUS_LOCALES: CampusLocale[] = ['en', 'fr', 'rw']

const getCachedCampusValue = <T>(key: string) => {
  const entry = campusReadCache.get(key)
  return entry && entry.expiresAt > Date.now() ? entry.value as T : undefined
}

const cacheCampusValue = <T>(key: string, value: T) => {
  campusReadCache.set(key, { value, expiresAt: Date.now() + CAMPUS_CACHE_MS })
  return value
}

const clearCampusCache = () => campusReadCache.clear()

export const normaliseCampusLocale = (locale?: string): CampusLocale =>
  CAMPUS_LOCALES.includes(locale as CampusLocale) ? locale as CampusLocale : 'en'

const stripUnsafeText = (value: unknown, label: string, maxLength: number) => {
  if (typeof value !== 'string') throw new Error(`${label} must be text.`)
  const withoutControlCharacters = Array.from(value)
    .map((character) => {
      const code = character.charCodeAt(0)
      return code < 32 || code === 127 ? ' ' : character
    })
    .join('')
  const cleaned = withoutControlCharacters.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
  if (!cleaned) throw new Error(`${label} is required.`)
  if (cleaned.length > maxLength) throw new Error(`${label} is too long.`)
  return cleaned
}

const safeHref = (value: unknown, label: string, allowInternal = true) => {
  if (typeof value !== 'string') throw new Error(`${label} must be a URL.`)
  const href = value.trim()
  if (allowInternal && /^\/(?!\/)/.test(href)) return href
  try {
    const url = new URL(href)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('Unsupported protocol')
    return url.toString()
  } catch {
    throw new Error(`${label} must use an http(s) URL${allowInternal ? ' or a site-relative path' : ''}.`)
  }
}

const sanitizeTranslations = (value: unknown): CampusTranslations => {
  if (!value || typeof value !== 'object') throw new Error('Translations are required.')
  const result: CampusTranslations = {}
  for (const locale of CAMPUS_LOCALES) {
    const translation = (value as CampusTranslations)[locale]
    if (!translation) continue
    result[locale] = {
      name: stripUnsafeText(translation.name, `${locale.toUpperCase()} facility name`, 120),
      description: stripUnsafeText(translation.description, `${locale.toUpperCase()} facility description`, 1_200),
    }
  }
  if (!result.en) throw new Error('An English facility name and description are required.')
  return result
}

const sanitizeNameTranslations = (value: unknown) => {
  if (!value || typeof value !== 'object') throw new Error('Campus names are required.')
  const result: Partial<Record<CampusLocale, string>> = {}
  for (const locale of CAMPUS_LOCALES) {
    const name = (value as Partial<Record<CampusLocale, string>>)[locale]
    if (name) result[locale] = stripUnsafeText(name, `${locale.toUpperCase()} campus name`, 120)
  }
  if (!result.en) throw new Error('An English campus name is required.')
  return result
}

const sanitizeSlug = (value: unknown) => {
  const slug = stripUnsafeText(value, 'Facility slug', 96).toLowerCase()
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Facility slug may only contain lowercase letters, numbers, and hyphens.')
  return slug
}

type CampusFacilityInput = Partial<Omit<CampusFacility, 'id' | 'updatedAt'>> & {
  cta?: CampusFacility['cta'] | null
}

const sanitizeFacility = (input: CampusFacilityInput, id: string, current?: CampusFacility): CampusFacility => {
  const geometry = input.geometry ?? current?.geometry
  const geometryValidation = validatePolygon(geometry)
  if (!geometryValidation.valid) throw new Error(geometryValidation.error)
  const category = input.category ?? current?.category
  if (!category || !CAMPUS_CATEGORIES.includes(category)) throw new Error('Facility category is invalid.')

  const photos = input.photos ?? current?.photos ?? []
  if (!Array.isArray(photos) || photos.length > 12) throw new Error('A facility may have up to 12 photos.')
  const facts = input.facts ?? current?.facts ?? []
  if (!Array.isArray(facts) || facts.length > 12) throw new Error('A facility may have up to 12 facts.')

  const cta = input.cta === null ? undefined : input.cta ?? current?.cta
  return {
    id,
    slug: sanitizeSlug(input.slug ?? current?.slug),
    sortOrder: Number.isInteger(input.sortOrder) && input.sortOrder >= 0 ? input.sortOrder : current?.sortOrder ?? 0,
    published: typeof input.published === 'boolean' ? input.published : current?.published ?? false,
    needsReview: typeof input.needsReview === 'boolean' ? input.needsReview : current?.needsReview ?? true,
    translations: sanitizeTranslations({ ...current?.translations, ...input.translations }),
    category,
    iconKey: stripUnsafeText(input.iconKey ?? current?.iconKey, 'Icon key', 80),
    geometry: geometry as CampusFacility['geometry'],
    photos: photos.map((photo) => ({
      url: safeHref(photo.url, 'Photo URL'),
      alt: stripUnsafeText(photo.alt, 'Photo alt text', 240),
      ...(photo.caption ? { caption: stripUnsafeText(photo.caption, 'Photo caption', 320) } : {}),
    })),
    facts: facts.map((fact) => ({
      label: stripUnsafeText(fact.label, 'Fact label', 80),
      value: stripUnsafeText(fact.value, 'Fact value', 240),
    })),
    ...(cta ? { cta: { label: sanitizeNameTranslations(cta.label), href: safeHref(cta.href, 'CTA URL') } } : {}),
    updatedAt: nowIso(),
    ...(input.updatedBy ? { updatedBy: stripUnsafeText(input.updatedBy, 'Updated by', 120) } : {}),
  }
}

const resolveCampus = (campus: CampusRecord, locale: CampusLocale): ResolvedCampusRecord => ({
  ...campus,
  name: withTranslationFallback(campus.name, locale) ?? campus.id,
})

const resolveFacility = (facility: CampusFacility, locale: CampusLocale): ResolvedCampusFacility => {
  const translation = withTranslationFallback(facility.translations, locale)
  if (!translation) throw new Error(`Facility ${facility.id} has no usable translation.`)
  const ctaLabel = facility.cta ? withTranslationFallback(facility.cta.label, locale) : undefined
  return {
    ...facility,
    name: translation.name,
    description: translation.description,
    ...(facility.cta && ctaLabel ? { cta: { href: facility.cta.href, label: ctaLabel } } : {}),
  }
}

const toStoredCampus = (campus: CampusRecord): StoredCampusRecord => {
  const { boundary, ...record } = campus
  return { ...record, boundaryJson: serializePolygon(boundary) }
}

const fromStoredCampus = (record: StoredCampusRecord): CampusRecord => {
  const { boundaryJson, ...campus } = record
  return { ...campus, boundary: parseStoredPolygon(boundaryJson) }
}

const toStoredFacility = (facility: CampusFacility): StoredCampusFacility => {
  const { geometry, ...record } = facility
  return { ...record, geometryJson: serializePolygon(geometry) }
}

const fromStoredFacility = (record: StoredCampusFacility): CampusFacility => {
  const { geometryJson, ...facility } = record
  return { ...facility, geometry: parseStoredPolygon(geometryJson) }
}

/** Public, language-resolved campus record. Firestore rules allow only published records. */
export const getCampus = async (locale: CampusLocale = 'en'): Promise<ResolvedCampusRecord | null> => {
  const resolvedLocale = normaliseCampusLocale(locale)
  const cacheKey = `campus:${resolvedLocale}`
  const cached = getCachedCampusValue<ResolvedCampusRecord | null>(cacheKey)
  if (cached !== undefined) return cached

  try {
    const snapshot = await getDoc(doc(campusesCollection, 'nyagatare-secondary-school'))
    if (!snapshot.exists()) return cacheCampusValue(cacheKey, null)
    const campus = fromStoredCampus(withId(snapshot.id, snapshot.data()) as StoredCampusRecord)
    return cacheCampusValue(cacheKey, resolveCampus(campus, resolvedLocale))
  } catch (error) {
    console.error('Error fetching campus record:', error)
    return null
  }
}

/** Public, published-only facilities with EN → requested-language fallback. */
export const getCampusFacilities = async (locale: CampusLocale = 'en'): Promise<ResolvedCampusFacility[]> => {
  const resolvedLocale = normaliseCampusLocale(locale)
  const cacheKey = `campus-facilities:${resolvedLocale}`
  const cached = getCachedCampusValue<ResolvedCampusFacility[]>(cacheKey)
  if (cached) return cached

  try {
    const snapshot = await getDocs(query(campusFacilitiesCollection, where('published', '==', true), orderBy('sortOrder', 'asc')))
    const facilities = snapshot.docs
      .map((entry) => resolveFacility(fromStoredFacility(withId(entry.id, entry.data()) as StoredCampusFacility), resolvedLocale))
    return cacheCampusValue(cacheKey, facilities)
  } catch (error) {
    console.error('Error fetching published campus facilities:', error)
    return []
  }
}

/** Admin editor read. Firestore rules enforce the current user's role. */
export const getAllCampusFacilities = async (): Promise<CampusFacility[]> => {
  const snapshot = await getDocs(query(campusFacilitiesCollection, orderBy('sortOrder', 'asc')))
  return snapshot.docs.map((entry) => fromStoredFacility(withId(entry.id, entry.data()) as StoredCampusFacility))
}

export const createCampusFacility = async (input: CampusFacilityInput): Promise<CampusFacility> => {
  const reference = doc(campusFacilitiesCollection)
  const facility = sanitizeFacility(input, reference.id)
  const matchingSlug = await getDocs(query(campusFacilitiesCollection, where('slug', '==', facility.slug)))
  if (!matchingSlug.empty) throw new Error('A campus facility already uses this slug.')
  await setDoc(reference, toStoredFacility(facility))
  clearCampusCache()
  return facility
}

export const updateCampusFacility = async (id: string, input: CampusFacilityInput): Promise<CampusFacility> => {
  const reference = doc(campusFacilitiesCollection, id)
  const snapshot = await getDoc(reference)
  if (!snapshot.exists()) throw new Error('Campus facility was not found.')
  const current = fromStoredFacility(withId(snapshot.id, snapshot.data()) as StoredCampusFacility)
  const facility = sanitizeFacility(input, id, current)
  if (facility.slug !== current.slug) {
    const matchingSlug = await getDocs(query(campusFacilitiesCollection, where('slug', '==', facility.slug)))
    if (matchingSlug.docs.some((entry) => entry.id !== id)) throw new Error('A campus facility already uses this slug.')
  }
  await setDoc(reference, toStoredFacility(facility), { merge: false })
  clearCampusCache()
  return facility
}

export const deleteCampusFacility = async (id: string) => {
  await deleteDoc(doc(campusFacilitiesCollection, id))
  clearCampusCache()
}

export const reorderCampusFacilities = async (facilityIds: string[], updatedBy?: string) => {
  if (!Array.isArray(facilityIds) || facilityIds.length === 0 || new Set(facilityIds).size !== facilityIds.length) {
    throw new Error('Facility reorder requires a unique non-empty facility ID list.')
  }

  const batch = writeBatch(db)
  const updatedAt = nowIso()
  facilityIds.forEach((id, index) => {
    if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error('A facility ID is invalid.')
    batch.update(doc(campusFacilitiesCollection, id), removeUndefined({
      sortOrder: index + 1,
      updatedAt,
      ...(updatedBy ? { updatedBy: stripUnsafeText(updatedBy, 'Updated by', 120) } : {}),
    }))
  })
  await batch.commit()
  clearCampusCache()
}

export const updateCampus = async (input: Partial<CampusRecord>): Promise<CampusRecord> => {
  const reference = doc(campusesCollection, 'nyagatare-secondary-school')
  const currentSnapshot = await getDoc(reference)
  if (!currentSnapshot.exists()) throw new Error('Campus record was not found. Run the campus seed first.')
  const current = fromStoredCampus(withId(currentSnapshot.id, currentSnapshot.data()) as StoredCampusRecord)
  const boundary = input.boundary ?? current.boundary
  const geometryValidation = validatePolygon(boundary)
  if (!geometryValidation.valid) throw new Error(geometryValidation.error)
  const latitude = input.pin?.latitude ?? current.pin.latitude
  const longitude = input.pin?.longitude ?? current.pin.longitude
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error('Campus pin latitude or longitude is invalid.')
  }
  const campus: CampusRecord = {
    ...current,
    ...input,
    name: sanitizeNameTranslations({ ...current.name, ...input.name }),
    boundary,
    pin: {
      ...current.pin,
      ...input.pin,
      latitude,
      longitude,
      plusCode: stripUnsafeText(input.pin?.plusCode ?? current.pin.plusCode, 'Plus Code', 80),
      googleMapsUrl: safeHref(input.pin?.googleMapsUrl ?? current.pin.googleMapsUrl, 'Google Maps URL', false),
    },
    published: typeof input.published === 'boolean' ? input.published : current.published,
    updatedAt: nowIso(),
    ...(input.updatedBy ? { updatedBy: stripUnsafeText(input.updatedBy, 'Updated by', 120) } : {}),
  }
  await setDoc(reference, toStoredCampus(campus), { merge: false })
  clearCampusCache()
  return campus
}

const mockBoardMembers: BoardMember[] = [
  {
    id: '1',
    full_name: 'Dr. Jean Baptiste Nzeyimana',
    position: 'Head of Science Department',
    category: 'teacher',
    bio: 'Dr. Nzeyimana has been teaching physics and mathematics for over 15 years. He holds a PhD in Physics from the University of Rwanda and is passionate about STEM education.',
    email: 'j.nzeyimana@nyagataress.edu.rw',
    phone: '+250 788 100 001',
    qualifications: 'PhD in Physics, MSc in Mathematics Education',
    experience_years: 15,
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    full_name: 'Mrs. Grace Mukamana',
    position: 'English Language Coordinator',
    category: 'teacher',
    bio: 'Mrs. Mukamana specializes in English literature and language instruction. She has developed innovative teaching methods that have significantly improved student performance.',
    email: 'g.mukamana@nyagataress.edu.rw',
    phone: '+250 788 100 002',
    qualifications: 'MA in English Literature, TESOL Certification',
    experience_years: 12,
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '3',
    full_name: 'Mr. Paul Uwimana',
    position: 'School Principal',
    category: 'leader',
    bio: 'Mr. Uwimana has been leading Nyagatare Secondary School for the past 8 years. Under his leadership, the school has achieved remarkable academic excellence and infrastructure development.',
    email: 'p.uwimana@nyagataress.edu.rw',
    phone: '+250 788 100 003',
    qualifications: 'MEd in Educational Leadership, BA in Education',
    experience_years: 20,
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: '4',
    full_name: 'Mr. Charles Habimana',
    position: 'Parent Board Chairman',
    category: 'parent',
    bio: 'Mr. Habimana represents the parent community and works closely with the school administration to ensure student welfare and academic success.',
    email: 'c.habimana@email.com',
    phone: '+250 788 100 005',
    qualifications: 'MBA in Business Administration',
    experience_years: 5,
    is_active: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
]

const mockDashboardStats = {
  totalApplications: 148,
  pendingApplications: 23,
  totalStudents: 456,
  upcomingEvents: 8,
  totalDonations: 12450,
  totalBoardMembers: 12,
  applicationsByStatus: {
    pending: 23,
    review: 15,
    admitted: 89,
    rejected: 12,
    waitlist: 9,
  },
}

const mockContentPosts: ContentPost[] = [
  {
    id: 'content-1',
    title: 'STEM Fair 2026 Launch',
    slug: 'stem-fair-2026-launch',
    type: 'news',
    status: 'published',
    excerpt: 'Our student innovators are preparing a flagship STEM showcase for the new academic year.',
    body: 'Nyagatare Secondary School is opening the STEM Fair 2026 season with new robotics, engineering, and software design tracks led by our best tech students.',
    author_name: 'NSS Communications',
    published_at: '2026-03-18T09:00:00.000Z',
    created_at: '2026-03-18T09:00:00.000Z',
    updated_at: '2026-03-18T09:00:00.000Z',
  },
  {
    id: 'content-2',
    title: 'Parent Leadership Forum',
    slug: 'parent-leadership-forum',
    type: 'announcement',
    status: 'review',
    excerpt: 'Leadership and parent representatives are aligning on term priorities and student wellbeing.',
    body: 'The upcoming parent leadership forum will bring together school leaders, class representatives, and digital communication coordinators.',
    author_name: 'Governance Office',
    created_at: '2026-03-17T12:30:00.000Z',
    updated_at: '2026-03-19T08:15:00.000Z',
  },
  {
    id: 'content-3',
    title: 'How NSS Builds Future Tech Leaders',
    slug: 'how-nss-builds-future-tech-leaders',
    type: 'blog',
    status: 'draft',
    excerpt: 'A closer look at the school culture, digital systems, and mentoring behind our strongest technology students.',
    body: 'Nyagatare Secondary School continues to invest in practical problem solving, peer mentorship, and digital fluency so students graduate ready to lead in technology-rich environments.',
    author_name: 'Digital Learning Desk',
    created_at: '2026-03-16T14:45:00.000Z',
    updated_at: '2026-03-20T10:20:00.000Z',
  },
]

// Applications
export const getApplications = async () => {
  try {
    const snapshot = await getDocs(query(applicationsCollection, orderBy('created_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as Application[]
  } catch (error) {
    console.error('Error fetching applications:', error)
    return []
  }
}

export const getApplicationById = async (id: string) => {
  try {
    const snapshot = await getDoc(doc(applicationsCollection, id))
    if (!snapshot.exists()) return null
    return withId(snapshot.id, snapshot.data()) as Application
  } catch (error) {
    console.error('Error fetching application:', error)
    return null
  }
}

export const getApplicationByApplicationId = async (applicationId: string) => {
  try {
    const snapshot = await getDocs(query(applicationsCollection, where('application_id', '==', applicationId)))
    const first = snapshot.docs[0]
    if (!first) return null
    return withId(first.id, first.data()) as Application
  } catch (error) {
    console.error('Error fetching application:', error)
    return null
  }
}

export const createApplication = async (
  application: Omit<Application, 'id' | 'application_id' | 'created_at' | 'updated_at'>
) => {
  try {
    const created_at = nowIso()
    const document = removeUndefined({
      ...application,
      application_id: generateApplicationId(),
      created_at,
      updated_at: created_at,
    })
    const ref = await addDoc(applicationsCollection, document)
    return withId(ref.id, document) as Application
  } catch (error) {
    console.error('Error creating application:', error)
    throw error
  }
}

export const submitPublicApplication = async ({
  origin,
  application,
}: {
  origin: string
  application: Omit<Application, 'id' | 'application_id' | 'created_at' | 'updated_at'>
}) => {
  const settings = await getApplicationsSettings()
  if (settings.isOpen === false) {
    throw new Error('Applications are currently closed. Please try again later.')
  }

  const created_at = nowIso()
  const application_id = generateApplicationId()
  const normalizedEmail = application.email?.trim().toLowerCase() || ''

  let applicantInviteId: string | undefined
  let applicantSignupUrl: string | undefined

  if (normalizedEmail) {
    const invite = await createApplicantInvite({
      applicationId: application_id,
      email: normalizedEmail,
      origin,
    })

    applicantInviteId = invite.id
    applicantSignupUrl = invite.signupUrl
  }

  const document = removeUndefined({
    ...application,
    email: normalizedEmail || undefined,
    application_id,
    applicant_invite_id: applicantInviteId,
    applicant_signup_url: applicantSignupUrl,
    created_at,
    updated_at: created_at,
  })

  const ref = await addDoc(applicationsCollection, document)
  return withId(ref.id, document) as Application
}

export const updateApplication = async (id: string, updates: Partial<Application>) => {
  try {
    const documentRef = doc(applicationsCollection, id)
    const payload = removeUndefined({
      ...updates,
      updated_at: nowIso(),
    })
    await updateDoc(documentRef, payload)
    const snapshot = await getDoc(documentRef)
    return withId(snapshot.id, snapshot.data()) as Application
  } catch (error) {
    console.error('Error updating application:', error)
    throw error
  }
}

export const deleteApplication = async (id: string) => {
  try {
    await deleteDoc(doc(applicationsCollection, id))
  } catch (error) {
    console.error('Error deleting application:', error)
    throw error
  }
}

// Events
export const getEvents = async () => {
  try {
    const snapshot = await getDocs(query(eventsCollection, orderBy('event_date', 'asc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as Event[]
  } catch (error) {
    console.error('Error fetching events:', error)
    return []
  }
}

export const createEvent = async (event: Omit<Event, 'id' | 'created_at' | 'updated_at'>) => {
  try {
    const created_at = nowIso()
    const document = removeUndefined({
      ...event,
      created_at,
      updated_at: created_at,
    })
    const ref = await addDoc(eventsCollection, document)
    return withId(ref.id, document) as Event
  } catch (error) {
    console.error('Error creating event:', error)
    throw error
  }
}

export const updateEvent = async (id: string, updates: Partial<Event>) => {
  try {
    const documentRef = doc(eventsCollection, id)
    await updateDoc(
      documentRef,
      removeUndefined({
        ...updates,
        updated_at: nowIso(),
      })
    )
    const snapshot = await getDoc(documentRef)
    return withId(snapshot.id, snapshot.data()) as Event
  } catch (error) {
    console.error('Error updating event:', error)
    throw error
  }
}

export const deleteEvent = async (id: string) => {
  try {
    await deleteDoc(doc(eventsCollection, id))
  } catch (error) {
    console.error('Error deleting event:', error)
    throw error
  }
}

// Content posts
export const getContentPosts = async () => {
  try {
    const snapshot = await getDocs(query(contentPostsCollection, orderBy('updated_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as ContentPost[]
  } catch (error) {
    console.error('Error fetching content posts:', error)
    return mockContentPosts
  }
}

export const createContentPost = async (post: Omit<ContentPost, 'id' | 'created_at' | 'updated_at'>) => {
  try {
    const created_at = nowIso()
    const document = removeUndefined({
      ...post,
      created_at,
      updated_at: created_at,
    })
    const ref = await addDoc(contentPostsCollection, document)
    return withId(ref.id, document) as ContentPost
  } catch (error) {
    console.error('Error creating content post:', error)
    throw error
  }
}

export const updateContentPost = async (id: string, updates: Partial<ContentPost>) => {
  try {
    const documentRef = doc(contentPostsCollection, id)
    await updateDoc(
      documentRef,
      removeUndefined({
        ...updates,
        updated_at: nowIso(),
      })
    )
    const snapshot = await getDoc(documentRef)
    return withId(snapshot.id, snapshot.data()) as ContentPost
  } catch (error) {
    console.error('Error updating content post:', error)
    throw error
  }
}

export const deleteContentPost = async (id: string) => {
  try {
    await deleteDoc(doc(contentPostsCollection, id))
  } catch (error) {
    console.error('Error deleting content post:', error)
    throw error
  }
}

// Class and learning system
export const getSubjects = async () => {
  try {
    const snapshot = await getDocs(query(subjectsCollection, orderBy('name', 'asc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as SchoolSubject[]
  } catch (error) {
    console.error('Error fetching subjects:', error)
    return []
  }
}

export const getSchoolDayStructures = async () => {
  try {
    const snapshot = await getDocs(query(schoolDayStructuresCollection, orderBy('updated_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as SchoolDayStructure[]
  } catch (error) {
    console.error('Error fetching school day structures:', error)
    return []
  }
}

export const upsertSchoolDayStructure = async (
  id: string | null,
  structure: Omit<SchoolDayStructure, 'id' | 'created_at' | 'updated_at'>
) => {
  const created_at = nowIso()
  const payload = {
    ...structure,
    updated_at: created_at,
  }

  try {
    if (id) {
      const documentRef = doc(schoolDayStructuresCollection, id)
      const existing = await getDoc(documentRef)
      await setDoc(
        documentRef,
        removeUndefined({
          ...payload,
          created_at: existing.data()?.created_at || created_at,
        }),
        { merge: true }
      )
      const snapshot = await getDoc(documentRef)
      return withId(snapshot.id, snapshot.data()) as SchoolDayStructure
    }

    const ref = await addDoc(schoolDayStructuresCollection, {
      ...payload,
      created_at,
    })
    const snapshot = await getDoc(ref)
    return withId(snapshot.id, snapshot.data()) as SchoolDayStructure
  } catch (error) {
    console.error('Error saving school day structure:', error)
    throw error
  }
}

export const getTimetableSubjectRequirements = async () => {
  try {
    const snapshot = await getDocs(query(timetableSubjectRequirementsCollection, orderBy('updated_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as TimetableSubjectRequirement[]
  } catch (error) {
    console.error('Error fetching timetable subject requirements:', error)
    return []
  }
}

export const createTimetableSubjectRequirement = async (
  requirement: Omit<TimetableSubjectRequirement, 'id' | 'created_at' | 'updated_at'>
) => {
  try {
    const created_at = nowIso()
    const document = removeUndefined({
      ...requirement,
      created_at,
      updated_at: created_at,
    })
    const ref = await addDoc(timetableSubjectRequirementsCollection, document)
    return withId(ref.id, document) as TimetableSubjectRequirement
  } catch (error) {
    console.error('Error creating timetable subject requirement:', error)
    throw error
  }
}

export const updateTimetableSubjectRequirement = async (
  id: string,
  updates: Partial<TimetableSubjectRequirement>
) => {
  try {
    const documentRef = doc(timetableSubjectRequirementsCollection, id)
    await updateDoc(
      documentRef,
      removeUndefined({
        ...updates,
        updated_at: nowIso(),
      })
    )
    const snapshot = await getDoc(documentRef)
    return withId(snapshot.id, snapshot.data()) as TimetableSubjectRequirement
  } catch (error) {
    console.error('Error updating timetable subject requirement:', error)
    throw error
  }
}

export const deleteTimetableSubjectRequirement = async (id: string) => {
  try {
    await deleteDoc(doc(timetableSubjectRequirementsCollection, id))
  } catch (error) {
    console.error('Error deleting timetable subject requirement:', error)
    throw error
  }
}

export const getTeacherTimetableSettings = async () => {
  try {
    const snapshot = await getDocs(query(teacherTimetableSettingsCollection, orderBy('teacher_name', 'asc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as TeacherTimetableSetting[]
  } catch (error) {
    console.error('Error fetching teacher timetable settings:', error)
    return []
  }
}

export const upsertTeacherTimetableSetting = async (
  id: string | null,
  setting: Omit<TeacherTimetableSetting, 'id' | 'created_at' | 'updated_at'>
) => {
  const created_at = nowIso()
  const payload = {
    ...setting,
    updated_at: created_at,
  }

  try {
    if (id) {
      const documentRef = doc(teacherTimetableSettingsCollection, id)
      const existing = await getDoc(documentRef)
      await setDoc(
        documentRef,
        removeUndefined({
          ...payload,
          created_at: existing.data()?.created_at || created_at,
        }),
        { merge: true }
      )
      const snapshot = await getDoc(documentRef)
      return withId(snapshot.id, snapshot.data()) as TeacherTimetableSetting
    }

    const ref = await addDoc(teacherTimetableSettingsCollection, removeUndefined({
      ...payload,
      created_at,
    }))
    const snapshot = await getDoc(ref)
    return withId(snapshot.id, snapshot.data()) as TeacherTimetableSetting
  } catch (error) {
    console.error('Error saving teacher timetable setting:', error)
    throw error
  }
}

export const getTimetableEntries = async () => {
  try {
    const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    const snapshot = await getDocs(timetableEntriesCollection)
    return snapshot.docs
      .map((entry) => withId(entry.id, entry.data()) as TimetableEntry)
      .sort((left, right) => {
        const dayDifference = dayOrder.indexOf(left.day) - dayOrder.indexOf(right.day)
        if (dayDifference !== 0) return dayDifference
        return left.period_number - right.period_number
      })
  } catch (error) {
    console.error('Error fetching timetable entries:', error)
    return []
  }
}

export const replaceTimetableEntries = async (
  filters: { academic_year: string; term: string },
  entries: Array<Omit<TimetableEntry, 'id' | 'created_at' | 'updated_at'>>
) => {
  try {
    const existing = await getDocs(
      query(
        timetableEntriesCollection,
        where('academic_year', '==', filters.academic_year),
        where('term', '==', filters.term)
      )
    )

    await Promise.all(existing.docs.map((entry) => deleteDoc(entry.ref)))

    const created_at = nowIso()
    const saved = await Promise.all(
      entries.map(async (entry) => {
        const document = removeUndefined({
          ...entry,
          created_at,
          updated_at: created_at,
        })
        const ref = await addDoc(timetableEntriesCollection, document)
        return withId(ref.id, document) as TimetableEntry
      })
    )

    return saved
  } catch (error) {
    console.error('Error replacing timetable entries:', error)
    throw error
  }
}

const buildTimetableDraftId = (academicYear: string, term: string) =>
  `${academicYear.trim().replace(/\s+/g, '_')}__${term.trim().replace(/\s+/g, '_')}`

export const getTimetableDrafts = async () => {
  try {
    const snapshot = await getDocs(query(timetableDraftsCollection, orderBy('updated_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as TimetableDraft[]
  } catch (error) {
    console.error('Error fetching timetable drafts:', error)
    return []
  }
}

export const upsertTimetableDraft = async (
  payload: Omit<TimetableDraft, 'id' | 'created_at' | 'updated_at'>
) => {
  try {
    const id = buildTimetableDraftId(payload.academic_year, payload.term)
    const documentRef = doc(timetableDraftsCollection, id)
    const existing = await getDoc(documentRef)
    const created_at = existing.exists() ? existing.data()?.created_at || nowIso() : nowIso()
    const updated_at = nowIso()
    const document = removeUndefined({
      ...payload,
      created_at,
      updated_at,
    })

    await setDoc(documentRef, document, { merge: true })
    const snapshot = await getDoc(documentRef)
    return withId(snapshot.id, snapshot.data()) as TimetableDraft
  } catch (error) {
    console.error('Error saving timetable draft:', error)
    throw error
  }
}

export const getClassTeacherAssignments = async () => {
  try {
    const snapshot = await getDocs(query(classTeacherAssignmentsCollection, orderBy('created_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as ClassTeacherAssignment[]
  } catch (error) {
    console.error('Error fetching class teacher assignments:', error)
    return []
  }
}

export const createLearningResource = async (resource: Omit<LearningResource, 'id' | 'created_at' | 'updated_at'>) => {
  try {
    const created_at = nowIso()
    const document = removeUndefined({
      ...resource,
      created_at,
      updated_at: created_at,
    })
    const ref = await addDoc(learningResourcesCollection, document)
    return withId(ref.id, document) as LearningResource
  } catch (error) {
    console.error('Error creating learning resource:', error)
    throw error
  }
}

export const getLearningResources = async () => {
  try {
    const snapshot = await getDocs(query(learningResourcesCollection, orderBy('created_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as LearningResource[]
  } catch (error) {
    console.error('Error fetching learning resources:', error)
    return []
  }
}

export const createStudentMark = async (mark: Omit<StudentMark, 'id' | 'created_at' | 'updated_at'>) => {
  try {
    const created_at = nowIso()
    const document = removeUndefined({
      ...mark,
      created_at,
      updated_at: created_at,
    })
    const ref = await addDoc(studentMarksCollection, document)
    return withId(ref.id, document) as StudentMark
  } catch (error) {
    console.error('Error creating student mark:', error)
    throw error
  }
}

export const updateStudentMark = async (id: string, updates: Partial<StudentMark>) => {
  try {
    const documentRef = doc(studentMarksCollection, id)
    await updateDoc(
      documentRef,
      removeUndefined({
        ...updates,
        updated_at: nowIso(),
      })
    )
    const snapshot = await getDoc(documentRef)
    return withId(snapshot.id, snapshot.data()) as StudentMark
  } catch (error) {
    console.error('Error updating student mark:', error)
    throw error
  }
}

export const getStudentMarks = async () => {
  try {
    const snapshot = await getDocs(query(studentMarksCollection, orderBy('created_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as StudentMark[]
  } catch (error) {
    console.error('Error fetching student marks:', error)
    return []
  }
}

export const addMarkComment = async (comment: Omit<MarkComment, 'id' | 'created_at'>) => {
  try {
    const created_at = nowIso()
    const document = removeUndefined({
      ...comment,
      created_at,
    })
    const ref = await addDoc(markCommentsCollection, document)
    return withId(ref.id, document) as MarkComment
  } catch (error) {
    console.error('Error creating mark comment:', error)
    throw error
  }
}

export const getMarkComments = async () => {
  try {
    const snapshot = await getDocs(query(markCommentsCollection, orderBy('created_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as MarkComment[]
  } catch (error) {
    console.error('Error fetching mark comments:', error)
    return []
  }
}

export const getChatThreads = async () => {
  try {
    const snapshot = await getDocs(query(chatThreadsCollection, orderBy('updated_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as ChatThread[]
  } catch (error) {
    console.error('Error fetching chat threads:', error)
    return []
  }
}

export const createChatThread = async (thread: Omit<ChatThread, 'id' | 'created_at' | 'updated_at'>) => {
  try {
    const created_at = nowIso()
    const document = removeUndefined({
      ...thread,
      created_at,
      updated_at: created_at,
    })
    const ref = await addDoc(chatThreadsCollection, document)
    return withId(ref.id, document) as ChatThread
  } catch (error) {
    console.error('Error creating chat thread:', error)
    throw error
  }
}

export const getOrCreatePrivateSubjectThread = async ({
  classId,
  subjectId,
  subjectName,
  studentId,
  studentName,
  teacherUserId,
  teacherName,
}: {
  classId: string
  subjectId: string
  subjectName: string
  studentId: string
  studentName: string
  teacherUserId: string
  teacherName: string
}) => {
  try {
    const snapshot = await getDocs(
      query(
        chatThreadsCollection,
        where('class_id', '==', classId),
        where('type', '==', 'private_subject'),
        where('subject_id', '==', subjectId),
        where('student_id', '==', studentId),
        where('teacher_user_id', '==', teacherUserId)
      )
    )

    const existing = snapshot.docs[0]
    if (existing) {
      return withId(existing.id, existing.data()) as ChatThread
    }

    return await createChatThread({
      class_id: classId,
      type: 'private_subject',
      title: `${studentName} and ${teacherName}`,
      subject_id: subjectId,
      subject_name: subjectName,
      student_id: studentId,
      teacher_user_id: teacherUserId,
    })
  } catch (error) {
    console.error('Error creating private subject thread:', error)
    throw error
  }
}

export const createChatMessage = async (message: Omit<ChatMessage, 'id' | 'created_at'>) => {
  try {
    const created_at = nowIso()
    const document = removeUndefined({
      ...message,
      created_at,
    })
    const ref = await addDoc(chatMessagesCollection, document)

    const threadRef = doc(chatThreadsCollection, message.thread_id)
    await updateDoc(threadRef, { updated_at: created_at })

    return withId(ref.id, document) as ChatMessage
  } catch (error) {
    console.error('Error creating chat message:', error)
    throw error
  }
}

export const getChatMessages = async () => {
  try {
    const snapshot = await getDocs(query(chatMessagesCollection, orderBy('created_at', 'asc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as ChatMessage[]
  } catch (error) {
    console.error('Error fetching chat messages:', error)
    return []
  }
}

export const getDisciplineCases = async () => {
  try {
    const snapshot = await getDocs(query(disciplineCasesCollection, orderBy('created_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as DisciplineCase[]
  } catch (error) {
    console.error('Error fetching discipline cases:', error)
    return []
  }
}

export const getActivityLogs = async () => {
  try {
    const snapshot = await getDocs(query(activityLogsCollection, orderBy('created_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as ActivityLog[]
  } catch (error) {
    console.error('Error fetching activity logs:', error)
    return []
  }
}

export const logActivity = async (entry: Omit<ActivityLog, 'id' | 'created_at'>) => {
  try {
    const created_at = nowIso()
    const document = removeUndefined({
      ...entry,
      created_at,
    })
    const ref = await addDoc(activityLogsCollection, document)
    return withId(ref.id, document) as ActivityLog
  } catch (error) {
    console.error('Error logging activity:', error)
    throw error
  }
}

// Donations
export const getDonations = async () => {
  try {
    const snapshot = await getDocs(query(donationsCollection, orderBy('created_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as Donation[]
  } catch (error) {
    console.error('Error fetching donations:', error)
    return []
  }
}

export const createDonation = async (donation: Omit<Donation, 'id' | 'created_at' | 'updated_at'>) => {
  try {
    const created_at = nowIso()
    const document = removeUndefined({
      ...donation,
      donor_name: donation.is_anonymous ? 'Anonymous donor' : donation.donor_name.trim(),
      donor_email: donation.donor_email?.trim().toLowerCase() || undefined,
      donor_phone: donation.donor_phone?.trim() || undefined,
      payment_method: donation.payment_method?.trim() || undefined,
      payment_provider: donation.payment_provider || undefined,
      payment_link: donation.payment_link || undefined,
      payment_reference: donation.payment_reference?.trim() || undefined,
      receipt_url: donation.receipt_url?.trim() || undefined,
      receipt_path: donation.receipt_path?.trim() || undefined,
      message: donation.message?.trim() || undefined,
      created_at,
      updated_at: created_at,
    })
    const ref = await addDoc(donationsCollection, document)
    return withId(ref.id, document) as Donation
  } catch (error) {
    console.error('Error creating donation:', error)
    throw error
  }
}

export const updateDonation = async (id: string, updates: Partial<Donation>) => {
  try {
    const documentRef = doc(donationsCollection, id)
    await updateDoc(
      documentRef,
      removeUndefined({
        ...updates,
        donor_name: updates.donor_name?.trim(),
        donor_email: updates.donor_email?.trim().toLowerCase() || undefined,
        donor_phone: updates.donor_phone?.trim() || undefined,
        payment_method: updates.payment_method?.trim() || undefined,
        payment_provider: updates.payment_provider || undefined,
        payment_link: updates.payment_link || undefined,
        payment_reference: updates.payment_reference?.trim() || undefined,
        receipt_url: updates.receipt_url?.trim() || undefined,
        receipt_path: updates.receipt_path?.trim() || undefined,
        message: updates.message?.trim() || undefined,
        updated_at: nowIso(),
      })
    )
    const snapshot = await getDoc(documentRef)
    return withId(snapshot.id, snapshot.data()) as Donation
  } catch (error) {
    console.error('Error updating donation:', error)
    throw error
  }
}

export const deleteDonation = async (id: string) => {
  try {
    await deleteDoc(doc(donationsCollection, id))
  } catch (error) {
    console.error('Error deleting donation:', error)
    throw error
  }
}

// Board Members
export const getBoardMembers = async () => {
  try {
    const snapshot = await getDocs(query(boardMembersCollection, where('is_active', '==', true)))
    const members = snapshot.docs.map((entry) => withId(entry.id, entry.data())) as BoardMember[]
    return sortByString(sortByString(members, (member) => member.full_name), (member) => member.category)
  } catch (error) {
    console.error('Error fetching board members:', error)
    return mockBoardMembers
  }
}

export const getAllBoardMembers = async () => {
  try {
    const snapshot = await getDocs(query(boardMembersCollection, orderBy('full_name', 'asc')))
    const members = snapshot.docs.map((entry) => withId(entry.id, entry.data())) as BoardMember[]
    return sortByString(sortByString(members, (member) => member.full_name), (member) => member.category)
  } catch (error) {
    console.error('Error fetching all board members:', error)
    return mockBoardMembers
  }
}

export const createBoardMember = async (member: Omit<BoardMember, 'id' | 'created_at' | 'updated_at'>) => {
  try {
    const ref = doc(boardMembersCollection)
    const created_at = nowIso()
    const document = removeUndefined({
      ...member,
      id: ref.id,
      created_at,
      updated_at: created_at,
    })
    await setDoc(ref, document)
    return document as BoardMember
  } catch (error) {
    console.error('Error creating board member:', error)
    throw error
  }
}

export const updateBoardMember = async (id: string, updates: Partial<BoardMember>) => {
  try {
    const documentRef = doc(boardMembersCollection, id)
    await updateDoc(
      documentRef,
      removeUndefined({
        ...updates,
        updated_at: nowIso(),
      })
    )
    const snapshot = await getDoc(documentRef)
    return withId(snapshot.id, snapshot.data()) as BoardMember
  } catch (error) {
    console.error('Error updating board member:', error)
    throw error
  }
}

export const deleteBoardMember = async (id: string) => {
  try {
    await deleteDoc(doc(boardMembersCollection, id))
  } catch (error) {
    console.error('Error deleting board member:', error)
    throw error
  }
}

// Students
export const getStudents = async () => {
  try {
    const snapshot = await getDocs(query(studentsCollection, orderBy('created_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as Student[]
  } catch (error) {
    console.error('Error fetching students:', error)
    return []
  }
}

export const getAccessProfiles = async () => {
  try {
    const snapshot = await getDocs(accessProfilesCollection)
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as SystemUser[]
  } catch (error) {
    console.error('Error fetching access profiles:', error)
    return []
  }
}

export const getAccessProfileById = async (id: string) => {
  try {
    const snapshot = await getDoc(doc(accessProfilesCollection, id))
    if (!snapshot.exists()) return null
    return withId(snapshot.id, snapshot.data()) as SystemUser
  } catch (error) {
    console.error('Error fetching access profile by id:', error)
    return null
  }
}

export const updateAccessProfileRecord = async (id: string, updates: Partial<SystemUser> & Record<string, unknown>) => {
  try {
    const documentRef = doc(accessProfilesCollection, id)
    await setDoc(documentRef, removeUndefined(updates), { merge: true })
    const snapshot = await getDoc(documentRef)
    return snapshot.exists() ? (withId(snapshot.id, snapshot.data()) as SystemUser) : null
  } catch (error) {
    console.error('Error updating access profile:', error)
    throw error
  }
}

export const deleteAccessProfileRecord = async (id: string) => {
  try {
    await deleteDoc(doc(accessProfilesCollection, id))
  } catch (error) {
    console.error('Error deleting access profile:', error)
    throw error
  }
}

export const getInvites = async () => {
  try {
    const snapshot = await getDocs(query(invitesCollection, orderBy('createdAt', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as Invite[]
  } catch (error) {
    console.error('Error fetching invites:', error)
    return []
  }
}

export const getInvitesByInviter = async (invitedByUid: string) => {
  try {
    const snapshot = await getDocs(query(invitesCollection, where('invitedByUid', '==', invitedByUid)))
    const inviteData = snapshot.docs.map((entry) => withId(entry.id, entry.data())) as Invite[]
    return sortByString(inviteData, (invite) => invite.createdAt ?? '')
  } catch (error) {
    console.error('Error fetching invites by inviter:', error)
    return []
  }
}

export const getInviteByToken = async (token: string) => {
  try {
    const snapshot = await getDoc(doc(invitesCollection, token))
    if (!snapshot.exists()) return null
    return withId(snapshot.id, snapshot.data()) as Invite
  } catch (error) {
    console.error('Error fetching invite by token:', error)
    return null
  }
}

const getStudentByEmail = async (email: string) => {
  const snapshot = await getDocs(query(studentsCollection, where('email', '==', email)))
  const firstMatch = snapshot.docs[0]
  return firstMatch ? (withId(firstMatch.id, firstMatch.data()) as Student) : null
}

const getInvitesForParenting = async () => {
  const snapshot = await getDocs(invitesCollection)
  return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as Invite[]
}

export const createInvite = async ({
  email,
  role,
  invitedBy,
  invitedByUid,
  invitedByRole,
  origin,
  invitedByEmail,
  relatedStudentId,
  relatedStudentName,
  parentRelationshipType,
}: {
  email: string
  role: Role
  invitedBy: string
  invitedByUid: string
  invitedByRole: Role
  origin: string
  invitedByEmail?: string | null
  relatedStudentId?: string
  relatedStudentName?: string
  parentRelationshipType?: ParentRelationshipType
}) => {
  try {
    if ((role === 'Parent' || role === 'ParentLeader') && !relatedStudentId) {
      throw new Error('Select the student this parent will be linked to.')
    }

    if ((role === 'Parent' || role === 'ParentLeader') && !parentRelationshipType) {
      throw new Error('Select whether this parent is the mother, father, or relative.')
    }

    if (parentRelationshipType && !parentRelationshipTypes.includes(parentRelationshipType)) {
      throw new Error('Invalid parent relationship type.')
    }

    if (invitedByRole === 'Student') {
      if (role !== 'Parent') {
        throw new Error('Students can only invite parent accounts.')
      }

      const inviterEmail = invitedByEmail?.trim().toLowerCase()
      if (!inviterEmail) {
        throw new Error('Student invite requires the student email to be matched.')
      }

      const inviterStudent = await getStudentByEmail(inviterEmail)
      if (!inviterStudent) {
        throw new Error('This student account is not linked to a student record yet.')
      }

      if (relatedStudentId && relatedStudentId !== inviterStudent.id) {
        throw new Error('Students can only invite parents for their own profile.')
      }

      relatedStudentId = inviterStudent.id
      relatedStudentName = `${inviterStudent.first_name} ${inviterStudent.last_name}`
    }

    if (role === 'Parent' || role === 'ParentLeader') {
      const allParentInvites = await getInvitesForParenting()
      const normalizedEmail = email.trim().toLowerCase()
      const studentLinks = allParentInvites.filter(
        (invite) =>
          invite.relatedStudentId === relatedStudentId &&
          ['Parent', 'ParentLeader'].includes(invite.role) &&
          ['pending', 'accepted'].includes(invite.status)
      )

      const usedRelationshipTypes = new Set(
        studentLinks.map((invite) => invite.parentRelationshipType).filter(Boolean) as ParentRelationshipType[]
      )

      if (
        parentRelationshipType &&
        usedRelationshipTypes.has(parentRelationshipType) &&
        !studentLinks.some((invite) => invite.email.toLowerCase() === normalizedEmail)
      ) {
        throw new Error(`This student already has a ${parentRelationshipType} parent linked or invited.`)
      }

      if (
        studentLinks.filter((invite) => invite.email.toLowerCase() !== normalizedEmail).length >=
        MAX_PARENT_LINKS_PER_STUDENT
      ) {
        throw new Error('A student cannot have more than three parent links: mother, father, and relative.')
      }

      const parentInviteStudentIds = new Set(
        allParentInvites
          .filter(
            (invite) =>
              invite.email.toLowerCase() === normalizedEmail &&
              ['Parent', 'ParentLeader'].includes(invite.role) &&
              ['pending', 'accepted'].includes(invite.status) &&
              invite.relatedStudentId
          )
          .map((invite) => invite.relatedStudentId as string)
      )

      const totalStudentIds = new Set([
        ...Array.from(parentInviteStudentIds),
        relatedStudentId as string,
      ])

      if (totalStudentIds.size > MAX_STUDENTS_PER_PARENT) {
        throw new Error('A parent can be linked to up to six students only.')
      }

      const duplicatePendingInvite = allParentInvites.find(
        (invite) =>
          invite.email.toLowerCase() === normalizedEmail &&
          invite.relatedStudentId === relatedStudentId &&
          invite.parentRelationshipType === parentRelationshipType &&
          invite.status === 'pending'
      )

      if (duplicatePendingInvite) {
        throw new Error('This parent already has a pending invitation for that student relationship.')
      }
    }

    const token = createInviteToken()
    const createdAt = nowIso()
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    const signupUrl = `${origin.replace(/\/$/, '')}/invite-signup/${token}`
    const rawDocument: Record<string, unknown> = {
      id: token,
      email,
      role,
      invitedBy,
      invitedByUid,
      invitedByRole,
      status: 'pending' as const,
      expiresAt,
      createdAt,
      signupUrl,
    }

    if (relatedStudentId) rawDocument.relatedStudentId = relatedStudentId
    if (relatedStudentName) rawDocument.relatedStudentName = relatedStudentName
    if (parentRelationshipType) rawDocument.parentRelationshipType = parentRelationshipType

    const document = removeUndefined(rawDocument)

    await setDoc(doc(invitesCollection, token), document)
    return document as unknown as Invite
  } catch (error) {
    console.error('Error creating invite:', error)
    throw error
  }
}

export const createApplicantInvite = async ({
  applicationId,
  email,
  origin,
}: {
  applicationId: string
  email: string
  origin: string
}) => {
  const token = createInviteToken()
  const createdAt = nowIso()
  const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
  const signupUrl = `${origin.replace(/\/$/, '')}/invite-signup/${token}`

  const document = removeUndefined({
    id: token,
    applicationId,
    email,
    role: 'Applicant',
    invitedBy: 'Admissions Portal',
    invitedByUid: 'public-application',
    invitedByRole: 'Applicant',
    status: 'pending' as const,
    expiresAt,
    createdAt,
    signupUrl,
  })

  await setDoc(doc(invitesCollection, token), document)
  return document as unknown as Invite
}

export const updateInviteRole = async ({
  inviteId,
  role,
}: {
  inviteId: string
  role: Role
}) => {
  const inviteRef = doc(invitesCollection, inviteId)
  await updateDoc(inviteRef, {
    role,
  })

  const updatedSnapshot = await getDoc(inviteRef)
  return withId(updatedSnapshot.id, updatedSnapshot.data()) as Invite
}

export const regenerateInviteLink = async ({
  inviteId,
  origin,
}: {
  inviteId: string
  origin: string
}) => {
  const inviteRef = doc(invitesCollection, inviteId)
  const nextToken = createInviteToken()
  const nextSignupUrl = `${origin.replace(/\/$/, '')}/invite-signup/${nextToken}`
  const nextExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

  await updateDoc(inviteRef, {
    signupUrl: nextSignupUrl,
    expiresAt: nextExpiresAt,
    regeneratedAt: nowIso(),
  })

  const updatedSnapshot = await getDoc(inviteRef)
  return withId(updatedSnapshot.id, updatedSnapshot.data()) as Invite
}

export const deleteInvite = async (inviteId: string) => {
  await deleteDoc(doc(invitesCollection, inviteId))
}

export const acceptInvite = async ({
  token,
  uid,
  email,
  displayName,
}: {
  token: string
  uid: string
  email: string
  displayName: string
}) => {
  const inviteRef = doc(invitesCollection, token)
  const inviteSnapshot = await getDoc(inviteRef)

  if (!inviteSnapshot.exists()) {
    throw new Error('Invite not found.')
  }

  const invite = withId(inviteSnapshot.id, inviteSnapshot.data()) as Invite

  if (invite.status !== 'pending') {
    throw new Error('This invite has already been used.')
  }

  if (invite.email.toLowerCase() !== email.toLowerCase()) {
    throw new Error('This account email does not match the invitation email.')
  }

  if (new Date(invite.expiresAt).getTime() < Date.now()) {
    throw new Error('This invite has expired.')
  }

  const accessProfileRef = doc(accessProfilesCollection, uid)
  const existingAccessProfileSnapshot = await getDoc(accessProfileRef)
  const existingAccessProfile = existingAccessProfileSnapshot.exists()
    ? (withId(existingAccessProfileSnapshot.id, existingAccessProfileSnapshot.data()) as SystemUser)
    : null

  const existingLinkedStudentIds = new Set(existingAccessProfile?.linkedStudentIds ?? [])
  const existingLinkedStudentNames = new Set(existingAccessProfile?.linkedStudentNames ?? [])

  if ((invite.role === 'Parent' || invite.role === 'ParentLeader') && invite.relatedStudentId) {
    existingLinkedStudentIds.add(invite.relatedStudentId)
  }

  if ((invite.role === 'Parent' || invite.role === 'ParentLeader') && invite.relatedStudentName) {
    existingLinkedStudentNames.add(invite.relatedStudentName)
  }

  if (
    (invite.role === 'Parent' || invite.role === 'ParentLeader') &&
    existingLinkedStudentIds.size > MAX_STUDENTS_PER_PARENT
  ) {
    throw new Error('This parent already has the maximum number of linked students.')
  }

  const resolvedRole =
    existingAccessProfile?.role && existingAccessProfile.role !== 'Guest' ? existingAccessProfile.role : invite.role

  await setDoc(
    accessProfileRef,
    removeUndefined({
      email,
      displayName,
      fullName: displayName,
      role: resolvedRole,
      permissions: rolePermissions[resolvedRole],
      status: 'active',
      department: existingAccessProfile?.department || invite.role,
      inviteToken: token,
      linkedStudentIds: Array.from(existingLinkedStudentIds),
      linkedStudentNames: Array.from(existingLinkedStudentNames),
    }),
    { merge: true }
  )

  await updateDoc(inviteRef, {
    status: 'accepted',
    acceptedAt: nowIso(),
    acceptedByUid: uid,
  })

  return invite
}

export const getClasses = async () => {
  try {
    const snapshot = await getDocs(query(classesCollection, orderBy('created_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as Classroom[]
  } catch (error) {
    console.error('Error fetching classes:', error)
    return []
  }
}

export const createClassroom = async (classroom: Omit<Classroom, 'id' | 'created_at'>) => {
  try {
    const created_at = nowIso()
    const document = removeUndefined({
      ...classroom,
      created_at,
    })
    const ref = await addDoc(classesCollection, document)
    return withId(ref.id, document) as Classroom
  } catch (error) {
    console.error('Error creating classroom:', error)
    throw error
  }
}

export const updateClassroom = async (id: string, updates: Partial<Classroom>) => {
  try {
    const documentRef = doc(classesCollection, id)
    await updateDoc(documentRef, removeUndefined(updates))
    const snapshot = await getDoc(documentRef)
    return withId(snapshot.id, snapshot.data()) as Classroom
  } catch (error) {
    console.error('Error updating classroom:', error)
    throw error
  }
}

export const createClassTeacherAssignment = async (
  assignment: Omit<ClassTeacherAssignment, 'id' | 'created_at' | 'updated_at'>
) => {
  try {
    const created_at = nowIso()
    const document = removeUndefined({
      ...assignment,
      created_at,
      updated_at: created_at,
    })
    const ref = await addDoc(classTeacherAssignmentsCollection, document)
    return withId(ref.id, document) as ClassTeacherAssignment
  } catch (error) {
    console.error('Error creating class teacher assignment:', error)
    throw error
  }
}

export const updateClassTeacherAssignment = async (
  id: string,
  updates: Partial<Omit<ClassTeacherAssignment, 'id' | 'created_at' | 'updated_at'>> & Record<string, unknown>
) => {
  try {
    const documentRef = doc(classTeacherAssignmentsCollection, id)
    await updateDoc(
      documentRef,
      removeUndefined({
        ...updates,
        updated_at: nowIso(),
      })
    )
    const snapshot = await getDoc(documentRef)
    return withId(snapshot.id, snapshot.data()) as ClassTeacherAssignment
  } catch (error) {
    console.error('Error updating class teacher assignment:', error)
    throw error
  }
}

export const deleteClassTeacherAssignment = async (id: string) => {
  try {
    await deleteDoc(doc(classTeacherAssignmentsCollection, id))
  } catch (error) {
    console.error('Error deleting class teacher assignment:', error)
    throw error
  }
}

export const assignStudentToClass = async ({
  class_id,
  student_id,
}: {
  class_id: string
  student_id: string
}) => {
  try {
    const existingMemberships = await getDocs(query(classStudentsCollection, where('student_id', '==', student_id)))

    for (const existing of existingMemberships.docs) {
      const existingData = existing.data() as Partial<ClassStudent>
      if (existingData.class_id === class_id) {
        return withId(existing.id, existing.data()) as ClassStudent
      }
      await deleteDoc(doc(classStudentsCollection, existing.id))
    }

    const document = removeUndefined({ class_id, student_id })
    const ref = await addDoc(classStudentsCollection, document)
    return withId(ref.id, document) as ClassStudent
  } catch (error) {
    console.error('Error assigning student to class:', error)
    throw error
  }
}

export const getApplicationsSettings = async () => {
  try {
    const snapshot = await getDoc(doc(systemSettingsCollection, 'applications'))
    if (!snapshot.exists()) {
      return { isOpen: true, updated_at: null as string | null }
    }
    return {
      isOpen: snapshot.data().isOpen !== false,
      updated_at: (snapshot.data().updated_at as string | undefined) ?? null,
    }
  } catch (error) {
    console.error('Error fetching application settings:', error)
    return { isOpen: true, updated_at: null as string | null }
  }
}

export const subscribeApplicationsSettings = (
  callback: (settings: { isOpen: boolean; updated_at: string | null }) => void
) => {
  const settingsRef = doc(systemSettingsCollection, 'applications')

  return onSnapshot(
    settingsRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        callback({ isOpen: true, updated_at: null })
        return
      }

      callback({
        isOpen: snapshot.data().isOpen !== false,
        updated_at: (snapshot.data().updated_at as string | undefined) ?? null,
      })
    },
    (error) => {
      console.error('Error subscribing to application settings:', error)
      callback({ isOpen: true, updated_at: null })
    }
  )
}

export const getPublicAiAssistantSettings = async () => {
  try {
    const snapshot = await getDoc(doc(systemSettingsCollection, 'public_ai_assistant'))
    const data = snapshot.exists() ? snapshot.data() : {}
    const activeModel = data.active_model === 'openrouter' ? 'openrouter' : 'groq'
    const groqEnabled = data.groq_enabled !== false
    const openrouterEnabled = data.openrouter_enabled === true
    const resolvedGroqEnabled = activeModel === 'groq' ? true : groqEnabled
    const resolvedOpenrouterEnabled = activeModel === 'openrouter' ? true : openrouterEnabled

    if (!snapshot.exists()) {
      return {
        id: 'public_ai_assistant',
        enabled: true,
        hidden_message: '',
        active_model: 'groq',
        groq_enabled: true,
        openrouter_enabled: false,
        updated_at: nowIso(),
      } as PublicAiAssistantSettings
    }

    return {
      id: snapshot.id,
      enabled: data.enabled !== false,
      hidden_message: (data.hidden_message as string | undefined) ?? '',
      active_model: activeModel,
      groq_enabled: resolvedGroqEnabled,
      openrouter_enabled: resolvedOpenrouterEnabled,
      provider_failure_reported_at: (data.provider_failure_reported_at as string | null | undefined) ?? null,
      updated_at: (data.updated_at as string | undefined) ?? nowIso(),
      updated_by: data.updated_by as string | undefined,
      updated_by_role: data.updated_by_role as string | undefined,
    } as PublicAiAssistantSettings
  } catch (error) {
    console.error('Error fetching public AI assistant settings:', error)
    return {
      id: 'public_ai_assistant',
      enabled: true,
      hidden_message: '',
      active_model: 'groq',
      groq_enabled: true,
      openrouter_enabled: false,
      updated_at: nowIso(),
    } as PublicAiAssistantSettings
  }
}

export const subscribePublicAiAssistantSettings = (
  callback: (settings: PublicAiAssistantSettings) => void
) => {
  const settingsRef = doc(systemSettingsCollection, 'public_ai_assistant')

  return onSnapshot(
    settingsRef,
    (snapshot) => {
      const data = snapshot.exists() ? snapshot.data() : {}
      const activeModel = data.active_model === 'openrouter' ? 'openrouter' : 'groq'
      const groqEnabled = data.groq_enabled !== false
      const openrouterEnabled = data.openrouter_enabled === true
      const resolvedGroqEnabled = activeModel === 'groq' ? true : groqEnabled
      const resolvedOpenrouterEnabled = activeModel === 'openrouter' ? true : openrouterEnabled

      if (!snapshot.exists()) {
        callback({
          id: 'public_ai_assistant',
          enabled: true,
          hidden_message: '',
          active_model: 'groq',
          groq_enabled: true,
          openrouter_enabled: false,
          updated_at: nowIso(),
        })
        return
      }

      callback({
        id: snapshot.id,
        enabled: data.enabled !== false,
        hidden_message: (data.hidden_message as string | undefined) ?? '',
        active_model: activeModel,
        groq_enabled: resolvedGroqEnabled,
        openrouter_enabled: resolvedOpenrouterEnabled,
        provider_failure_reported_at: (data.provider_failure_reported_at as string | null | undefined) ?? null,
        updated_at: (data.updated_at as string | undefined) ?? nowIso(),
        updated_by: data.updated_by as string | undefined,
        updated_by_role: data.updated_by_role as string | undefined,
      })
    },
    (error) => {
      console.error('Error subscribing to public AI assistant settings:', error)
      callback({
        id: 'public_ai_assistant',
        enabled: true,
        hidden_message: '',
        active_model: 'groq',
        groq_enabled: true,
        openrouter_enabled: false,
        updated_at: nowIso(),
      })
    }
  )
}

export const updatePublicAiAssistantSettings = async ({
  enabled,
  hidden_message,
  active_model,
  groq_enabled,
  openrouter_enabled,
  updated_by,
  updated_by_role,
}: {
  enabled: boolean
  hidden_message?: string
  active_model?: 'groq' | 'openrouter'
  groq_enabled?: boolean
  openrouter_enabled?: boolean
  updated_by: string
  updated_by_role: string
}) => {
  const timestamp = nowIso()
  const normalizedActiveModel = active_model === 'openrouter' ? 'openrouter' : 'groq'
  const normalizedGroqEnabled = groq_enabled !== undefined ? groq_enabled : true
  const normalizedOpenrouterEnabled = openrouter_enabled !== undefined ? openrouter_enabled : false
  const enforcedGroqEnabled = normalizedActiveModel === 'groq' ? true : normalizedGroqEnabled
  const enforcedOpenrouterEnabled = normalizedActiveModel === 'openrouter' ? true : normalizedOpenrouterEnabled
  const finalActiveModel = normalizedActiveModel === 'groq' && !enforcedGroqEnabled
    ? (normalizedOpenrouterEnabled ? 'openrouter' : 'groq')
    : normalizedActiveModel === 'openrouter' && !enforcedOpenrouterEnabled
      ? (normalizedGroqEnabled ? 'groq' : 'openrouter')
      : normalizedActiveModel
  const finalGroqEnabled = finalActiveModel === 'groq' ? true : normalizedGroqEnabled
  const finalOpenrouterEnabled = finalActiveModel === 'openrouter' ? true : normalizedOpenrouterEnabled
  const settingsRef = doc(systemSettingsCollection, 'public_ai_assistant')
  await setDoc(
    settingsRef,
    removeUndefined({
      enabled,
      hidden_message: hidden_message?.trim() || '',
      active_model: finalActiveModel,
      groq_enabled: finalGroqEnabled,
      openrouter_enabled: finalOpenrouterEnabled,
      updated_at: timestamp,
      updated_by,
      updated_by_role,
    }),
    { merge: true }
  )

  return {
    id: 'public_ai_assistant',
    enabled,
    hidden_message: hidden_message?.trim() || '',
    active_model: finalActiveModel,
    groq_enabled: finalGroqEnabled,
    openrouter_enabled: finalOpenrouterEnabled,
    updated_at: timestamp,
    updated_by,
    updated_by_role,
  } as PublicAiAssistantSettings
}

export const getPublicAiConversationSummaries = async () => {
  try {
    const snapshot = await getDocs(query(publicAiConversationsCollection, orderBy('updated_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as PublicAiConversationSummary[]
  } catch (error) {
    console.error('Error fetching public AI conversation summaries:', error)
    return []
  }
}

export const upsertPublicAiConversationSummary = async (
  sessionId: string,
  payload: Omit<PublicAiConversationSummary, 'id' | 'created_at' | 'updated_at' | 'session_id'> & {
    created_at?: string
    updated_at?: string
  }
) => {
  const timestamp = nowIso()
  const conversationRef = doc(publicAiConversationsCollection, sessionId)
  const existingSnapshot = await getDoc(conversationRef)
  const created_at = existingSnapshot.exists()
    ? ((existingSnapshot.data().created_at as string | undefined) ?? timestamp)
    : payload.created_at ?? timestamp

  const document = removeUndefined({
    ...payload,
    session_id: sessionId,
    created_at,
    updated_at: payload.updated_at ?? timestamp,
  })

  await setDoc(conversationRef, document, { merge: true })
  const snapshot = await getDoc(conversationRef)
  return withId(snapshot.id, snapshot.data()) as PublicAiConversationSummary
}

export const createNewsletterSubscriber = async ({
  email,
  source,
}: {
  email: string
  source: 'footer' | 'events'
}) => {
  const normalizedEmail = email.trim().toLowerCase()

  if (!normalizedEmail) {
    throw new Error('Email is required.')
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailPattern.test(normalizedEmail)) {
    throw new Error('Please provide a valid email address.')
  }

  const emailHash = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(normalizedEmail),
  )
  const subscriberId = Array.from(new Uint8Array(emailHash), (byte) => byte.toString(16).padStart(2, '0')).join('')
  const subscriberRef = doc(newsletterSubscribersCollection, subscriberId)
  const existingSnapshot = await getDoc(subscriberRef)
  const timestamp = nowIso()
  const sourceLabel = newsletterSourceLabels[source]

  if (existingSnapshot.exists()) {
    const existingData = existingSnapshot.data() as Partial<NewsletterSubscriber>
    if (existingData.status !== 'unsubscribed') {
      return {
        subscriber: withId(existingSnapshot.id, existingSnapshot.data()) as NewsletterSubscriber,
        duplicate: true,
        shouldSendWelcome: false,
      }
    }
    const mergedSources = Array.from(
      new Set([...(existingData.sources ?? ([existingData.source].filter(Boolean) as Array<'footer' | 'events'>)), source])
    )

    await updateDoc(subscriberRef, removeUndefined({
      source,
      source_label: sourceLabel,
      sources: mergedSources,
      status: 'subscribed',
      unsubscribed_at: null,
      updated_at: timestamp,
    }))
    const snapshot = await getDoc(subscriberRef)
    return {
      subscriber: withId(snapshot.id, snapshot.data()) as NewsletterSubscriber,
      duplicate: true,
      shouldSendWelcome: existingData.status === 'unsubscribed',
    }
  }

  const document = removeUndefined({
    email: normalizedEmail,
    source,
    source_label: sourceLabel,
    sources: [source],
    status: 'subscribed' as const,
    unsubscribed_at: null,
    created_at: timestamp,
    updated_at: timestamp,
  })

  await setDoc(subscriberRef, document)
  return {
    subscriber: withId(subscriberId, document) as NewsletterSubscriber,
    duplicate: false,
    shouldSendWelcome: true,
  }
}

export const getNewsletterSubscribers = async () => {
  try {
    const snapshot = await getDocs(query(newsletterSubscribersCollection, orderBy('created_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as NewsletterSubscriber[]
  } catch (error) {
    console.error('Error fetching newsletter subscribers:', error)
    return []
  }
}

export const updateNewsletterSubscriber = async (
  id: string,
  updates: Partial<NewsletterSubscriber> & Record<string, unknown>
) => {
  try {
    const documentRef = doc(newsletterSubscribersCollection, id)
    await updateDoc(
      documentRef,
      removeUndefined({
        ...updates,
        updated_at: nowIso(),
      })
    )
    const snapshot = await getDoc(documentRef)
    return withId(snapshot.id, snapshot.data()) as NewsletterSubscriber
  } catch (error) {
    console.error('Error updating newsletter subscriber:', error)
    throw error
  }
}

export const deleteNewsletterSubscriber = async (id: string) => {
  try {
    await deleteDoc(doc(newsletterSubscribersCollection, id))
  } catch (error) {
    console.error('Error deleting newsletter subscriber:', error)
    throw error
  }
}

export const updateApplicationsSettings = async (isOpen: boolean) => {
  const settingsRef = doc(systemSettingsCollection, 'applications')
  await setDoc(
    settingsRef,
    removeUndefined({
      isOpen,
      updated_at: nowIso(),
    }),
    { merge: true }
  )

  const snapshot = await getDoc(settingsRef)
  return {
    isOpen: snapshot.data()?.isOpen !== false,
    updated_at: (snapshot.data()?.updated_at as string | undefined) ?? null,
  }
}

export const getClassStudents = async () => {
  try {
    const snapshot = await getDocs(classStudentsCollection)
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as ClassStudent[]
  } catch (error) {
    console.error('Error fetching class students:', error)
    return []
  }
}

export const getClassPosts = async () => {
  try {
    const snapshot = await getDocs(query(classPostsCollection, orderBy('created_at', 'desc')))
    return snapshot.docs.map((entry) => withId(entry.id, entry.data())) as ClassPost[]
  } catch (error) {
    console.error('Error fetching class posts:', error)
    return []
  }
}

// Dashboard Statistics
export const getDashboardStats = async () => {
  try {
    const [applications, events, donations, students, boardMembers] = await Promise.all([
      getApplications(),
      getEvents(),
      getDonations(),
      getStudents(),
      getBoardMembers(),
    ])

    const totalDonations = donations
      .filter((donation) => donation.payment_status === 'completed')
      .reduce((sum, donation) => sum + donation.amount, 0)

    const pendingApplications = applications.filter((application) => application.status === 'pending').length
    const upcomingEvents = events.filter(
      (event) => new Date(event.event_date) >= new Date() && event.status === 'upcoming'
    ).length

    return {
      totalApplications: applications.length,
      pendingApplications,
      totalStudents: students.length,
      upcomingEvents,
      totalDonations,
      totalBoardMembers: boardMembers.length,
      applicationsByStatus: {
        pending: applications.filter((application) => application.status === 'pending').length,
        review: applications.filter((application) => application.status === 'review').length,
        admitted: applications.filter((application) => application.status === 'admitted').length,
        rejected: applications.filter((application) => application.status === 'rejected').length,
        waitlist: applications.filter((application) => application.status === 'waitlist').length,
      },
    }
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return mockDashboardStats
  }
}

// REB Library Books Integration
export const getRebBooks = async () => {
  try {
    const snapshot = await getDocs(rebBooksCollection)
    if (!snapshot.empty) {
      return snapshot.docs.map((d) => withId(d.id, d.data() as any))
    }
  } catch (error) {
    console.warn('Error fetching REB books from Firestore, falling back to local dataset:', error)
  }
  // Fallback to local verified dataset
  const localData = await import('@/data/rebBooks.json')
  return localData.default || []
}

export const getRebBookById = async (id: string) => {
  try {
    const docRef = doc(db, 'reb_books', id)
    const snapshot = await getDoc(docRef)
    if (snapshot.exists()) {
      return withId(snapshot.id, snapshot.data() as any)
    }
  } catch (error) {
    console.warn(`Error fetching REB book ${id} from Firestore:`, error)
  }
  const localData = await import('@/data/rebBooks.json')
  return (localData.default || []).find((b: any) => b.id === id || String(b.reb_id) === id)
}

export const syncRebBooksToFirestore = async (onProgress?: (synced: number, total: number) => void) => {
  const localBooks = (await import('@/data/rebBooks.json')).default || []
  const taxonomyData = (await import('@/data/rebTaxonomy.json')).default || {}
  
  const CHUNK_SIZE = 150
  let totalSynced = 0

  for (let i = 0; i < localBooks.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db)
    const chunk = localBooks.slice(i, i + CHUNK_SIZE)
    
    chunk.forEach((book: any) => {
      const docRef = doc(db, 'reb_books', book.id)
      batch.set(docRef, removeUndefined({
        ...book,
        is_active: true,
        updatedAt: new Date().toISOString(),
      }), { merge: true })
    })

    await batch.commit()
    totalSynced += chunk.length
    if (onProgress) {
      onProgress(totalSynced, localBooks.length)
    }
  }

  // Also sync taxonomy
  const metaDocRef = doc(db, 'reb_metadata', 'taxonomy')
  await setDoc(metaDocRef, removeUndefined({
    ...taxonomyData,
    last_synced_at: new Date().toISOString(),
    total_books: localBooks.length,
  }), { merge: true })

  return { total: totalSynced }
}

// Library Books CRUD (SuperAdmin protected)
export const createLibraryBook = async (book: Omit<LibraryBookItem, 'id'> & { id?: string }) => {
  try {
    const id = book.id?.trim() || `nss-book-${Date.now()}`
    const docRef = doc(db, 'reb_books', id)
    const timestamp = nowIso()
    const document = removeUndefined({
      ...book,
      id,
      is_active: book.is_active ?? true,
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    await setDoc(docRef, document, { merge: true })
    return withId(id, document) as unknown as LibraryBookItem
  } catch (error) {
    console.error('Error creating library book:', error)
    throw error
  }
}

export const updateLibraryBook = async (id: string, updates: Partial<LibraryBookItem>) => {
  try {
    const docRef = doc(db, 'reb_books', id)
    const payload = removeUndefined({
      ...updates,
      updatedAt: nowIso(),
    })
    await updateDoc(docRef, payload)
    const snapshot = await getDoc(docRef)
    return withId(snapshot.id, snapshot.data()) as unknown as LibraryBookItem
  } catch (error) {
    console.error(`Error updating library book ${id}:`, error)
    throw error
  }
}

export const deleteLibraryBook = async (id: string) => {
  try {
    await deleteDoc(doc(db, 'reb_books', id))
    return { success: true, id }
  } catch (error) {
    console.error(`Error deleting library book ${id}:`, error)
    throw error
  }
}

// Library Readers, Reservations & Access Collections
const libraryReadersCollection = collection(db, 'library_readers')
const libraryOtpCollection = collection(db, 'library_otp_requests')
const readingProgressCollection = collection(db, 'reading_progress')
const libraryBookmarksCollection = collection(db, 'library_bookmarks')
const libraryNotesCollection = collection(db, 'library_notes')
const libraryReservationsCollection = collection(db, 'library_reservations')
const libraryRequestsCollection = collection(db, 'library_requests')

export const getLibraryReaders = async (): Promise<LibraryReaderProfile[]> => {
  try {
    const [readersSnap, profilesSnap, progressSnap, bookmarksSnap] = await Promise.all([
      getDocs(libraryReadersCollection).catch((err) => {
        console.warn('Notice querying libraryReadersCollection:', err)
        return { empty: true, docs: [] } as any
      }),
      getDocs(accessProfilesCollection).catch((err) => {
        console.warn('Notice querying accessProfilesCollection:', err)
        return { empty: true, docs: [] } as any
      }),
      getDocs(readingProgressCollection).catch((err) => {
        console.warn('Notice querying readingProgressCollection:', err)
        return { empty: true, docs: [] } as any
      }),
      getDocs(libraryBookmarksCollection).catch((err) => {
        console.warn('Notice querying libraryBookmarksCollection:', err)
        return { empty: true, docs: [] } as any
      }),
    ])

    const progressList: any[] = !progressSnap.empty ? progressSnap.docs.map((d: any) => withId(d.id, d.data())) : []
    const bookmarksList: any[] = !bookmarksSnap.empty ? bookmarksSnap.docs.map((d: any) => withId(d.id, d.data())) : []

    const readersMap = new Map<string, LibraryReaderProfile>()

    // 1. Ingest explicit library reader documents (created via digital library portal)
    if (!readersSnap.empty) {
      readersSnap.docs.forEach((d: any) => {
        const item = withId(d.id, d.data()) as unknown as LibraryReaderProfile
        const emailKey = item.email ? item.email.trim().toLowerCase() : item.id
        readersMap.set(emailKey, {
          ...item,
          accountType: item.accountType || (item.role && item.role !== 'Guest' ? 'system_user' : 'library_reader'),
        })
      })
    }

    // 2. Ingest school system accounts from access_profiles (e.g., Applicants, Students, Teachers, Staff)
    if (!profilesSnap.empty) {
      profilesSnap.docs.forEach((d: any) => {
        const prof = d.data() as any
        const emailKey = (prof.email || '').trim().toLowerCase() || d.id
        const isSystemUser = prof.role && prof.role !== 'Guest'

        if (!readersMap.has(emailKey)) {
          readersMap.set(emailKey, {
            id: d.id,
            uid: d.id,
            email: prof.email || '',
            fullName: prof.displayName || prof.fullName || (prof.email ? prof.email.split('@')[0] : 'School User'),
            role: prof.role || 'Guest',
            grade: prof.role === 'Student' ? 'Enrolled Student' : prof.role || 'Verified User',
            verified: true,
            verifiedAt: prof.created_at || nowIso(),
            totalBooksRead: 0,
            totalReadingMinutes: 0,
            activeBookmarks: 0,
            accountType: isSystemUser ? 'system_user' : 'library_reader',
            created_at: prof.created_at || nowIso(),
            updated_at: prof.updated_at || nowIso(),
          })
        } else {
          const existing = readersMap.get(emailKey)!
          if (isSystemUser) {
            existing.accountType = 'system_user'
            if (prof.role) existing.role = prof.role
          }
        }
      })
    }

    // 3. Match real-time Firestore reading activity per user
    const finalReaders: LibraryReaderProfile[] = []

    for (const reader of readersMap.values()) {
      const emailLower = (reader.email || '').trim().toLowerCase()
      const uid = (reader.uid || reader.id || '').trim().toLowerCase()

      // Match reading progress records strictly to this user
      const userProgress = progressList.filter((p) => {
        const pUserId = (p.userId || '').toString().trim().toLowerCase()
        return (uid && pUserId === uid) || (emailLower && pUserId === emailLower)
      })

      // Match bookmark records strictly to this user
      const userBookmarks = bookmarksList.filter((b) => {
        const bUserId = (b.userId || '').toString().trim().toLowerCase()
        return (uid && bUserId === uid) || (emailLower && bUserId === emailLower)
      })

      // Sort user progress descending by updatedAt or lastReadDate
      userProgress.sort((a, b) => {
        const dateA = new Date(a.updatedAt || a.lastReadDate || 0).getTime()
        const dateB = new Date(b.updatedAt || b.lastReadDate || 0).getTime()
        return dateB - dateA
      })

      const completedBooks = userProgress.filter(
        (p) => (p.progressPercent && p.progressPercent >= 100) || (p.totalPages && p.currentPage >= p.totalPages)
      ).length

      const totalMinutes = Math.round(
        userProgress.reduce((sum, p) => {
          const minutes = Number(p.readingMinutes) || (p.currentPage ? Math.round(p.currentPage * 1.5) : 0)
          return sum + minutes
        }, 0)
      )

      const activeBookmarksCount = userBookmarks.length
      const hasLibraryActivity = userProgress.length > 0 || completedBooks > 0 || totalMinutes > 0 || activeBookmarksCount > 0
      const lastRead = userProgress.length > 0 ? userProgress[0] : null

      finalReaders.push({
        ...reader,
        totalBooksRead: completedBooks,
        totalReadingMinutes: totalMinutes,
        activeBookmarks: activeBookmarksCount,
        isLibraryActive: hasLibraryActivity,
        lastReadBookId: lastRead ? (lastRead.resourceId || lastRead.id) : undefined,
        lastReadBookTitle: lastRead ? (lastRead.resourceTitle || lastRead.title) : undefined,
        lastReadAt: lastRead ? (lastRead.updatedAt || lastRead.lastReadDate) : undefined,
      })
    }

    // Sort: Active readers first, then recent registrations
    finalReaders.sort((a, b) => {
      if (a.isLibraryActive && !b.isLibraryActive) return -1
      if (!a.isLibraryActive && b.isLibraryActive) return 1
      return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    })

    return finalReaders
  } catch (error) {
    console.warn('Error fetching library readers from Firestore:', error)
    return []
  }
}

export const sendBrevoLibraryEmail = async ({
  type,
  email,
  name,
  code,
}: {
  type: 'otp' | 'welcome'
  email: string
  name: string
  code?: string
}) => {
  try {
    const response = await fetch('/api/library-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, email, name, code }),
    })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok || !payload?.ok) {
      throw new Error(payload?.error || 'The verification email could not be sent. Please try again shortly.')
    }
    return payload
  } catch (error) {
    console.error('Error sending library email:', error)
    throw error instanceof Error ? error : new Error('The verification email could not be sent.')
  }
}

export const requestLibraryOtp = async (email: string, fullName: string, grade?: string) => {
  const normalizedEmail = email.trim().toLowerCase()
  const code = Math.floor(100000 + Math.random() * 900000).toString()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString()
  const timestamp = nowIso()

  // Do not persist a usable code until Brevo has accepted the email. This prevents
  // the registration screen from claiming that a code was sent when delivery failed.
  await sendBrevoLibraryEmail({
    type: 'otp',
    email: normalizedEmail,
    name: fullName,
    code,
  })

  const otpDocRef = doc(libraryOtpCollection, normalizedEmail)
  await setDoc(otpDocRef, removeUndefined({
    email: normalizedEmail,
    code,
    fullName,
    grade,
    expiresAt,
    used: false,
    createdAt: timestamp,
  }))

  return { success: true, email: normalizedEmail }
}

export const verifyLibraryOtpAndRegister = async ({
  email,
  code,
  fullName,
  grade,
  uid,
}: {
  email: string
  code: string
  fullName: string
  grade?: string
  uid?: string
}) => {
  const normalizedEmail = email.trim().toLowerCase()
  const otpDocRef = doc(libraryOtpCollection, normalizedEmail)
  const otpSnapshot = await getDoc(otpDocRef)

  if (!otpSnapshot.exists()) {
    throw new Error('No verification code found for this email. Please request a new code.')
  }

  const otpData = otpSnapshot.data() as LibraryVerificationOtp
  if (otpData.used) {
    throw new Error('This verification code has already been used.')
  }

  if (new Date(otpData.expiresAt).getTime() < Date.now()) {
    throw new Error('Verification code has expired. Please request a new one.')
  }

  if (otpData.code !== code.trim()) {
    throw new Error('Invalid verification code. Please check your email.')
  }

  // Mark OTP as used
  await updateDoc(otpDocRef, { used: true })

  // Register Reader Profile
  const readerId = uid || `reader-${Date.now()}`
  const timestamp = nowIso()
  const readerDoc: LibraryReaderProfile = {
    id: readerId,
    uid: readerId,
    email: normalizedEmail,
    fullName: fullName || otpData.fullName || 'NSS Reader',
    role: 'Student',
    grade: grade || otpData.grade || 'Senior 1',
    verified: true,
    verifiedAt: timestamp,
    totalBooksRead: 0,
    totalReadingMinutes: 0,
    activeBookmarks: 0,
    created_at: timestamp,
    updated_at: timestamp,
  }

  await setDoc(doc(libraryReadersCollection, readerId), removeUndefined(readerDoc), { merge: true })

  // Ensure access profile in Firestore with role 'Guest' (library reader)
  try {
    const accessProfileRef = doc(accessProfilesCollection, readerId)
    const existingSnap = await getDoc(accessProfileRef)
    if (!existingSnap.exists()) {
      await setDoc(
        accessProfileRef,
        removeUndefined({
          email: normalizedEmail,
          displayName: fullName || otpData.fullName,
          fullName: fullName || otpData.fullName,
          role: 'Guest',
          permissions: rolePermissions.Guest,
          status: 'active',
          department: 'Digital Library',
        }),
        { merge: true }
      )
    }
  } catch (profErr) {
    console.warn('Notice setting access profile for library reader:', profErr)
  }

  // A welcome email is helpful but must not roll a completed, verified account
  // back into an apparent failure after its code has already been consumed.
  try {
    await sendBrevoLibraryEmail({
      type: 'welcome',
      email: normalizedEmail,
      name: fullName || otpData.fullName,
    })
  } catch (error) {
    console.warn('Reader account created but welcome email was not delivered:', error)
  }

  return readerDoc
}

// ==========================================
// REAL-TIME USER READING PROGRESS IN FIRESTORE
// ==========================================
export const saveReadingProgressFirestore = async (item: any, userId?: string) => {
  try {
    const userKey = userId || 'local_reader'
    const docId = `${userKey}_${item.resourceId}`
    const docRef = doc(readingProgressCollection, docId)
    const timestamp = nowIso()
    await setDoc(
      docRef,
      removeUndefined({
        ...item,
        userId: userKey,
        updatedAt: timestamp,
        lastReadDate: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      }),
      { merge: true }
    )
  } catch (err) {
    console.warn('Notice saving reading progress to Firestore:', err)
  }
}

export const getUserReadingProgressFirestore = async (userId?: string) => {
  try {
    const userKey = userId || 'local_reader'
    const q = query(readingProgressCollection, where('userId', '==', userKey))
    const snapshot = await getDocs(q)
    if (!snapshot.empty) {
      return snapshot.docs.map((d) => withId(d.id, d.data()))
    }
  } catch (error) {
    console.warn('Notice fetching reading progress from Firestore:', error)
  }
  return []
}

// ==========================================
// REAL-TIME LIBRARY BOOKMARKS IN FIRESTORE
// ==========================================
export const saveLibraryBookmarkFirestore = async (bookmark: any, userId?: string) => {
  try {
    const docRef = doc(libraryBookmarksCollection)
    const timestamp = nowIso()
    const bm = {
      ...bookmark,
      id: docRef.id,
      createdAt: timestamp.split('T')[0],
      userId: userId || 'local_reader',
      createdAtIso: timestamp,
    }
    await setDoc(docRef, removeUndefined(bm))
    return bm
  } catch (err) {
    console.warn('Notice saving bookmark to Firestore:', err)
    return { ...bookmark, id: `bm-${Date.now()}`, createdAt: new Date().toISOString().split('T')[0] }
  }
}

export const getUserLibraryBookmarksFirestore = async (userId?: string) => {
  try {
    const userKey = userId || 'local_reader'
    const q = query(libraryBookmarksCollection, where('userId', '==', userKey))
    const snapshot = await getDocs(q)
    if (!snapshot.empty) {
      return snapshot.docs.map((d) => withId(d.id, d.data()))
    }
  } catch (error) {
    console.warn('Notice fetching bookmarks from Firestore:', error)
  }
  return []
}

export const deleteLibraryBookmarkFirestore = async (bookmarkId: string) => {
  try {
    await deleteDoc(doc(libraryBookmarksCollection, bookmarkId))
    return { success: true }
  } catch (error) {
    console.error('Error deleting bookmark from Firestore:', error)
    throw error
  }
}

// ==========================================
// REAL-TIME PRIVATE STUDY NOTES IN FIRESTORE
// ==========================================
export const saveLibraryNoteFirestore = async (note: any, userId?: string) => {
  try {
    const docRef = doc(libraryNotesCollection)
    const timestamp = nowIso()
    const savedNote = {
      ...note,
      id: docRef.id,
      createdAt: timestamp.split('T')[0],
      userId: userId || 'local_reader',
      createdAtIso: timestamp,
    }
    await setDoc(docRef, removeUndefined(savedNote))
    return savedNote
  } catch (err) {
    console.warn('Notice saving note to Firestore:', err)
    return { ...note, id: `note-${Date.now()}`, createdAt: new Date().toISOString().split('T')[0] }
  }
}

export const getUserLibraryNotesFirestore = async (userId?: string) => {
  try {
    const userKey = userId || 'local_reader'
    const q = query(libraryNotesCollection, where('userId', '==', userKey))
    const snapshot = await getDocs(q)
    if (!snapshot.empty) {
      return snapshot.docs.map((d) => withId(d.id, d.data()))
    }
  } catch (error) {
    console.warn('Notice fetching notes from Firestore:', error)
  }
  return []
}

export const deleteLibraryNoteFirestore = async (noteId: string) => {
  try {
    await deleteDoc(doc(libraryNotesCollection, noteId))
    return { success: true }
  } catch (error) {
    console.error('Error deleting note from Firestore:', error)
    throw error
  }
}

// ==========================================
// REAL-TIME PHYSICAL BOOK RESERVATIONS IN FIRESTORE
// ==========================================
export const createBookReservationFirestore = async (
  reservation: any,
  userId?: string
) => {
  try {
    const docRef = doc(libraryReservationsCollection)
    const timestamp = nowIso()
    const newReservation = {
      ...reservation,
      id: docRef.id,
      reservedAt: timestamp.split('T')[0],
      status: 'ready_for_pickup',
      userId: userId || reservation.studentId || 'local_reader',
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    await setDoc(docRef, removeUndefined(newReservation))
    return newReservation
  } catch (err) {
    console.warn('Notice saving reservation to Firestore:', err)
    return {
      ...reservation,
      id: `res-${Date.now()}`,
      reservedAt: new Date().toISOString().split('T')[0],
      status: 'ready_for_pickup',
    }
  }
}

export const getLibraryReservationsFirestore = async (userId?: string) => {
  try {
    const snapshot = await getDocs(libraryReservationsCollection)
    if (!snapshot.empty) {
      const list = snapshot.docs.map((d) => withId(d.id, d.data()))
      return userId ? list.filter((r: any) => r.userId === userId || r.studentId === userId) : list
    }
  } catch (error) {
    console.warn('Notice fetching library reservations from Firestore:', error)
  }
  return []
}

export const updateBookReservationStatusFirestore = async (
  reservationId: string,
  status: string
) => {
  try {
    const docRef = doc(libraryReservationsCollection, reservationId)
    await updateDoc(docRef, { status, updatedAt: nowIso() })
    return { success: true, id: reservationId, status }
  } catch (error) {
    console.error('Error updating reservation status:', error)
    throw error
  }
}

// ==========================================
// REAL-TIME RESOURCE REQUESTS IN FIRESTORE
// ==========================================
export const createBookRequestFirestore = async (request: {
  title: string
  subject: string
  level?: string
  reason?: string
  studentName: string
  userEmail?: string
}) => {
  try {
    const docRef = doc(libraryRequestsCollection)
    const timestamp = nowIso()
    const newReq = {
      id: docRef.id,
      ...request,
      requestedAt: timestamp.split('T')[0],
      createdAt: timestamp,
      status: 'under_review',
    }
    await setDoc(docRef, removeUndefined(newReq))
    return newReq
  } catch (err) {
    console.warn('Notice saving book request to Firestore:', err)
    return { id: `req-${Date.now()}`, ...request, requestedAt: new Date().toISOString().split('T')[0], status: 'under_review' }
  }
}

export const getLibraryRequestsFirestore = async () => {
  try {
    const snapshot = await getDocs(libraryRequestsCollection)
    if (!snapshot.empty) {
      return snapshot.docs.map((d) => withId(d.id, d.data()))
    }
  } catch (error) {
    console.warn('Notice fetching library requests from Firestore:', error)
  }
  return []
}
