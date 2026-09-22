/**
 * Analytics Dashboard — /system/analytics
 * ========================================
 * A Firestore-driven analytics dashboard for NSS admins.
 * Shows real aggregate data from: testimonials, feedback, applications,
 * events, library, donations, newsletter subscribers, and activity logs.
 *
 * This does NOT require an external analytics API key to work.
 * If Cloudflare Web Analytics is configured, a link to the CF dashboard is shown.
 */

import { useEffect, useMemo, useState } from 'react'
import {
  Users,
  BookOpen,
  MessageSquare,
  Star,
  TrendingUp,
  FileText,
  Mail,
  DollarSign,
  Calendar,
  Activity,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  Clock,
  Eye,
  BarChart3,
  Heart,
  Layers,
  Globe2,
  MonitorSmartphone,
  MousePointer2,
  Timer,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '../components/Card'
import {
  getApplications,
  getEvents,
  getDonations,
  getActivityLogs,
  getContentPosts,
} from '@/services/firestoreService'
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  where,
} from 'firebase/firestore'
import { db } from '../../firebase'
import { getAnalyticsEvents } from '@/services/analyticsService'
import type { AnalyticsEvent, AnalyticsRange } from '@/types/analytics'

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
interface AnalyticsSnapshot {
  // Testimonials
  testimonials_total: number
  testimonials_approved: number
  testimonials_pending: number
  testimonials_by_role: Record<string, number>
  // Feedback
  feedback_total: number
  feedback_pending: number
  feedback_resolved: number
  feedback_by_category: Record<string, number>
  // Comments
  comments_total: number
  comments_pending: number
  // Applications
  applications_total: number
  applications_pending: number
  applications_approved: number
  // Events
  events_total: number
  events_upcoming: number
  // Library readers
  library_readers: number
  // Donations
  donations_total: number
  donations_sum: number
  // Newsletter
  newsletter_total: number
  // Activity
  activity_today: number
  // Content
  content_published: number
  content_total: number
  // Last updated
  loaded_at: Date
}

const EMPTY_SNAPSHOT: AnalyticsSnapshot = {
  testimonials_total: 0,
  testimonials_approved: 0,
  testimonials_pending: 0,
  testimonials_by_role: {},
  feedback_total: 0,
  feedback_pending: 0,
  feedback_resolved: 0,
  feedback_by_category: {},
  comments_total: 0,
  comments_pending: 0,
  applications_total: 0,
  applications_pending: 0,
  applications_approved: 0,
  events_total: 0,
  events_upcoming: 0,
  library_readers: 0,
  donations_total: 0,
  donations_sum: 0,
  newsletter_total: 0,
  activity_today: 0,
  content_published: 0,
  content_total: 0,
  loaded_at: new Date(),
}

const FEEDBACK_CATEGORY_LABELS: Record<string, string> = {
  website: 'Website',
  academics: 'Academics',
  admissions: 'Admissions',
  library: 'Library',
  campus: 'Campus',
  student_life: 'Student Life',
  general: 'General',
  other: 'Other',
}

const ROLE_LABELS: Record<string, string> = {
  student: 'Students',
  alumni: 'Alumni',
  parent: 'Parents',
  teacher: 'Teachers',
  visitor: 'Visitors',
  other: 'Other',
}

// ─────────────────────────────────────────────────────────────────────────────
// Data fetcher
// ─────────────────────────────────────────────────────────────────────────────
async function loadSnapshot(): Promise<AnalyticsSnapshot> {
  const now = new Date()
  const todayStart = new Date(now)
  todayStart.setHours(0, 0, 0, 0)
  const todayISO = todayStart.toISOString()

  const [
    testimonialSnap,
    commentSnap,
    feedbackSnap,
    readerSnap,
    newsletterSnap,
    applications,
    events,
    donations,
    activityLogs,
    contentPosts,
  ] = await Promise.all([
    getDocs(collection(db, 'testimonials')),
    getDocs(collection(db, 'comments')),
    getDocs(collection(db, 'feedback')),
    getDocs(collection(db, 'library_readers')),
    getDocs(collection(db, 'newsletter_subscribers')),
    getApplications().catch(() => []),
    getEvents().catch(() => []),
    getDonations().catch(() => []),
    getActivityLogs().catch(() => []),
    getContentPosts().catch(() => []),
  ])

  const testimonials = testimonialSnap.docs.map((d) => d.data())
  const comments = commentSnap.docs.map((d) => d.data())
  const feedback = feedbackSnap.docs.map((d) => d.data())

  // Testimonial breakdown
  const testimonials_by_role: Record<string, number> = {}
  let testimonials_approved = 0
  let testimonials_pending = 0
  for (const t of testimonials) {
    if (t.status === 'approved') testimonials_approved++
    if (t.status === 'pending') testimonials_pending++
    const r = (t.role as string) || 'other'
    testimonials_by_role[r] = (testimonials_by_role[r] || 0) + 1
  }

  // Feedback breakdown
  const feedback_by_category: Record<string, number> = {}
  let feedback_pending = 0
  let feedback_resolved = 0
  for (const f of feedback) {
    if (f.status === 'pending') feedback_pending++
    if (f.status === 'resolved') feedback_resolved++
    const c = (f.category as string) || 'other'
    feedback_by_category[c] = (feedback_by_category[c] || 0) + 1
  }

  const comments_pending = comments.filter((c) => c.status === 'pending').length

  // Applications
  const apps = applications as Array<{ status?: string }>
  const applications_pending = apps.filter((a) => a.status === 'pending').length
  const applications_approved = apps.filter((a) => a.status === 'approved').length

  // Events
  const evtList = events as Array<{ date?: string; startDate?: string }>
  const events_upcoming = evtList.filter((e) => {
    const d = e.date || e.startDate
    return d ? new Date(d) > now : false
  }).length

  // Donations
  const donList = donations as Array<{ amount?: number }>
  const donations_sum = donList.reduce((s, d) => s + (Number(d.amount) || 0), 0)

  // Activity today
  const actList = activityLogs as Array<{ created_at?: string; timestamp?: string }>
  const activity_today = actList.filter((a) => {
    const ts = a.created_at || a.timestamp
    return ts ? ts >= todayISO : false
  }).length

  // Content
  const contentList = contentPosts as Array<{ status?: string; published?: boolean }>
  const content_published = contentList.filter(
    (c) => c.status === 'published' || c.published === true
  ).length

  return {
    testimonials_total: testimonials.length,
    testimonials_approved,
    testimonials_pending,
    testimonials_by_role,
    feedback_total: feedback.length,
    feedback_pending,
    feedback_resolved,
    feedback_by_category,
    comments_total: comments.length,
    comments_pending,
    applications_total: apps.length,
    applications_pending,
    applications_approved,
    events_total: evtList.length,
    events_upcoming,
    library_readers: readerSnap.size,
    donations_total: donList.length,
    donations_sum,
    newsletter_total: newsletterSnap.size,
    activity_today,
    content_published,
    content_total: contentPosts.length,
    loaded_at: new Date(),
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Stat card
// ─────────────────────────────────────────────────────────────────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color = 'bg-slate-50 text-slate-600 border-slate-200',
  badge,
}: {
  icon: typeof Users
  label: string
  value: number | string
  sub?: string
  color?: string
  badge?: { text: string; color: string }
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${color}`}>
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
        {badge && (
          <span className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${badge.color}`}>
            {badge.text}
          </span>
        )}
      </div>
      <div>
        <p className="text-2xl font-extrabold text-slate-900 leading-none">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </p>
        <p className="text-xs font-semibold text-slate-600 mt-1">{label}</p>
        {sub && <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Mini bar chart
// ─────────────────────────────────────────────────────────────────────────────
function MiniBar({ label, value, max, color = 'bg-emerald-500' }: {
  label: string
  value: number
  max: number
  color?: string
}) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-slate-600 w-28 shrink-0 truncate">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-slate-100">
        <div
          className={`h-2 rounded-full ${color} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-bold text-slate-700 w-8 text-right">{value}</span>
    </div>
  )
}

const TRAFFIC_RANGES: Array<{ value: AnalyticsRange; label: string }> = [
  { value: 'today', label: 'Today' }, { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' }, { value: '90d', label: '90 days' }, { value: 'year', label: 'This year' },
]

const CHART_COLOURS = ['#00a859', '#2563eb', '#7c3aed', '#fbb000', '#db2777', '#0891b2']
const DEVICE_COLOURS = { desktop: '#2563eb', mobile: '#00a859', tablet: '#fbb000', other: '#7c3aed' }
const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const shortDay = (key: string) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(`${key}T12:00:00`))
const shortMonth = (key: string) => new Intl.DateTimeFormat('en', { month: 'short' }).format(new Date(`${key}-01T12:00:00`))

type TrafficPoint = {
  key: string
  label: string
  views: number
  visitors: number
  desktop: number
  mobile: number
  tablet: number
  other: number
}

function trafficTimeline(events: AnalyticsEvent[], range: AnalyticsRange): TrafficPoint[] {
  const isYear = range === 'year'
  const today = new Date()
  const keys: string[] = []
  if (isYear) {
    for (let month = 0; month <= today.getMonth(); month += 1) keys.push(`${today.getFullYear()}-${String(month + 1).padStart(2, '0')}`)
  } else {
    const days = range === 'today' ? 1 : Number.parseInt(range, 10)
    for (let offset = days - 1; offset >= 0; offset -= 1) {
      const date = new Date(today)
      date.setHours(12, 0, 0, 0)
      date.setDate(date.getDate() - offset)
      keys.push(dateKey(date))
    }
  }
  const visitorSets = new Map<string, Set<string>>()
  const series = new Map<string, TrafficPoint>(keys.map((key) => [key, {
    key,
    label: isYear ? shortMonth(key) : shortDay(key),
    views: 0,
    visitors: 0,
    desktop: 0,
    mobile: 0,
    tablet: 0,
    other: 0,
  }]))

  events.filter((event) => event.event_name === 'page_view').forEach((event) => {
    const key = isYear ? event.event_date.slice(0, 7) : event.event_date
    const point = series.get(key)
    if (!point) return
    point.views += 1
    point[event.device] += 1
    if (!visitorSets.has(key)) visitorSets.set(key, new Set())
    visitorSets.get(key)?.add(event.visitor_id)
  })
  series.forEach((point, key) => { point.visitors = visitorSets.get(key)?.size ?? 0 })
  return [...series.values()]
}

function aggregate(events: AnalyticsEvent[], field: keyof AnalyticsEvent, only?: AnalyticsEvent['event_name']) {
  const values = new Map<string, number>()
  events.filter((event) => !only || event.event_name === only).forEach((event) => {
    const key = String(event[field] || 'Unknown')
    values.set(key, (values.get(key) || 0) + 1)
  })
  return [...values.entries()].sort((a, b) => b[1] - a[1])
}

function TrafficAnalytics({ events, loading, range, onRange }: {
  events: AnalyticsEvent[]; loading: boolean; range: AnalyticsRange; onRange: (range: AnalyticsRange) => void
}) {
  const summary = useMemo(() => {
    const pageViews = events.filter((event) => event.event_name === 'page_view')
    const visitorIds = new Set(pageViews.map((event) => event.visitor_id))
    const returning = new Set(pageViews.filter((event) => event.visitor_type === 'returning').map((event) => event.visitor_id))
    const engagement = events.filter((event) => event.event_name === 'page_engagement' && typeof event.engagement_seconds === 'number')
    const averageEngagement = engagement.length ? Math.round(engagement.reduce((sum, event) => sum + (event.engagement_seconds || 0), 0) / engagement.length) : 0
    return { pageViews, visitors: visitorIds.size, returning: returning.size, averageEngagement }
  }, [events])
  const pages = aggregate(events, 'page_path', 'page_view').slice(0, 6)
  const sections = aggregate(events, 'section_id', 'section_view').filter(([name]) => name !== 'Unknown').slice(0, 6)
  const buttons = aggregate(events, 'button_id', 'button_click').filter(([name]) => name !== 'Unknown').slice(0, 6)
  const referrers = aggregate(events, 'referrer_source', 'page_view').slice(0, 6)
  const countries = aggregate(events, 'country', 'page_view').filter(([name]) => name !== 'Unknown').slice(0, 6)
  const devices = aggregate(events, 'device', 'page_view').slice(0, 4)
  const days = aggregate(events, 'event_date', 'page_view').slice(-8)
  const timeline = useMemo(() => trafficTimeline(events, range), [events, range])
  const sourceChart = referrers.map(([name, value], index) => ({ name, value, fill: CHART_COLOURS[index % CHART_COLOURS.length] }))
  const pageChart = pages.map(([name, views]) => ({ name, views }))
  const sourceTotal = sourceChart.reduce((total, item) => total + item.value, 0)
  const max = (items: Array<[string, number]>) => Math.max(...items.map(([, value]) => value), 1)

  return (
    <Card title="Visitor Traffic & Behaviour" description="First-party anonymous analytics collected only after a visitor accepts analytics. Engagement time is approximate active-visible time.">
      <div className="mb-6 flex flex-wrap gap-2" aria-label="Analytics time range">
        {TRAFFIC_RANGES.map((option) => <button key={option.value} type="button" onClick={() => onRange(option.value)} className={`min-h-9 rounded-full px-3 text-xs font-bold transition ${range === option.value ? 'bg-emerald-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-300'}`}>{option.label}</button>)}
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard icon={Users} label="Total Visitors" value={loading ? '—' : summary.visitors} color="bg-emerald-50 text-emerald-700 border-emerald-200" />
        <StatCard icon={Eye} label="Page Views" value={loading ? '—' : summary.pageViews.length} color="bg-blue-50 text-blue-700 border-blue-200" />
        <StatCard icon={Users} label="Returning Visitors" value={loading ? '—' : summary.returning} color="bg-violet-50 text-violet-700 border-violet-200" />
        <StatCard icon={Timer} label="Avg Engagement" value={loading ? '—' : summary.averageEngagement ? `${summary.averageEngagement}s` : '—'} sub="Approximate" color="bg-amber-50 text-amber-700 border-amber-200" />
        <StatCard icon={MousePointer2} label="Tracked Events" value={loading ? '—' : events.length} color="bg-slate-50 text-slate-700 border-slate-200" />
      </div>
      {!loading && events.length === 0 ? <p className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">No visitor data is available for this period yet. After the Firestore rules are deployed, new data appears when visitors choose “Accept analytics.”</p> : null}
      {loading ? <div className="mt-6 grid gap-5 lg:grid-cols-2">{[0, 1, 2, 3].map((item) => <div key={item} className="h-64 rounded-2xl bg-slate-100" />)}</div> : events.length > 0 ? <>
        <div className="mt-6 grid gap-5 xl:grid-cols-2">
          <AnalyticsChart title="Page views & visitors" subtitle="Time series for the selected period">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 12, right: 12, left: -18, bottom: 0 }}>
                <defs><linearGradient id="views-gradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} /><stop offset="100%" stopColor="#2563eb" stopOpacity={0.02} /></linearGradient></defs>
                <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} minTickGap={28} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="views" name="Page views" stroke="#2563eb" strokeWidth={2.5} fill="url(#views-gradient)" />
                <Area type="monotone" dataKey="visitors" name="Visitors" stroke="#00a859" strokeWidth={2.5} fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </AnalyticsChart>
          <AnalyticsChart title="Device activity" subtitle="Stacked page views by device type">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 12, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} minTickGap={28} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Area stackId="devices" type="monotone" dataKey="desktop" name="Desktop" stroke={DEVICE_COLOURS.desktop} fill={DEVICE_COLOURS.desktop} fillOpacity={0.7} />
                <Area stackId="devices" type="monotone" dataKey="mobile" name="Mobile" stroke={DEVICE_COLOURS.mobile} fill={DEVICE_COLOURS.mobile} fillOpacity={0.72} />
                <Area stackId="devices" type="monotone" dataKey="tablet" name="Tablet" stroke={DEVICE_COLOURS.tablet} fill={DEVICE_COLOURS.tablet} fillOpacity={0.75} />
                <Area stackId="devices" type="monotone" dataKey="other" name="Other" stroke={DEVICE_COLOURS.other} fill={DEVICE_COLOURS.other} fillOpacity={0.65} />
              </AreaChart>
            </ResponsiveContainer>
          </AnalyticsChart>
          <AnalyticsChart title="Most visited pages" subtitle="Top pages by page-view count">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pageChart} layout="vertical" margin={{ top: 4, right: 18, left: 20, bottom: 0 }}>
                <CartesianGrid horizontal={false} stroke="#e2e8f0" strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis type="category" dataKey="name" width={110} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }} />
                <Bar dataKey="views" name="Page views" radius={[0, 7, 7, 0]} fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </AnalyticsChart>
          <AnalyticsChart title="Traffic source share" subtitle="Percentage of page views by referrer">
            <div className="flex h-full flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative h-48 flex-1"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={sourceChart} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={3}>{sourceChart.map((item) => <Cell key={item.name} fill={item.fill} />)}</Pie><Tooltip contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }} /></PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><strong className="text-xl text-slate-900">{sourceTotal}</strong><span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">views</span></div></div>
              <ul className="grid flex-1 gap-2 text-xs">{sourceChart.map((item) => <li key={item.name} className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.fill }} />{item.name}</span><strong className="text-slate-800">{Math.round((item.value / Math.max(sourceTotal, 1)) * 100)}%</strong></li>)}</ul>
            </div>
          </AnalyticsChart>
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <MetricList icon={FileText} title="Most Visited Pages" items={pages} max={max(pages)} color="bg-blue-500" />
        <MetricList icon={Activity} title="Most Viewed Sections" items={sections} max={max(sections)} color="bg-emerald-500" />
        <MetricList icon={MousePointer2} title="Most Clicked Buttons" items={buttons} max={max(buttons)} color="bg-violet-500" />
        <MetricList icon={TrendingUp} title="Traffic Sources" items={referrers} max={max(referrers)} color="bg-amber-500" />
        <MetricList icon={Globe2} title="Approximate Visitor Geography" items={countries} max={max(countries)} color="bg-cyan-500" empty="Country data is unavailable from this host." />
        <MetricList icon={MonitorSmartphone} title="Device Breakdown" items={devices} max={max(devices)} color="bg-rose-500" />
        <MetricList icon={Calendar} title="Page Views by Day" items={days} max={max(days)} color="bg-indigo-500" />
        </div>
      </> : null}
    </Card>
  )
}

function AnalyticsChart({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return <section className="h-72 rounded-2xl border border-slate-200 bg-slate-50 p-5"><div className="mb-3"><h3 className="text-sm font-bold text-slate-800">{title}</h3><p className="mt-0.5 text-xs text-slate-500">{subtitle}</p></div><div className="h-[218px]">{children}</div></section>
}

function MetricList({ icon: Icon, title, items, max, color, empty = 'No data available for this period.' }: {
  icon: typeof Activity; title: string; items: Array<[string, number]>; max: number; color: string; empty?: string
}) {
  return <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5"><div className="mb-4 flex items-center gap-2"><Icon className="h-4 w-4 text-emerald-700" /><h3 className="text-sm font-bold text-slate-800">{title}</h3></div>{items.length ? <div className="space-y-3">{items.map(([label, value]) => <MiniBar key={label} label={label} value={value} max={max} color={color} />)}</div> : <p className="py-4 text-center text-xs text-slate-400">{empty}</p>}</div>
}

// ─────────────────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────────────────
export default function AnalyticsDashboard() {
  const [snap, setSnap] = useState<AnalyticsSnapshot | null>(null)
  const [trafficEvents, setTrafficEvents] = useState<AnalyticsEvent[]>([])
  const [range, setRange] = useState<AnalyticsRange>('30d')
  const [loading, setLoading] = useState(true)
  const cfProvider = import.meta.env.VITE_ANALYTICS_PROVIDER === 'cloudflare'
  const cfSiteId = import.meta.env.VITE_ANALYTICS_SITE_ID

  async function refresh() {
    setLoading(true)
    try {
      const [data, traffic] = await Promise.all([
        loadSnapshot(),
        getAnalyticsEvents(range).catch((error) => {
          // The operational dashboard stays useful while the event rules are
          // awaiting deployment or first-party traffic has not started yet.
          console.warn('Visitor analytics could not be read.', error)
          return [] as AnalyticsEvent[]
        }),
      ])
      setSnap(data)
      setTrafficEvents(traffic)
    } catch (err) {
      toast.error('Failed to load analytics data.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void refresh() }, [range])

  const s = snap ?? EMPTY_SNAPSHOT

  const feedbackMax = Math.max(...Object.values(s.feedback_by_category), 1)
  const roleMax = Math.max(...Object.values(s.testimonials_by_role), 1)

  const pendingActions =
    s.testimonials_pending + s.feedback_pending + s.comments_pending + s.applications_pending

  return (
    <div className="space-y-6">

      {/* ── Header card ── */}
      <Card
        title="Website Analytics & Engagement"
        description="Live Firestore-driven snapshot of platform activity. Data refreshes on page load."
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            {pendingActions > 0 && (
              <div className="flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-3 py-2">
                <Clock className="h-4 w-4 text-amber-600 shrink-0" />
                <p className="text-xs font-bold text-amber-800">
                  {pendingActions} pending action{pendingActions !== 1 ? 's' : ''} need review
                </p>
              </div>
            )}
            {pendingActions === 0 && !loading && (
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="h-4 w-4" />
                All queues clear
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {snap && (
              <span className="text-[11px] text-slate-400">
                Last updated: {snap.loaded_at.toLocaleTimeString()}
              </span>
            )}
            <Button
              size="sm"
              variant="outline"
              disabled={loading}
              onClick={refresh}
              className="rounded-full text-xs gap-1.5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* ── KPI grid ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={FileText}
            label="Total Applications"
            value={loading ? '—' : s.applications_total}
            sub={`${s.applications_approved} approved`}
            color="bg-blue-50 text-blue-700 border-blue-200"
            badge={s.applications_pending > 0
              ? { text: `${s.applications_pending} pending`, color: 'bg-amber-100 text-amber-800' }
              : undefined}
          />
          <StatCard
            icon={MessageSquare}
            label="Testimonials"
            value={loading ? '—' : s.testimonials_total}
            sub={`${s.testimonials_approved} published`}
            color="bg-emerald-50 text-emerald-700 border-emerald-200"
            badge={s.testimonials_pending > 0
              ? { text: `${s.testimonials_pending} pending`, color: 'bg-amber-100 text-amber-800' }
              : undefined}
          />
          <StatCard
            icon={Heart}
            label="Feedback Received"
            value={loading ? '—' : s.feedback_total}
            sub={`${s.feedback_resolved} resolved`}
            color="bg-rose-50 text-rose-700 border-rose-200"
            badge={s.feedback_pending > 0
              ? { text: `${s.feedback_pending} pending`, color: 'bg-amber-100 text-amber-800' }
              : undefined}
          />
          <StatCard
            icon={Layers}
            label="Comments"
            value={loading ? '—' : s.comments_total}
            sub={`${s.comments_pending} awaiting approval`}
            color="bg-violet-50 text-violet-700 border-violet-200"
          />
          <StatCard
            icon={BookOpen}
            label="Library Readers"
            value={loading ? '—' : s.library_readers}
            sub="Registered accounts"
            color="bg-teal-50 text-teal-700 border-teal-200"
          />
          <StatCard
            icon={Mail}
            label="Newsletter Subscribers"
            value={loading ? '—' : s.newsletter_total}
            sub="Opted-in contacts"
            color="bg-sky-50 text-sky-700 border-sky-200"
          />
          <StatCard
            icon={Calendar}
            label="Events"
            value={loading ? '—' : s.events_total}
            sub={`${s.events_upcoming} upcoming`}
            color="bg-purple-50 text-purple-700 border-purple-200"
          />
          <StatCard
            icon={DollarSign}
            label="Donations Received"
            value={loading ? '—' : s.donations_total}
            sub={`RWF ${s.donations_sum.toLocaleString()}`}
            color="bg-amber-50 text-amber-700 border-amber-200"
          />
          <StatCard
            icon={Layers}
            label="Content Posts"
            value={loading ? '—' : s.content_total}
            sub={`${s.content_published} published`}
            color="bg-indigo-50 text-indigo-700 border-indigo-200"
          />
          <StatCard
            icon={Activity}
            label="Activity Today"
            value={loading ? '—' : s.activity_today}
            sub="Admin actions logged"
            color="bg-slate-50 text-slate-700 border-slate-200"
          />
        </div>

        {/* ── Charts row ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Testimonials by role */}
          <div className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-800">Testimonials by Role</h3>
              <span className="ml-auto text-[11px] text-slate-400">{s.testimonials_total} total</span>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1,2,3].map((i) => <div key={i} className="h-4 bg-slate-200 rounded animate-pulse" />)}
              </div>
            ) : Object.keys(s.testimonials_by_role).length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No testimonials yet</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(s.testimonials_by_role)
                  .sort((a, b) => b[1] - a[1])
                  .map(([role, count]) => (
                    <MiniBar
                      key={role}
                      label={ROLE_LABELS[role] ?? role}
                      value={count}
                      max={roleMax}
                      color="bg-emerald-500"
                    />
                  ))}
              </div>
            )}
          </div>

          {/* Feedback by category */}
          <div className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="h-4 w-4 text-rose-500" />
              <h3 className="text-sm font-bold text-slate-800">Feedback by Category</h3>
              <span className="ml-auto text-[11px] text-slate-400">{s.feedback_total} total</span>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1,2,3,4].map((i) => <div key={i} className="h-4 bg-slate-200 rounded animate-pulse" />)}
              </div>
            ) : Object.keys(s.feedback_by_category).length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No feedback yet</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(s.feedback_by_category)
                  .sort((a, b) => b[1] - a[1])
                  .map(([cat, count]) => (
                    <MiniBar
                      key={cat}
                      label={FEEDBACK_CATEGORY_LABELS[cat] ?? cat}
                      value={count}
                      max={feedbackMax}
                      color="bg-rose-400"
                    />
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Funnel overview ── */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-[#f8fafc] p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-800">Admission Funnel</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Total Applications', value: s.applications_total, color: 'bg-blue-100 text-blue-800' },
              { label: 'Under Review', value: s.applications_pending, color: 'bg-amber-100 text-amber-800' },
              { label: 'Approved', value: s.applications_approved, color: 'bg-emerald-100 text-emerald-800' },
              { label: 'Rejected', value: s.applications_total - s.applications_approved - s.applications_pending, color: 'bg-red-100 text-red-700' },
            ].map((item) => (
              <div key={item.label} className={`rounded-full px-4 py-2 text-xs font-bold ${item.color}`}>
                {item.label}: {loading ? '—' : item.value}
              </div>
            ))}
          </div>
          {!loading && s.applications_total > 0 && (
            <div className="mt-4 h-3 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                style={{ width: `${Math.round((s.applications_approved / s.applications_total) * 100)}%` }}
                aria-label={`${Math.round((s.applications_approved / s.applications_total) * 100)}% approval rate`}
              />
            </div>
          )}
          {!loading && s.applications_total > 0 && (
            <p className="text-[11px] text-slate-500 mt-2">
              {Math.round((s.applications_approved / s.applications_total) * 100)}% approval rate
            </p>
          )}
        </div>
      </Card>

      <TrafficAnalytics events={trafficEvents} loading={loading} range={range} onRange={setRange} />

      {/* ── Pending action items ── */}
      <Card
        title="Pending Review Queue"
        description="Items waiting for admin action across all moderation queues."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Testimonials',
              value: s.testimonials_pending,
              href: '/system/testimonials',
              icon: MessageSquare,
              color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            },
            {
              label: 'Feedback',
              value: s.feedback_pending,
              href: '/system/feedback',
              icon: Heart,
              color: 'bg-rose-50 text-rose-700 border-rose-200',
            },
            {
              label: 'Comments',
              value: s.comments_pending,
              href: '/system/testimonials',
              icon: Layers,
              color: 'bg-violet-50 text-violet-700 border-violet-200',
            },
            {
              label: 'Applications',
              value: s.applications_pending,
              href: '/system/applications',
              icon: FileText,
              color: 'bg-blue-50 text-blue-700 border-blue-200',
            },
          ].map((item) => {
            const Icon = item.icon
            const hasPending = !loading && item.value > 0
            return (
              <a
                key={item.label}
                href={item.href}
                className="group rounded-2xl border border-slate-200 bg-white p-4 hover:border-emerald-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-xl border ${item.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  {hasPending && (
                    <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-amber-500 text-white text-[10px] font-black px-1.5">
                      {item.value}
                    </span>
                  )}
                  {!hasPending && !loading && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  )}
                </div>
                <p className="text-sm font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">
                  {item.label}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {loading ? 'Loading…' : hasPending ? `${item.value} need review` : 'All clear'}
                </p>
              </a>
            )
          })}
        </div>
      </Card>

      {/* ── Optional external cross-check ── */}
      <Card
        title="Optional External Cross-check"
        description="The dashboard above is NSS first-party data. Cloudflare is optional and never the only place your analytics live."
      >
        {cfProvider && cfSiteId ? (
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm font-bold text-slate-800">Cloudflare Web Analytics</p>
              <p className="text-xs text-slate-500 mt-1">
                Use Cloudflare only to cross-check traffic. NSS system analytics remains available above.
                Site token is configured: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">{cfSiteId.slice(0, 8)}…</code>
              </p>
            </div>
            <a
              href="https://dash.cloudflare.com/?to=/:account/web-analytics"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-orange-500 hover:bg-orange-600 px-4 py-2 text-xs font-bold text-white transition-colors shrink-0"
            >
              Open Cloudflare Dashboard <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-6 text-center">
            <Eye className="h-8 w-8 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700 mb-1">External cross-check not configured</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
              This is optional. First-party visitor analytics already runs inside the NSS system after visitor consent.
            </p>
            <div className="inline-block rounded-xl bg-slate-100 px-4 py-3 text-left text-xs font-mono text-slate-700">
              VITE_ANALYTICS_PROVIDER=cloudflare<br />
              VITE_ANALYTICS_SITE_ID=your_token
            </div>
          </div>
        )}
      </Card>

    </div>
  )
}
