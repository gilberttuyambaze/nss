import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Seo from '@/components/Seo'
import { ScrollReveal } from '@/components/ScrollReveal'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { ShieldCheck, GraduationCap, Lock, Sparkles, UserCheck, ArrowLeft } from 'lucide-react'
import { PageSkeleton } from '@/components/ui/skeleton'

const getFriendlyLoginError = (error: unknown) => {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code?: string }).code) : ''

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Please check your email and password. Your sign-in details are not recognized. Try again or reset your password.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/missing-password':
      return 'Please enter your password before signing in.'
    case 'auth/too-many-requests':
      return 'Too many sign-in attempts. Please wait a moment and try again.'
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact the school office for help.'
    case 'auth/network-request-failed':
      return 'The connection failed. Please check your internet connection and try again.'
    default:
      return 'Please check your email and password. Your sign-in details are not recognized. Try again or reset your password.'
  }
}

const loginModes = [
  {
    id: 'staff',
    label: 'Staff & Admin',
    title: 'Faculty & Administrative Login',
    description: 'Direct entry for Teachers, DOS, Headmaster, Admissions Office, Bursar, and System Administrators.',
    emailPlaceholder: 'staff@nyagataress.edu.rw',
  },
  {
    id: 'student',
    label: 'Student',
    title: 'Student Academic Portal',
    description: 'Access marks center, course assignments, timetables, and class resources.',
    emailPlaceholder: 'student@nyagataress.edu.rw',
  },
  {
    id: 'applicant',
    label: 'Applicant',
    title: 'Applicant Onboarding Portal',
    description: 'Use the email and password you created following your enrollment submission.',
    emailPlaceholder: 'applicant@example.com',
  },
  {
    id: 'parent',
    label: 'Parent',
    title: 'Parent & Guardian Portal',
    description: 'Review academic progress, attendance reports, and school circulars.',
    emailPlaceholder: 'parent@example.com',
  },
]

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loginMode, setLoginMode] = useState('staff')
  const { user, signIn, signOut, loading } = useAuth()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const result = await signIn(email, password)
    if (result.error) {
      setError(getFriendlyLoginError(result.error))
    }
  }

  const handleLogout = async () => {
    await signOut()
  }

  if (loading) {
    return <PageSkeleton label="Loading NSS Digital System" />
  }

  if (user) {
    return <Navigate to="/system" replace />
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_rgba(9,105,232,0.06),_transparent_50%),linear-gradient(to_bottom,_#F8FAFC,_#F1F5F9)] text-slate-900 flex flex-col justify-between">
      <Header />
      <Seo
        title="NSS Digital System Login | Nyagatare Secondary School"
        description="Secure authenticated access for faculty, students, applicants, and parents of Nyagatare Secondary School."
        path="/login"
        robots="noindex,nofollow"
      />

      <main className="flex-1 flex flex-col justify-center px-4 py-12 pt-28 sm:pt-32 pb-16">
        <div className="mx-auto w-full max-w-6xl">
          <ScrollReveal animation="fade-down">
            <div className="mb-6 flex items-center justify-between">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-nss-navy shadow-xs transition-all"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Public Website
              </Link>
              <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-blue-700 uppercase">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                NSS Digital System v2.0
              </div>
            </div>
          </ScrollReveal>

          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Left Brand Column */}
            <ScrollReveal animation="fade-right">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.25em] text-blue-700 shadow-xs">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  Role-Aware Unified Portal
                </div>

                <div className="space-y-3">
                  <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-slate-900">
                    Nyagatare Secondary School
                  </h1>
                  <p className="text-xl font-bold text-nss-navy">
                    Digital Management System & Unified Workspace
                  </p>
                  <p className="max-w-xl text-sm leading-relaxed text-slate-600">
                    Sign in through your dedicated portal to access academic records, real-time class operations, grading centers, timetables, and administrative tools.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3 pt-2">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-all">
                    <GraduationCap className="h-6 w-6 text-blue-600" />
                    <p className="mt-3 font-bold text-sm text-slate-900">Academics First</p>
                    <p className="mt-1 text-xs text-slate-500">Classrooms, marks center & timetable studio.</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-all">
                    <ShieldCheck className="h-6 w-6 text-emerald-600" />
                    <p className="mt-3 font-bold text-sm text-slate-900">16 RBAC Roles</p>
                    <p className="mt-1 text-xs text-slate-500">Tailored permissions for every staff and learner.</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-all">
                    <Lock className="h-6 w-6 text-amber-500" />
                    <p className="mt-3 font-bold text-sm text-slate-900">Protected Hub</p>
                    <p className="mt-1 text-xs text-slate-500">Enterprise security & Firebase authentication.</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Right Login Card */}
            <ScrollReveal animation="fade-left" delay={80}>
              <Card className="border-slate-200 bg-white text-slate-900 shadow-xl rounded-[2.5rem] overflow-hidden">
                <div className="h-2 w-full bg-[linear-gradient(90deg,#0969E8_0%,#18BFE8_50%,#159447_100%)]" />
                <CardHeader className="p-6 sm:p-8 pb-4">
                  <CardTitle className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
                    <UserCheck className="h-6 w-6 text-blue-600" />
                    Sign In to Workspace
                  </CardTitle>
                  <CardDescription className="text-sm text-slate-600">
                    Select your role group below and enter your authorized credentials.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6 sm:p-8 pt-2">
                  <Tabs value={loginMode} onValueChange={setLoginMode} className="space-y-6">
                    <TabsList className="grid w-full grid-cols-2 rounded-xl bg-slate-100 p-1 md:grid-cols-4">
                      {loginModes.map((mode) => (
                        <TabsTrigger
                          key={mode.id}
                          value={mode.id}
                          className="rounded-lg text-xs font-semibold transition-all data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-xs text-slate-600"
                        >
                          {mode.label}
                        </TabsTrigger>
                      ))}
                    </TabsList>

                    {loginModes.map((mode) => (
                      <TabsContent key={mode.id} value={mode.id}>
                        <form onSubmit={handleLogin} className="space-y-5">
                          {error && (
                            <Alert variant="destructive" className="rounded-xl border-rose-200 bg-rose-50 text-rose-800">
                              <AlertDescription>{error}</AlertDescription>
                            </Alert>
                          )}

                          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                            <h3 className="text-sm font-bold text-slate-900">{mode.title}</h3>
                            <p className="mt-1 text-xs text-slate-600 leading-relaxed">{mode.description}</p>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`email-${mode.id}`} className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                              Official Email Address
                            </Label>
                            <Input
                              id={`email-${mode.id}`}
                              name={`email-${mode.id}`}
                              type="email"
                              autoComplete="email"
                              placeholder={mode.emailPlaceholder}
                              value={email}
                              onChange={(e) => {
                                setEmail(e.target.value)
                                if (error) setError('')
                              }}
                              required
                              className="rounded-xl border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-600"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`password-${mode.id}`} className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                              Password
                            </Label>
                            <Input
                              id={`password-${mode.id}`}
                              name={`password-${mode.id}`}
                              type="password"
                              autoComplete="current-password"
                              placeholder="••••••••••••"
                              value={password}
                              onChange={(e) => {
                                setPassword(e.target.value)
                                if (error) setError('')
                              }}
                              required
                              className="rounded-xl border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-600"
                            />
                          </div>

                          <Button
                            type="submit"
                            className="w-full rounded-xl bg-nss-navy hover:bg-nss-blue text-white font-bold py-3 shadow-md transition-all text-sm"
                          >
                            Sign In as {mode.label}
                          </Button>

                          <div className="flex items-center justify-between pt-2 text-xs text-slate-500 font-medium">
                            <Link to="/" className="hover:text-nss-navy transition-colors">
                              ← Return to Website
                            </Link>
                            <button
                              type="button"
                              onClick={handleLogout}
                              className="hover:text-rose-600 transition-colors"
                            >
                              Reset Active Session
                            </button>
                          </div>
                        </form>
                      </TabsContent>
                    ))}
                  </Tabs>
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
