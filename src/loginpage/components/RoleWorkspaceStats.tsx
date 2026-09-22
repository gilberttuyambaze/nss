import { LucideIcon } from 'lucide-react'
import { Card } from './Card'

export type RoleWorkspaceStat = {
  label: string
  value: string | number
  note: string
  icon: LucideIcon
}

export function RoleWorkspaceStats({
  title,
  description,
  items,
}: {
  title: string
  description: string
  items: RoleWorkspaceStat[]
}) {
  return (
    <Card title={title} description={description}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all hover:bg-white hover:shadow-sm hover:border-slate-300">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{item.label}</p>
                  <p className="mt-2 font-mono text-2xl font-extrabold text-slate-900">{item.value}</p>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{item.note}</p>
                </div>
                <div className="rounded-xl bg-blue-50 border border-blue-100 p-2.5 text-blue-600">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
