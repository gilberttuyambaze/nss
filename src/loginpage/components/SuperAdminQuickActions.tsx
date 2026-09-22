import { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from './Card'

export type SuperAdminQuickAction = {
  label: string
  to: string
  icon: LucideIcon
  detail: string
}

export function SuperAdminQuickActions({ actions }: { actions: SuperAdminQuickAction[] }) {
  return (
    <Card title="Quick Actions" description="Fast entry into high-frequency operational and academic workflows.">
      <div className="grid gap-3 sm:grid-cols-2">
        {actions.map((action) => {
          const Icon = action.icon
          return (
            <Link
              key={action.label}
              to={action.to}
              className="group rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all hover:border-blue-300 hover:bg-white hover:shadow-md"
            >
              <div className="flex items-start gap-3.5">
                <div className="rounded-xl bg-blue-50 border border-blue-100 p-2.5 text-blue-600 transition-colors group-hover:bg-nss-navy group-hover:text-white group-hover:border-nss-navy">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{action.label}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">{action.detail}</p>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </Card>
  )
}
