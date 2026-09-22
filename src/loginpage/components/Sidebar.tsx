import React from 'react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { NavLink, Link } from 'react-router-dom'
import { getSidebarSystemNav } from '../lib/systemNavigation'
import { AccessProfile } from '../types'
import {
  Sparkles,
  Bot,
  BookOpen,
  ArrowUpRight,
} from 'lucide-react'

export function Sidebar({ profile }: { profile: AccessProfile }) {
  const navItems = getSidebarSystemNav(profile)

  return (
    <aside className="system-rail w-full border-b p-5 lg:w-72 lg:border-b-0 lg:border-r flex flex-col justify-between shrink-0 lg:sticky lg:top-[72px] lg:h-[calc(100vh-72px)] lg:overflow-y-auto">
      <div>
        {/* Brand Header */}
        <div className="mb-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--system-emerald)]/45 bg-[var(--system-emerald)]/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[var(--system-navy)] shadow-xs">
              <Sparkles className="h-3 w-3 text-[var(--system-mint)] animate-pulse" />
              NSS SYSTEM
            </div>
            <Link
              to="/library"
              target="_blank"
              className="text-[10px] text-[var(--system-slate)] hover:text-[var(--system-navy)] flex items-center gap-0.5 transition-colors"
            >
              <span>Library</span>
              <ArrowUpRight className="h-3 w-3 text-[var(--system-mint)]" />
            </Link>
          </div>

          <div className="space-y-0.5">
            <h1 className="text-lg font-black tracking-tight text-[var(--system-navy)] flex items-center gap-2">
              Nyagatare Secondary
            </h1>
            <p className="text-[11px] text-[var(--system-slate)] font-medium">
              Unified Administrative & CBC Platform
            </p>
          </div>
        </div>

        {/* User Status Card (Dark Frosted Glass) */}
        <div className="mb-5 rounded-2xl border border-[var(--system-emerald)]/25 bg-[var(--system-pale)]/75 p-3.5 shadow-md">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--system-emerald)] text-[var(--system-pale)] font-black text-sm shadow-md border border-[var(--system-pale)]/10">
              {profile.displayName ? profile.displayName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--system-mint)] inline-block shadow-xs" />
                <p className="text-[10px] uppercase tracking-wider font-bold text-[var(--system-slate)]">Connected</p>
              </div>
              <p className="truncate text-xs font-black text-[var(--system-navy)]">{profile.displayName || 'System User'}</p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-[var(--system-emerald)]/15 pt-2 text-[11px]">
            <span className="text-[var(--system-slate)] font-medium">Role:</span>
            <Badge className="bg-[var(--system-emerald)]/20 text-[var(--system-navy)] border border-[var(--system-emerald)]/40 text-[10px] font-black px-2 py-0.5">
              {profile.role}
            </Badge>
          </div>
        </div>

        {/* Quick Direct Link to CBC Digital Library */}
        <div className="mb-5">
          <NavLink
            to="/system"
            className="flex items-center justify-between p-3 rounded-2xl bg-[var(--system-emerald)]/15 border border-[var(--system-emerald)]/35 text-[var(--system-navy)] hover:border-[var(--system-emerald)] transition-all group shadow-xs"
          >
            <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-[var(--system-emerald)] text-[var(--system-pale)] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <BookOpen className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[var(--system-navy)] flex items-center gap-1">
                  <span>CBC Digital Library</span>
                </div>
              <div className="text-[10px] text-[var(--system-mint)] font-mono">479 Textbooks Synced</div>
              </div>
            </div>
            <span className="h-2 w-2 rounded-full bg-[var(--system-mint)] animate-pulse" />
          </NavLink>
        </div>

        {/* AI Assistant Callout */}
        <div className="mb-5 rounded-2xl border border-[var(--system-mint)]/35 bg-[var(--system-mint)]/16 p-3 text-[var(--system-navy)]">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-[var(--system-mint)]" />
            <p className="text-xs font-black text-[var(--system-navy)]">AI Socratic Hub</p>
          </div>
          <p className="mt-1 text-[10px] leading-relaxed text-[var(--system-slate)]">
            Intelligent insights for lesson planning, grading, and admissions.
          </p>
        </div>

        {/* Workspace Modules Navigation */}
        <div className="space-y-1">
          <p className="system-amber-kicker px-2 mb-2 text-[10px] font-extrabold uppercase tracking-widest">
            Modules & Workspaces
          </p>
          <nav className="grid gap-1 md:grid-cols-2 lg:grid-cols-1">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/system'}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-all duration-200',
                      isActive
                        ? 'bg-[var(--system-emerald)] text-[var(--system-pale)] shadow-lg font-bold'
                        : 'text-[var(--system-slate)] hover:bg-[var(--system-pale)]/75 hover:text-[var(--system-navy)]'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-[var(--system-pale)]' : 'text-[var(--system-slate)]')} />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--system-pale)] shadow-xs shrink-0 ml-2" />
                      )}
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Sidebar Bottom Footer */}
      <div className="pt-6 mt-6 border-t border-[var(--system-emerald)]/20 text-center">
        <p className="text-[10px] text-[var(--system-slate)]">
          NSS Portal • Rwanda CBC Edition
        </p>
      </div>
    </aside>
  )
}

export default Sidebar
