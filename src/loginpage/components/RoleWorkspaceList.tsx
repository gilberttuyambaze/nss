import { Link } from 'react-router-dom'
import { Card } from './Card'

export type RoleWorkspaceListItem = {
  id: string
  title: string
  detail: string
  to: string
  badge?: string
}

export function RoleWorkspaceList({
  title,
  description,
  emptyMessage,
  items,
}: {
  title: string
  description: string
  emptyMessage: string
  items: RoleWorkspaceListItem[]
}) {
  return (
    <Card title={title} description={description}>
      <div className="space-y-3">
        {!items.length ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-5 text-center text-xs text-slate-500">
            {emptyMessage}
          </div>
        ) : null}
        {items.map((item) => (
          <Link
            key={item.id}
            to={item.to}
            className="block rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all hover:border-blue-300 hover:bg-white hover:shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-slate-900">{item.title}</p>
              {item.badge ? (
                <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                  {item.badge}
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.detail}</p>
          </Link>
        ))}
      </div>
    </Card>
  )
}
