import { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from './Card'

export type RoleWorkspaceAction = {
  label: string
  detail: string
  to: string
  icon: LucideIcon
}

export function RoleWorkspaceActions({
  title,
  description,
  actions,
}: {
  title: string
  description: string
  actions: RoleWorkspaceAction[]
}) {
  return (
    <Card title={title} description={description}>
      <div className="grid gap-3 sm:grid-cols-2">
        {actions.map((action) => {
          const Icon = action.icon
          return (
            <Link
              key={action.to}
              to={action.to}
              className="group rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-slate-900 transition-all hover:border-blue-300 hover:bg-white hover:shadow-md"
            >
              <div className="flex items-start gap-3.5">
                <div className="rounded-xl bg-blue-50 border border-blue-100 p-2.5 text-blue-600 transition-colors group-hover:bg-nss-navy group-hover:text-white group-hover:border-nss-navy">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{action.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{action.detail}</p>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </Card>
  )
}
