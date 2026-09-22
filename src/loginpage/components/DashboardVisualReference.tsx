import React, { useState, useEffect } from 'react'
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  GraduationCap,
  Layers,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
  Sun,
  CloudSun,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'

// Live Weather & Clock Widget
export function LiveWeatherClockWidget() {
  const [timeStr, setTimeStr] = useState('')

  useEffect(() => {
    const update = () => {
      const now = new Date()
      setTimeStr(
        now.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })
      )
    }
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="flex items-center gap-3 bg-[var(--system-pale)]/90 border border-[var(--system-navy)]/15 rounded-full px-4 py-1.5 shadow-sm text-xs font-medium text-[var(--system-navy)]">
      <div className="flex items-center gap-1.5 text-[var(--system-navy)] font-semibold">
        <Clock className="w-3.5 h-3.5 text-[var(--system-emerald)]" />
        <span>{timeStr || '10:37 AM'}</span>
      </div>
      <div className="h-3 w-px bg-[var(--system-navy)]/15" />
      <div className="flex items-center gap-1.5 text-[var(--system-navy)]">
        <CloudSun className="w-4 h-4 text-[var(--system-amber)]" />
        <span>Nyagatare 24°C</span>
      </div>
    </div>
  )
}

// Fluid Metric Card (Lime, Peach, Purple, Gradient)
export function FluidMetricCard({
  tone = 'lime',
  title,
  value,
  subtitle,
  icon: Icon = Activity,
  badgeText,
  onClick,
}: {
  tone?: 'lime' | 'peach' | 'purple' | 'gradient' | 'cyan'
  title: string
  value: string | number
  subtitle: string
  icon?: typeof Activity
  badgeText?: string
  onClick?: () => void
}) {
  const toneStyles = {
    lime: {
      card: 'bg-[#d9f99d]/60 dark:bg-emerald-950/40 border-lime-300/60 dark:border-emerald-800/40 text-slate-900 dark:text-slate-100',
      iconBox: 'bg-[#bef264] text-slate-950 dark:bg-lime-500/20 dark:text-lime-300',
      aura: 'from-lime-300/40 via-emerald-200/20 to-transparent',
    },
    peach: {
      card: 'bg-[#ffedd5]/70 dark:bg-amber-950/40 border-orange-200 dark:border-amber-800/40 text-slate-900 dark:text-slate-100',
      iconBox: 'bg-[#fed7aa] text-amber-950 dark:bg-amber-500/20 dark:text-amber-300',
      aura: 'from-orange-300/40 via-amber-200/20 to-transparent',
    },
    purple: {
      card: 'bg-[#f3e8ff]/70 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800/40 text-slate-900 dark:text-slate-100',
      iconBox: 'bg-[#e9d5ff] text-purple-950 dark:bg-purple-500/20 dark:text-purple-300',
      aura: 'from-purple-300/40 via-indigo-200/20 to-transparent',
    },
    cyan: {
      card: 'bg-[#cffafe]/70 dark:bg-cyan-950/40 border-cyan-200 dark:border-cyan-800/40 text-slate-900 dark:text-slate-100',
      iconBox: 'bg-[#a5f3fc] text-cyan-950 dark:bg-cyan-500/20 dark:text-cyan-300',
      aura: 'from-cyan-300/40 via-sky-200/20 to-transparent',
    },
    gradient: {
      card: 'bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 border-transparent text-white shadow-lg shadow-orange-500/20',
      iconBox: 'bg-white/20 text-white',
      aura: 'from-white/20 via-transparent to-transparent',
    },
  }[tone]

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-3xl p-5 border transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 ${
        onClick ? 'cursor-pointer' : ''
      } ${toneStyles.card}`}
    >
      <div className={`absolute -right-8 -top-8 w-32 h-32 rounded-full bg-gradient-to-br ${toneStyles.aura} pointer-events-none`} />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold shadow-xs">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${toneStyles.iconBox}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
        {badgeText ? (
          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-black/10 dark:bg-white/10">
            {badgeText}
          </span>
        ) : null}
      </div>

      <div className="relative z-10 mt-4">
        <div className="text-3xl font-black tracking-tight">{value}</div>
        <div className="text-xs font-semibold opacity-80 mt-1">{title}</div>
        <div className="text-[11px] opacity-70 mt-0.5">{subtitle}</div>
      </div>
    </div>
  )
}

// Action Dashed Card (Add Widget / Create Action)
export function ActionDashedCard({
  title = 'Add new resource',
  subtitle = 'Create book, class, or task',
  onClick,
}: {
  title?: string
  subtitle?: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full h-full min-h-[140px] rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white/40 dark:bg-slate-900/40 hover:bg-white/80 dark:hover:bg-slate-800/80 p-5 flex flex-col items-center justify-center text-center transition-all duration-300 group hover:border-lime-500 hover:shadow-sm"
    >
      <div className="w-10 h-10 rounded-full bg-lime-400 text-slate-950 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300 mb-2">
        <Plus className="w-5 h-5 stroke-[2.5]" />
      </div>
      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-lime-600 dark:group-hover:text-lime-400">
        {title}
      </span>
      <span className="text-[11px] text-slate-400 mt-0.5">{subtitle}</span>
    </button>
  )
}

// Interactive Activity Wave Chart (Fluid Curve Visualization)
export function ActivityWaveChart({
  title = 'Weekly Reading & Activity Rhythm',
  subtitle = 'Digital textbooks read and active study hours across S1–S6',
}: {
  title?: string
  subtitle?: string
}) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(3)

  const dataPoints = [
    { day: 'Mon', reads: 84, hours: '18h', marker: '84 reads' },
    { day: 'Tue', reads: 142, hours: '29h', marker: '142 reads' },
    { day: 'Wed', reads: 198, hours: '41h', marker: 'Peak Day 🌟' },
    { day: 'Thu', reads: 165, hours: '36h', marker: '165 reads' },
    { day: 'Fri', reads: 220, hours: '48h', marker: '220 reads' },
    { day: 'Sat', reads: 110, hours: '22h', marker: '110 reads' },
    { day: 'Sun', reads: 75, hours: '14h', marker: '75 reads' },
  ]

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-orange-500" />
            {title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" />
            <span>Curriculum Access</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-lime-400 inline-block" />
            <span>Study Hours</span>
          </div>
        </div>
      </div>

      {/* Days Header */}
      <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-400 dark:text-slate-500 pb-2 border-b border-slate-100 dark:border-slate-800">
        {days.map((d, i) => (
          <div
            key={d}
            onClick={() => setHoveredIndex(i)}
            className={`cursor-pointer py-1 rounded-full transition-colors ${
              hoveredIndex === i
                ? 'text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 font-bold'
                : 'hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {d}
          </div>
        ))}
      </div>

      {/* SVG Wave Chart */}
      <div className="relative h-44 mt-4 w-full">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 700 160" preserveAspectRatio="none">
          <defs>
            <linearGradient id="waveOrange" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f97316" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="waveLime" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#84cc16" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#84cc16" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Background Grid lines */}
          <line x1="0" y1="40" x2="700" y2="40" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeDasharray="4 4" />
          <line x1="0" y1="90" x2="700" y2="90" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeDasharray="4 4" />
          <line x1="0" y1="140" x2="700" y2="140" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeDasharray="4 4" />

          {/* Lime Curve (Hours) */}
          <path
            d="M 50 120 C 150 140, 250 50, 350 70 C 450 90, 550 40, 650 110"
            fill="none"
            stroke="#84cc16"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Orange Curve (Reads) */}
          <path
            d="M 50 100 C 150 70, 250 120, 350 45 C 450 70, 550 30, 650 95"
            fill="none"
            stroke="#f97316"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Floating Data Nodes */}
          {[
            { cx: 50, cy: 100, label: '84' },
            { cx: 150, cy: 70, label: '142' },
            { cx: 250, cy: 120, label: '198' },
            { cx: 350, cy: 45, label: 'Peak' },
            { cx: 450, cy: 70, label: '165' },
            { cx: 550, cy: 30, label: '220' },
            { cx: 650, cy: 95, label: '110' },
          ].map((pt, idx) => (
            <g key={idx} className="cursor-pointer" onClick={() => setHoveredIndex(idx)}>
              <circle
                cx={pt.cx}
                cy={pt.cy}
                r={hoveredIndex === idx ? '8' : '5'}
                fill="#f97316"
                stroke="#ffffff"
                strokeWidth="2.5"
                className="transition-all duration-200"
              />
            </g>
          ))}
        </svg>

        {/* Floating marker bubble */}
        {hoveredIndex !== null && dataPoints[hoveredIndex] ? (
          <div
            className="absolute top-1/2 -translate-y-1/2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-3 py-1.5 rounded-xl text-xs font-bold shadow-xl flex items-center gap-2 pointer-events-none transition-all duration-300"
            style={{ left: `${(hoveredIndex / 6) * 80 + 10}%` }}
          >
            <span>{dataPoints[hoveredIndex].day}:</span>
            <span className="text-lime-400 dark:text-emerald-600 font-extrabold">{dataPoints[hoveredIndex].marker}</span>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-2.5">
          <p className="text-[11px] text-slate-400">Total Book Reads</p>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">1,240 books</p>
        </div>
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-2.5">
          <p className="text-[11px] text-slate-400">Weekly Study Hours</p>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">238 hours</p>
        </div>
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-2.5">
          <p className="text-[11px] text-slate-400">Avg Completion</p>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">94.8%</p>
        </div>
      </div>
    </div>
  )
}

// Progress Statistics Card (High-Impact Lime Green)
export function ProgressStatsCard({
  title = 'Completed Curriculum Statistics',
  bars = [
    { label: 'O-Level S1–S3 Core', percentage: 98, note: '184 Textbooks' },
    { label: 'A-Level S4–S6 Combinations', percentage: 94, note: '232 Textbooks' },
    { label: 'National Syllabus & Guides', percentage: 100, note: '63 Documents' },
  ],
  onViewMore,
}: {
  title?: string
  bars?: Array<{ label: string; percentage: number; note: string }>
  onViewMore?: () => void
}) {
  return (
    <div className="bg-[#a3e635] text-slate-950 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="w-8 h-8 rounded-full bg-black/10 flex items-center justify-center font-black">
            <Activity className="w-4 h-4" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider bg-black/10 px-2.5 py-1 rounded-full">
            CBC 2026
          </span>
        </div>

        <h3 className="text-base font-extrabold tracking-tight mt-3">{title}</h3>

        <div className="space-y-3.5 mt-5">
          {bars.map((bar, idx) => (
            <div key={idx}>
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span>{bar.label}</span>
                <span>{bar.percentage}%</span>
              </div>
              <div className="w-full bg-black/10 rounded-full h-3 overflow-hidden p-0.5">
                <div
                  className="bg-white dark:bg-slate-950 h-full rounded-full transition-all duration-500"
                  style={{ width: `${bar.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-black/10 flex items-center justify-between">
        <span className="text-xs font-bold">479 Direct Curriculum Streams</span>
        <button
          type="button"
          onClick={onViewMore}
          className="w-8 h-8 rounded-full bg-slate-950 text-white flex items-center justify-center hover:scale-110 transition-transform duration-200"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

// Modern Notes & Operations Table (With Colored Status Pills)
export function ModernNotesTable({
  items,
  onItemClick,
}: {
  items: Array<{
    id: string
    category: string
    title: string
    date: string
    status: string
    percentage: number
    duration: string
    tone: 'lime' | 'peach' | 'purple' | 'cyan'
  }>
  onItemClick?: (id: string) => void
}) {
  const tonePills = {
    lime: 'bg-lime-400 text-slate-950',
    peach: 'bg-orange-300 text-amber-950',
    purple: 'bg-purple-300 text-purple-950',
    cyan: 'bg-cyan-300 text-cyan-950',
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Operations & Curriculum Log</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Operational milestones and book updates</p>
        </div>
        <Badge variant="outline" className="rounded-full text-xs font-semibold px-3 py-1">
          Live Synced
        </Badge>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
              <th className="pb-3 font-semibold">Type & Module</th>
              <th className="pb-3 font-semibold">Topic / Item</th>
              <th className="pb-3 font-semibold">Date</th>
              <th className="pb-3 font-semibold">Status</th>
              <th className="pb-3 font-semibold text-right">Coverage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {items.map((item) => (
              <tr
                key={item.id}
                onClick={() => onItemClick?.(item.id)}
                className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
              >
                <td className="py-3.5 pr-3">
                  <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${tonePills[item.tone]}`}>
                    {item.category}
                  </span>
                </td>
                <td className="py-3.5 pr-3 font-bold text-slate-900 dark:text-white max-w-[200px] truncate">
                  {item.title}
                </td>
                <td className="py-3.5 pr-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {item.date}
                </td>
                <td className="py-3.5 pr-3">
                  <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    {item.status}
                  </span>
                </td>
                <td className="py-3.5 text-right font-extrabold text-slate-900 dark:text-white">
                  {item.percentage}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Floating Bottom Dock (Segmented Tab Switcher)
export function FloatingBottomDock({
  activeTab,
  onSelectTab,
  tabs,
}: {
  activeTab: string
  onSelectTab: (tabId: string) => void
  tabs: Array<{ id: string; label: string; icon?: typeof Activity; badge?: string | number }>
}) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
      <div className="bg-slate-950/90 text-white backdrop-blur-md border border-slate-800/80 p-1.5 rounded-full shadow-2xl flex items-center gap-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`relative px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 flex items-center gap-2 ${
                isActive
                  ? 'bg-white text-slate-950 shadow-md scale-105'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              {Icon ? <Icon className="w-3.5 h-3.5" /> : null}
              <span>{tab.label}</span>
              {tab.badge !== undefined ? (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    isActive ? 'bg-slate-950 text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {tab.badge}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
