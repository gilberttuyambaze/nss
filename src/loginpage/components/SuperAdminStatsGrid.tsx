import { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

export type SuperAdminStat = {
  label: string
  value: string | number
  tone: 'good' | 'warn' | 'neutral'
  to: string
  detail: string
  icon: LucideIcon
}

export function SuperAdminStatsGrid({ items }: { items: SuperAdminStat[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon
        const toneClasses =
          item.tone === 'good'
            ? 'border-emerald-200 bg-emerald-50/50 text-emerald-950 hover:border-emerald-300 hover:bg-emerald-50/80'
            : item.tone === 'warn'
              ? 'border-amber-200 bg-amber-50/50 text-amber-950 hover:border-amber-300 hover:bg-amber-50/80'
              : 'border-slate-200 bg-white text-slate-900 hover:border-blue-300 hover:shadow-md'

        const iconToneClasses =
          item.tone === 'good'
            ? 'bg-emerald-100/80 text-emerald-700'
            : item.tone === 'warn'
              ? 'bg-amber-100/80 text-amber-700'
              : 'bg-blue-50 border border-blue-100 text-blue-600'

        return (
          <Link
            key={item.label}
            to={item.to}
            className={`group flex flex-col justify-between rounded-2xl md:rounded-3xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${toneClasses}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{item.label}</p>
                <p className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-slate-900">{item.value}</p>
              </div>
              <div className={`rounded-xl p-3 transition-transform group-hover:scale-105 ${iconToneClasses}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">{item.detail}</p>
          </Link>
        )
      })}
    </div>
  )
}
