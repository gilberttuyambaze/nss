import { Link } from 'react-router-dom'
import { Card } from './Card'
import { Activity } from 'lucide-react'

export type SuperAdminActivityItem = {
  id: string
  label: string
  note: string
  at: string
  to?: string
}

export function SuperAdminRecentActivity({ items }: { items: SuperAdminActivityItem[] }) {
  return (
    <Card title="Recent Activity" description="Live audit trails across admissions, invitations, marks recording, and timetable edits.">
      <div className="space-y-3">
        {items.length ? (
          items.map((activity) => (
            <Link
              key={activity.id}
              to={activity.to || '/system'}
              className="block rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all hover:border-blue-300 hover:bg-white hover:shadow-sm"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex items-start gap-3">
                  <div className="rounded-lg bg-blue-50 border border-blue-100 p-1.5 text-blue-600 shrink-0 mt-0.5">
                    <Activity className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{activity.label}</p>
                    <p className="mt-0.5 break-words text-xs text-slate-600 leading-relaxed">{activity.note}</p>
                  </div>
                </div>
                <p className="shrink-0 font-mono text-[11px] text-slate-400">{new Date(activity.at).toLocaleString()}</p>
              </div>
            </Link>
          ))
        ) : (
          <p className="text-xs text-slate-500 py-4 text-center">No recent activity records registered yet.</p>
        )}
      </div>
    </Card>
  )
}
