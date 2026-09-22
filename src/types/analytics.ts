export const ANALYTICS_EVENT_NAMES = [
  'page_view',
  'section_view',
  'button_click',
  'navigation_click',
  'application_started',
  'library_search',
  'book_opened',
  'testimonial_submitted',
  'feedback_submitted',
  'comment_submitted',
  'campus_facility_opened',
  'contact_clicked',
  'page_engagement',
] as const

export type AnalyticsEventName = typeof ANALYTICS_EVENT_NAMES[number]
export type AnalyticsDevice = 'mobile' | 'tablet' | 'desktop' | 'other'

export type AnalyticsEvent = {
  id: string
  event_name: AnalyticsEventName
  page_path: string
  event_date: string
  event_hour: number
  occurred_at: string
  session_id: string
  visitor_id: string
  visitor_type: 'new' | 'returning'
  referrer_source: string
  country?: string
  device: AnalyticsDevice
  browser: string
  section_id?: string
  button_id?: string
  category?: string
  content_type?: string
  engagement_seconds?: number
  result_count?: number
}

export type AnalyticsRange = 'today' | '7d' | '30d' | '90d' | 'year'
