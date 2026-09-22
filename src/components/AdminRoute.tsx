import React from 'react'
import { Navigate, Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { BookOpen, ShieldAlert, ArrowLeft, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageSkeleton } from '@/components/ui/skeleton'

const SYSTEM_AUTHORIZED_ROLES = [
  'SuperAdmin',
  'Headmaster',
  'DOS',
  'DOD',
  'HOD',
  'Teacher',
  'Bursar',
  'AdmissionsOfficer',
  'Student',
  'StudentLeader',
  'Parent',
  'ParentLeader',
  'Animator',
  'Animatress',
  'ContentManager',
  'Applicant',
]

export default function AdminRoute({ children }: { children: JSX.Element }) {
  const { user, loading, accessProfile, signOut } = useAuth()

  if (loading) {
    return <PageSkeleton label="Verifying authorized session" />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  // If user has a library-only / Guest account, restrict access to the internal school system
  const hasSystemRole =
    SYSTEM_AUTHORIZED_ROLES.includes(accessProfile.role) || accessProfile.isGhost

  if (!hasSystemRole) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
          <div className="h-16 w-16 mx-auto rounded-3xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
            <ShieldAlert className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-black tracking-tight text-white">
              System Access Restricted
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              You are signed in as <strong className="text-slate-200">{accessProfile.displayName || user.email}</strong>.
              Your account has full access to the <strong>NSS Digital Library</strong>, but access to the internal administrative portal (<code className="text-amber-300">/system</code>) is reserved for enrolled students, parents, faculty, and administrative staff.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-left text-xs space-y-1.5">
            <div className="font-bold text-slate-300 flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-[#009d83]" />
              <span>Library Access Available</span>
            </div>
            <p className="text-[11px] text-slate-400">
              You can read CBC secondary textbooks, access past papers, use the Socratic AI tutor, and save notes in the Digital Library.
            </p>
          </div>

          <div className="space-y-2.5">
            <Button
              asChild
              className="w-full bg-[#009d83] hover:bg-[#008972] text-white font-bold py-2.5 rounded-xl shadow-md cursor-pointer"
            >
              <Link to="/library">
                <BookOpen className="mr-2 h-4 w-4" />
                Go to NSS Digital Library
              </Link>
            </Button>

            <Button
              variant="outline"
              onClick={() => signOut()}
              className="w-full border-slate-800 bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-semibold rounded-xl cursor-pointer"
            >
              <LogOut className="mr-2 h-3.5 w-3.5" />
              Sign Out / Switch Account
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return children
}
