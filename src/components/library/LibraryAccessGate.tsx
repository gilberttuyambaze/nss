import { useEffect, useState, type ReactNode } from 'react'
import { BookOpen, ShieldCheck } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import LibraryAuthModal from './LibraryAuthModal'
import { PageSkeleton } from '@/components/ui/skeleton'

export default function LibraryAccessGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const [isAuthOpen, setIsAuthOpen] = useState(true)
  useEffect(() => { if (!user) setIsAuthOpen(true) }, [user])
  if (loading) return <PageSkeleton label="Loading NSS Digital Library" />
  if (user) return <>{children}</>
  return <div className="flex min-h-screen flex-col justify-between bg-gradient-to-br from-slate-950 via-slate-900 to-[#007d69]"><Header /><main className="flex flex-1 items-center justify-center px-4 pb-16 pt-28"><div className="max-w-md rounded-3xl border border-white/15 bg-white/10 p-8 text-center text-white shadow-2xl backdrop-blur-md"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#009d83]"><BookOpen className="h-7 w-7" /></div><h1 className="mt-5 text-2xl font-black">Sign in to the Digital Library</h1><p className="mt-2 text-sm text-slate-300">Your reading, notes, and study tools are protected by your NSS account.</p><button type="button" onClick={() => setIsAuthOpen(true)} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#009d83] px-5 py-3 text-sm font-bold"><ShieldCheck className="h-4 w-4" /> Sign in or create account</button></div></main><LibraryAuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} initialMode="login" /><Footer /></div>
}
