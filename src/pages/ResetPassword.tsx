import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import {
  confirmPasswordReset,
  verifyPasswordResetCode,
} from 'firebase/auth'
import { auth } from '@/firebase'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Seo from '@/components/Seo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react'

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
type PageState =
  | 'verifying'   // checking oobCode is still valid
  | 'ready'       // form ready — enter new password
  | 'submitting'  // reset in progress
  | 'success'     // reset done
  | 'expired'     // oobCode invalid / expired
  | 'error'       // unexpected error

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
const passwordRules = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'Uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { label: 'Number or symbol', test: (p: string) => /[\d!@#$%^&*()_+\-=[\]{};':",.<>?/\\|`~]/.test(p) },
]

const strength = (p: string) => passwordRules.filter(r => r.test(p)).length

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()

  const oobCode = params.get('oobCode') || ''
  const mode = params.get('mode') || ''

  const [pageState, setPageState] = useState<PageState>('verifying')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // ── Verify the oobCode on mount ──────────────────────────────────────────
  useEffect(() => {
    if (mode !== 'resetPassword' || !oobCode) {
      setPageState('expired')
      return
    }
    verifyPasswordResetCode(auth, oobCode)
      .then((resolvedEmail) => {
        setEmail(resolvedEmail)
        setPageState('ready')
      })
      .catch(() => {
        setPageState('expired')
      })
  }, [oobCode, mode])

  // ── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) {
      setErrorMsg('Passwords do not match.')
      return
    }
    if (strength(password) < 3) {
      setErrorMsg('Password is too weak. Please meet at least 3 of the requirements below.')
      return
    }
    setErrorMsg('')
    setPageState('submitting')
    try {
      await confirmPasswordReset(auth, oobCode, password)
      setPageState('success')
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Something went wrong. Please request a new reset link.'
      if (msg.toLowerCase().includes('expired') || msg.toLowerCase().includes('invalid')) {
        setPageState('expired')
      } else {
        setErrorMsg(msg)
        setPageState('ready')
      }
    }
  }

  const passStrength = strength(password)
  const strengthColors = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-emerald-500']
  const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Strong', 'Very strong']

  // ─────────────────────────────────────────────────────────────────────────
  // Render helpers
  // ─────────────────────────────────────────────────────────────────────────
  const renderContent = () => {
    // ── Verifying ──────────────────────────────────────────────────────────
    if (pageState === 'verifying') {
      return (
        <div className="flex flex-col items-center py-14 gap-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
          <p className="text-slate-600 font-medium">Verifying your reset link…</p>
        </div>
      )
    }

    // ── Expired / invalid ─────────────────────────────────────────────────
    if (pageState === 'expired') {
      return (
        <div className="flex flex-col items-center py-10 gap-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <XCircle className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Link expired or invalid</h2>
            <p className="text-slate-500 text-sm leading-relaxed max-w-xs mx-auto">
              Password reset links expire after 1 hour and can only be used once.
              Please request a new one from your Library profile.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
            <Button
              asChild
              className="flex-1 bg-[#009d83] hover:bg-[#007d69] text-white rounded-full font-bold"
            >
              <Link to="/library/profile">My Library Profile</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="flex-1 rounded-full border-slate-300 font-semibold"
            >
              <Link to="/library">Library Home</Link>
            </Button>
          </div>
        </div>
      )
    }

    // ── Success ───────────────────────────────────────────────────────────
    if (pageState === 'success') {
      return (
        <div className="flex flex-col items-center py-10 gap-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-4 ring-emerald-100">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Password reset successful!</h2>
            <p className="text-slate-500 text-sm leading-relaxed max-w-xs mx-auto">
              Your NSS Library account password has been updated. You can now sign in with your new password.
            </p>
            {email && (
              <p className="mt-2 text-xs text-slate-400">Account: <span className="font-semibold text-slate-600">{email}</span></p>
            )}
          </div>
          <Button
            onClick={() => navigate('/library')}
            className="px-8 rounded-full bg-[#009d83] hover:bg-[#007d69] text-white font-bold"
          >
            Sign in to Library
          </Button>
        </div>
      )
    }

    // ── Form (ready / submitting) ─────────────────────────────────────────
    return (
      <form onSubmit={handleSubmit} className="space-y-5">
        {email && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <p className="text-xs text-slate-600">
              Resetting password for <span className="font-bold text-slate-800">{email}</span>
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 flex items-start gap-3">
            <XCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
            <p className="text-xs text-red-700">{errorMsg}</p>
          </div>
        )}

        {/* New password */}
        <div className="space-y-1.5">
          <Label htmlFor="new-password" className="text-sm font-semibold text-slate-700">
            New password
          </Label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <Input
              id="new-password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter new password"
              required
              autoComplete="new-password"
              disabled={pageState === 'submitting'}
              className="pl-10 pr-10 rounded-xl border-slate-300 focus:border-emerald-500 focus:ring-emerald-500/20"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPass(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Strength bar */}
          {password && (
            <div className="space-y-1.5 pt-1">
              <div className="flex gap-1">
                {[0, 1, 2, 3].map(i => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                      i < passStrength ? strengthColors[passStrength - 1] : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                {strengthLabels[passStrength]}
              </p>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                {passwordRules.map(r => (
                  <li key={r.label} className={`flex items-center gap-1.5 text-[11px] ${r.test(password) ? 'text-emerald-600' : 'text-slate-400'}`}>
                    <CheckCircle2 className={`h-3 w-3 ${r.test(password) ? 'text-emerald-500' : 'text-slate-300'}`} />
                    {r.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Confirm password */}
        <div className="space-y-1.5">
          <Label htmlFor="confirm-password" className="text-sm font-semibold text-slate-700">
            Confirm new password
          </Label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <Input
              id="confirm-password"
              type={showConfirm ? 'text' : 'password'}
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="Repeat new password"
              required
              autoComplete="new-password"
              disabled={pageState === 'submitting'}
              className={`pl-10 pr-10 rounded-xl border-slate-300 focus:border-emerald-500 focus:ring-emerald-500/20 ${
                confirm && confirm !== password ? 'border-red-300 focus:border-red-400' : ''
              }`}
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowConfirm(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {confirm && confirm !== password && (
            <p className="text-[11px] text-red-500">Passwords do not match.</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={pageState === 'submitting' || !password || !confirm}
          className="w-full rounded-full bg-[#009d83] hover:bg-[#007d69] disabled:opacity-50 text-white font-bold py-2.5 text-[15px] transition-all shadow-sm hover:shadow-md"
        >
          {pageState === 'submitting' ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Updating password…
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <KeyRound className="h-4 w-4" />
              Set new password
            </span>
          )}
        </Button>

        <p className="text-center text-xs text-slate-400">
          Changed your mind?{' '}
          <Link to="/library" className="text-emerald-600 hover:underline font-semibold">
            Return to Library
          </Link>
        </p>
      </form>
    )
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Page layout
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      <Seo
        title="Reset Password — NSS Digital Library"
        description="Set a new password for your Nyagatare Secondary School Digital Library account."
        path="/reset-password"
        robots="noindex,nofollow"
      />
      <Header />

      <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 pt-20 pb-24 px-4">
        <div className="mx-auto max-w-md">
          {/* Page header */}
          <div className="text-center mb-8">
            {/* Icon badge */}
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#009d83] text-white shadow-lg mb-4">
              <KeyRound className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Reset your password</h1>
            <p className="mt-1.5 text-sm text-slate-500">
              NSS Digital Library · Secure account recovery
            </p>
          </div>

          {/* Card */}
          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xl shadow-slate-900/[0.06] p-6 sm:p-8">
            {/* Card header stripe */}
            <div className="flex items-center gap-2.5 mb-6 pb-5 border-b border-slate-100">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[13px] font-bold text-slate-800">Nyagatare Secondary School</p>
                <p className="text-[11px] text-slate-400 leading-tight">Library account security</p>
              </div>
            </div>

            {renderContent()}
          </div>

          {/* Footer note */}
          <p className="mt-6 text-center text-[11px] text-slate-400 leading-relaxed">
            This link was sent to your registered email address.<br />
            If you did not request a password reset,{' '}
            <a
              href="mailto:nshekschool@yahoo.com"
              className="text-emerald-600 hover:underline"
            >
              contact support
            </a>
            .
          </p>
        </div>
      </main>

      <Footer />
    </>
  )
}
