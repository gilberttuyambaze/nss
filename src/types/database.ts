export interface Student {
  id: string
  student_id: string
  first_name: string
  last_name: string
  date_of_birth: string
  gender: 'male' | 'female' | 'other'
  phone?: string
  email?: string
  address: string
  status: 'active' | 'inactive' | 'graduated' | 'transferred'
  created_at: string
  updated_at: string
}

export interface Application {
  id: string
  application_id: string
  first_name: string
  last_name: string
  date_of_birth: string
  gender: string
  phone?: string
  email?: string
  address: string
  guardian_name: string
  guardian_relationship: string
  guardian_phone: string
  guardian_email?: string
  guardian_occupation?: string
  emergency_contact?: string
  urubuto_id?: string
  sdms_code?: string
  report_link?: string
  report_file_name?: string
  previous_school: string
  applying_grade: string
  academic_year: string
  preferred_subjects?: string
  achievements?: string
  motivation: string
  status: 'pending' | 'review' | 'admitted' | 'rejected' | 'waitlist'
  score: number
  admin_notes?: string
  communication_notes?: string
  decision_notes?: string
  applicant_invite_id?: string
  applicant_signup_url?: string
  assigned_to?: string
  last_contacted_at?: string
  last_contacted_by?: string
  reviewed_by?: string
  reviewed_at?: string
  created_at: string
  updated_at: string
}

export interface Event {
  id: string
  title: string
  description?: string
  event_date: string
  start_time?: string
  end_time?: string
  location?: string
  category: 'academic' | 'sports' | 'cultural' | 'meeting' | 'ceremony' | 'other'
  max_attendees?: number
  current_attendees: number
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
  image_url?: string
  media_gallery?: ContentMediaItem[]
  created_by?: string
  created_at: string
  updated_at: string
}

export interface Donation {
  id: string
  donor_name: string
  donor_email?: string
  donor_phone?: string
  amount: number
  currency: string
  donation_type: 'general' | 'scholarship' | 'equipment' | 'infrastructure' | 'other'
  payment_method?: string
  payment_provider?: 'flutterwave' | 'mtn_momo' | 'bank_transfer' | 'cash' | 'other'
  payment_link?: string
  payment_reference?: string
  receipt_url?: string
  receipt_path?: string
  payment_status: 'pending' | 'completed' | 'failed' | 'expired' | 'cancelled' | 'refunded'
  provider_reference?: string
  provider_transaction_id?: string
  failure_reason?: string
  paid_at?: string
  message?: string
  is_anonymous: boolean
  created_at: string
  updated_at: string
}

export interface NewsletterSubscriber {
  id: string
  email: string
  source: 'footer' | 'events'
  source_label: 'Homepage Footer' | 'Events Page'
  sources?: Array<'footer' | 'events'>
  status?: 'subscribed' | 'unsubscribed'
  unsubscribed_at?: string | null
  created_at: string
  updated_at: string
}

export interface PublicAiAssistantSettings {
  id: string
  enabled: boolean
  hidden_message?: string
  active_model?: 'groq' | 'openrouter'
  groq_enabled?: boolean
  openrouter_enabled?: boolean
  provider_failure_reported_at?: string | null
  updated_at: string
  updated_by?: string
  updated_by_role?: string
}

export interface PublicAiConversationSummary {
  id: string
  session_id: string
  visitor_name: string
  visitor_email: string
  visitor_uid?: string
  visitor_role?: string
  visitor_is_ghost?: boolean
  source_page: string
  message_count: number
  user_questions?: string[]
  last_user_message?: string
  last_assistant_message?: string
  summary: string
  status: 'active' | 'closed'
  started_at: string
  created_at: string
  updated_at: string
}

export interface ContentMediaItem {
  id: string
  type: 'image' | 'video'
  source: 'upload' | 'link' | 'google_drive'
  url: string
  preview_url?: string
  title?: string
  file_name?: string
  mime_type?: string
  storage_path?: string
}

export interface ContentPost {
  id: string
  title: string
  slug: string
  type: 'news' | 'blog' | 'announcement'
  status: 'draft' | 'review' | 'published'
  excerpt?: string
  body: string
  featured_image?: string
  media_gallery?: ContentMediaItem[]
  author_name?: string
  published_at?: string
  created_at: string
  updated_at: string
}

export interface SchoolSubject {
  id: string
  name: string
  code: string
  department: string
  created_at: string
  updated_at: string
}

export interface SchoolDayStructure {
  id: string
  label: string
  start_time: string
  end_time: string
  period_length_minutes: number
  periods_per_day: number
  morning_break_start?: string
  morning_break_end?: string
  lunch_start?: string
  lunch_end?: string
  working_days: string[]
  created_at: string
  updated_at: string
}

export interface TimetableSubjectRequirement {
  id: string
  class_id: string
  class_name: string
  subject_id: string
  subject_name: string
  priority: 'core' | 'light'
  period_pattern: 'single' | 'double' | 'triple'
  weekly_periods: number
  preferred_session: 'morning' | 'afternoon' | 'any'
  assigned_teacher_user_id?: string
  assigned_teacher_name?: string
  academic_year: string
  term: string
  created_at: string
  updated_at: string
}

export interface TeacherTimetableSetting {
  id: string
  teacher_user_id: string
  teacher_name: string
  subjects_can_teach?: string[]
  max_classes?: number
  max_periods_per_day: number
  min_periods_per_week?: number
  available_days?: string[]
  created_at: string
  updated_at: string
}

export interface TimetableEntry {
  id: string
  class_id: string
  class_name: string
  day: string
  period_number: number
  subject_id: string
  subject_name: string
  teacher_user_id: string
  teacher_name: string
  academic_year: string
  term: string
  sequence_group?: string
  generated_by?: string
  generated_at?: string
  created_at: string
  updated_at: string
}

export interface TimetableDraft {
  id: string
  academic_year: string
  term: string
  status: 'pending_approval' | 'approved'
  generation_mode: 'rules' | 'ai'
  generated_by: string
  generated_at: string
  approved_by?: string
  approved_at?: string
  conflict_notes: string[]
  ai_notes?: string[]
  entries: Array<Omit<TimetableEntry, 'id' | 'created_at' | 'updated_at'>>
  created_at: string
  updated_at: string
}

export interface ClassTeacherAssignment {
  id: string
  class_id: string
  teacher_user_id: string
  teacher_name: string
  subject_id: string
  subject_name: string
  academic_year: string
  term: string
  can_invite_students: boolean
  can_invite_parents: boolean
  can_change_class: boolean
  created_at: string
  updated_at: string
}

export interface LearningResource {
  id: string
  class_id: string
  subject_id?: string
  subject_name?: string
  teacher_user_id: string
  teacher_name: string
  type: 'assignment' | 'exercise' | 'holiday_package' | 'notes' | 'material'
  title: string
  description: string
  attachment_url?: string
  due_date?: string
  created_at: string
  updated_at: string
}

export interface StudentMark {
  id: string
  class_id: string
  student_id: string
  student_name: string
  subject_id: string
  subject_name: string
  teacher_user_id: string
  teacher_name: string
  score: number
  max_score: number
  term: string
  academic_year: string
  comment?: string
  created_at: string
  updated_at: string
}

export interface MarkComment {
  id: string
  mark_id: string
  student_id: string
  student_name: string
  message: string
  created_at: string
}

export interface ChatThread {
  id: string
  class_id: string
  type: 'common' | 'private_subject'
  title: string
  subject_id?: string
  subject_name?: string
  student_id?: string
  teacher_user_id?: string
  created_at: string
  updated_at: string
}

export interface ChatMessage {
  id: string
  thread_id: string
  sender_uid: string
  sender_name: string
  sender_role: string
  message: string
  is_ghost?: boolean
  created_at: string
}

export interface DisciplineCase {
  id: string
  class_id?: string
  student_id: string
  student_name: string
  title: string
  summary: string
  status: 'warning' | 'monitoring' | 'resolved'
  staff_comment?: string
  created_at: string
  updated_at: string
}

export interface ActivityLog {
  id: string
  action: string
  actor_uid?: string
  actor_name: string
  actor_role?: string
  target_type: string
  target_id: string
  summary: string
  created_at: string
}

export interface BoardMember {
  id: string
  full_name: string
  position: string
  category: 'teacher' | 'leader' | 'parent'
  bio?: string
  profile_image?: string
  email?: string
  phone?: string
  qualifications?: string
  experience_years?: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AdminUser {
  id: string
  email: string
  full_name: string
  role: 'super_admin' | 'admin' | 'staff' | 'teacher'
  permissions: string[]
  is_active: boolean
  last_login?: string
  created_at: string
  updated_at: string
}

export interface LibraryBookItem {
  id: string
  reb_id?: number
  title: string
  grade: string
  grade_level?: string
  level?: string
  subject: string
  category: string
  type: string
  author?: string
  publisher?: string
  year?: number | string
  isbn?: string
  code?: string
  description?: string
  downloadUrl: string
  coverImage?: string
  cover_url?: string
  fileType?: string
  pages?: number
  is_active?: boolean
  chapters?: Array<{
    id: string
    title: string
    pageNumber: number
    durationMinutes?: number
    summary?: string
  }>
  createdAt?: string
  updatedAt?: string
}

export interface LibraryReaderProfile {
  id: string
  uid: string
  email: string
  fullName: string
  role: string
  grade?: string
  verified: boolean
  verifiedAt?: string
  totalBooksRead: number
  totalReadingMinutes: number
  activeBookmarks: number
  accountType?: 'system_user' | 'library_reader'
  isLibraryActive?: boolean
  lastReadBookId?: string
  lastReadBookTitle?: string
  lastReadAt?: string
  created_at: string
  updated_at: string
}

export interface LibraryVerificationOtp {
  id: string
  email: string
  code: string
  fullName: string
  grade?: string
  expiresAt: string
  used: boolean
  createdAt: string
}

