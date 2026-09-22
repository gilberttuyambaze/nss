import { Badge } from '@/components/ui/badge'
import { RoleDefinition } from '../types'
import { Card } from './Card'
import { ShieldCheck } from 'lucide-react'

export function RoleForm({ roles }: { roles: RoleDefinition[] }) {
  return (
    <Card title="RBAC Roles & Authorization Hierarchy" description="Detailed permission allocations mapped across all 16 institutional roles.">
      <div className="space-y-4">
        {roles.map((role) => (
          <div key={role.role} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
              <div>
                <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-blue-600" />
                  {role.role}
                </h4>
                <p className="mt-0.5 text-xs text-slate-500">{role.description}</p>
              </div>
              <Badge className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                {role.permissions.length} Permissions
              </Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {role.permissions.length ? (
                role.permissions.map((permission) => (
                  <Badge key={permission} className="bg-white text-slate-700 border border-slate-200 text-[11px] font-mono shadow-2xs">
                    {permission}
                  </Badge>
                ))
              ) : (
                <Badge className="bg-slate-100 text-slate-500 text-[11px]">Default read-only privileges</Badge>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
