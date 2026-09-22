import { ArrowRight, ShieldAlert, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from './Card'

export type SuperAdminAlertItem = {
  id: string
  text: string
  to: string
}

export function SuperAdminAlerts({ alerts }: { alerts: SuperAdminAlertItem[] }) {
  return (
    <Card title="Executive Alerts" description="High-signal operational warnings and compliance checks from connected school modules.">
      <div className="space-y-3">
        {alerts.length ? (
          alerts.map((alert) => (
            <Link
              key={alert.id}
              to={alert.to}
              className="flex items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-amber-900 transition-all hover:border-amber-300 hover:bg-amber-100/50 hover:shadow-sm"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <p className="text-xs sm:text-sm font-medium leading-relaxed text-amber-950">{alert.text}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-amber-600 mt-1" />
            </Link>
          ))
        ) : (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs sm:text-sm text-emerald-800">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>All systems nominal. No unresolved operational alerts currently pending.</span>
          </div>
        )}
      </div>
    </Card>
  )
}
