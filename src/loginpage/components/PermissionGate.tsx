import { ReactNode } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Permission } from '../types'
import { requirePermission } from '../lib/authMiddleware'
import { Card } from './Card'
import { ShieldAlert } from 'lucide-react'

export function PermissionGate({
  permission,
  children,
}: {
  permission: Permission
  children: ReactNode
}) {
  const { accessProfile } = useAuth()

  if (!requirePermission(accessProfile, permission)) {
    return (
      <Card title="Restricted Privilege Workspace" description="This school module is protected by strict RBAC security policies.">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4 text-amber-200 text-xs sm:text-sm">
          <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <p>
            Your current assigned role is <span className="font-bold text-white">{accessProfile.role}</span>. It lacks the required{' '}
            <code className="rounded bg-black/40 px-2 py-0.5 font-mono text-blue-300">{permission}</code> privilege to execute this action.
          </p>
        </div>
      </Card>
    )
  }

  return <>{children}</>
}
