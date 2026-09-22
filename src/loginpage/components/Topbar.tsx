import React from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { LogOut, User, KeyRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AccessProfile } from '../types'
import { LiveWeatherClockWidget } from './DashboardVisualReference'

export function Topbar({
  profile,
  title,
  description,
  onSignOut,
}: {
  profile: AccessProfile
  title: string
  description: string
  onSignOut: () => Promise<void>
}) {
  return (
    <header className="system-topbar flex flex-col gap-4 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <span className="system-amber-kicker text-[10px] font-black uppercase tracking-[0.25em]">
            NSS Library Operations
          </span>
          <span className="text-[var(--system-slate)]">•</span>
          <span className="text-[10px] font-bold text-[var(--system-emerald)] flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--system-mint)] inline-block animate-pulse" />
            Active Session
          </span>
        </div>
        <h2 className="mt-1 text-xl font-black text-[var(--system-navy)] tracking-tight">{title}</h2>
        <p className="text-xs text-[var(--system-slate)]">{description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {/* Live Weather & Time Widget */}
        <div className="hidden sm:block">
          <LiveWeatherClockWidget />
        </div>

        {/* Permissions Badge */}
        <Badge className="bg-[var(--system-emerald)]/10 text-[var(--system-emerald)] border border-[var(--system-emerald)]/30 text-xs font-bold hover:bg-[var(--system-emerald)]/10 rounded-full px-3 py-1">
          <KeyRound className="mr-1.5 h-3 w-3 text-[var(--system-emerald)]" />
          {profile.permissions.length} Permissions
        </Badge>

        {/* Role Pill */}
        <Badge className="bg-[var(--system-emerald)] text-[var(--system-pale)] border-none text-xs font-bold rounded-full px-3 py-1 shadow-sm">
          {profile.role}
        </Badge>

        {/* Profile Link */}
        <Button
          asChild
          size="sm"
          variant="outline"
          className="border-[var(--system-navy)]/15 bg-[var(--system-pale)] text-[var(--system-navy)] hover:border-[var(--system-emerald)] hover:text-[var(--system-emerald)] text-xs font-bold rounded-full px-3.5 shadow-2xs cursor-pointer"
        >
          <Link to="/system/profile">
            <User className="mr-1.5 h-3.5 w-3.5 text-[var(--system-emerald)]" />
            Profile
          </Link>
        </Button>

        {/* Sign Out Button */}
        <Button
          size="sm"
          variant="outline"
          className="border-[var(--system-navy)]/15 bg-[var(--system-pale)] text-[var(--system-navy)] hover:border-[var(--system-amber)] hover:bg-[var(--system-amber)]/10 hover:text-[var(--system-navy)] text-xs font-bold rounded-full px-3.5 transition-all shadow-2xs cursor-pointer"
          onClick={onSignOut}
        >
          <LogOut className="mr-1.5 h-3.5 w-3.5" />
          Sign Out
        </Button>
      </div>
    </header>
  )
}

export default Topbar
