import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/contexts/AuthContext'
import {
  Activity,
  ArrowRight,
  Bot,
  BrainCircuit,
  Fingerprint,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Radar,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const modules = [
  {
    title: 'Smart Admissions',
    description: 'Review applications, track status changes, and coordinate approvals with a faster digital workflow.',
    icon: GraduationCap,
    status: 'Live',
  },
  {
    title: 'AI Insights',
    description: 'Surface trends from student and school activity so staff can make better decisions quickly.',
    icon: BrainCircuit,
    status: 'Beta',
  },
  {
    title: 'Security Center',
    description: 'Monitor account access, trusted users, and key protection signals for the platform.',
    icon: ShieldCheck,
    status: 'Protected',
  },
  {
    title: 'Realtime Monitoring',
    description: 'Keep an eye on updates across events, board content, and application movement in one place.',
    icon: Radar,
    status: 'Active',
  },
]

const metrics = [
  { label: 'System Uptime', value: '99.98%' },
  { label: 'Active Sessions', value: '128' },
  { label: 'Protected Records', value: '12.4K' },
  { label: 'Automation Tasks', value: '37' },
]

export default function HighTechSystem() {
  const { user, signOut, isAdmin } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 md:flex-row md:items-center md:justify-between shadow-sm">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <Badge className="bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-50">NSS DIGITAL CORE</Badge>
              <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50">Secure Access</Badge>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-slate-900">High-Tech System</h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-600 sm:text-base leading-relaxed">
              A modern control center for school operations, protected access, smart workflows, and connected decision-making.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <Link to="/admin">
                <Button className="bg-nss-navy text-white shadow-xs hover:bg-nss-blue rounded-xl">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Open Admin
                </Button>
              </Link>
            )}
            <Button variant="outline" className="border-slate-300 bg-white text-slate-700 hover:bg-slate-50 rounded-xl" onClick={signOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <Card key={metric.label} className="rounded-3xl border-slate-200/80 bg-white text-slate-900 shadow-sm">
              <CardContent className="p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{metric.label}</p>
                <p className="mt-3 text-3xl font-extrabold text-nss-navy">{metric.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
          <div className="space-y-6">
            <Card className="rounded-3xl border-slate-200/80 bg-white text-slate-900 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl font-bold text-slate-900">
                  <Sparkles className="h-6 w-6 text-blue-600" />
                  Intelligent Modules
                </CardTitle>
                <CardDescription className="text-slate-600">
                  Explore the digital systems available after secure login.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                {modules.map((module) => {
                  const Icon = module.icon
                  return (
                    <div key={module.title} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 transition-all hover:border-blue-300 hover:bg-white hover:shadow-sm">
                      <div className="mb-4 flex items-start justify-between">
                        <div className="rounded-2xl bg-blue-50 p-3 border border-blue-200">
                          <Icon className="h-6 w-6 text-blue-600" />
                        </div>
                        <Badge className="bg-white text-slate-700 border border-slate-200 hover:bg-white">{module.status}</Badge>
                      </div>
                      <h2 className="text-lg font-bold text-slate-900">{module.title}</h2>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{module.description}</p>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-slate-200/80 bg-white text-slate-900 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl font-bold text-slate-900">
                  <Activity className="h-6 w-6 text-emerald-600" />
                  Live Command Feed
                </CardTitle>
                <CardDescription className="text-slate-600">
                  A quick snapshot of what the connected platform is doing right now.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                  <p className="text-sm font-semibold text-emerald-900">Enrollment pipeline synced successfully.</p>
                </div>
                <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4">
                  <p className="text-sm font-semibold text-blue-900">Board member data cache refreshed for public website display.</p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
                  <p className="text-sm font-semibold text-amber-900">AI guidance engine prepared the next review batch for staff.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="rounded-3xl border-slate-200/80 bg-white text-slate-900 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl font-bold text-slate-900">
                  <Fingerprint className="h-5 w-5 text-blue-600" />
                  Access Identity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-600">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Signed in as</p>
                  <p className="mt-1 font-semibold text-slate-900">{user?.email ?? 'Unknown user'}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Access level</p>
                  <p className="mt-1 font-semibold text-slate-900">{isAdmin ? 'Administrator' : 'Authenticated User'}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Security state</p>
                  <p className="mt-1 font-semibold text-emerald-700">Verified session</p>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-slate-200/80 bg-white text-slate-900 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl font-bold text-slate-900">
                  <Bot className="h-5 w-5 text-blue-600" />
                  Smart Shortcuts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link to="/applicant-portal" className="block rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all hover:border-blue-300 hover:bg-white hover:shadow-xs">
                  <p className="font-bold text-slate-900">Track Student Applications</p>
                  <p className="mt-1 text-xs text-slate-600">Open the student-facing tracker.</p>
                </Link>
                <Link to="/events" className="block rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all hover:border-blue-300 hover:bg-white hover:shadow-xs">
                  <p className="font-bold text-slate-900">Manage Event Visibility</p>
                  <p className="mt-1 text-xs text-slate-600">Review public event content.</p>
                </Link>
                {isAdmin && (
                  <Link to="/admin/board-management" className="block rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all hover:border-blue-300 hover:bg-white hover:shadow-xs">
                    <p className="font-bold text-slate-900">Board Member Control</p>
                    <p className="mt-1 text-xs text-slate-600">Update profiles and leadership content.</p>
                  </Link>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-slate-200 bg-gradient-to-br from-blue-50 via-white to-blue-50 text-slate-900 shadow-sm">
              <CardContent className="p-6">
                <p className="text-xs uppercase tracking-[0.25em] text-blue-700 font-bold">Next Step</p>
                <h2 className="mt-3 text-2xl font-extrabold text-slate-900">Launch your secure workspace</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  This area is now your signed-in gateway. We can extend it into a student portal, staff dashboard, analytics center, or AI assistant hub next.
                </p>
                <div className="mt-5 flex items-center gap-2 text-sm font-bold text-blue-700">
                  Continue building
                  <ArrowRight className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
