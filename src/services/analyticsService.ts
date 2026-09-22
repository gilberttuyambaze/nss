import { collection, getDocs, orderBy, query, where } from 'firebase/firestore'
import { db } from '@/firebase'
import type { AnalyticsEvent, AnalyticsRange } from '@/types/analytics'

const eventsCollection = collection(db, 'analytics_events')

export function rangeStart(range: AnalyticsRange, now = new Date()) {
  const start = new Date(now)
  if (range === 'today') start.setHours(0, 0, 0, 0)
  else if (range === '7d') start.setDate(start.getDate() - 6)
  else if (range === '30d') start.setDate(start.getDate() - 29)
  else if (range === '90d') start.setDate(start.getDate() - 89)
  else {
    start.setMonth(0, 1)
    start.setHours(0, 0, 0, 0)
  }
  return start.toISOString().slice(0, 10)
}

/** Admin-only read, enforced again by Firestore rules. */
export async function getAnalyticsEvents(range: AnalyticsRange): Promise<AnalyticsEvent[]> {
  const snapshot = await getDocs(query(
    eventsCollection,
    where('event_date', '>=', rangeStart(range)),
    orderBy('event_date', 'asc'),
  ))
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() } as AnalyticsEvent))
}
