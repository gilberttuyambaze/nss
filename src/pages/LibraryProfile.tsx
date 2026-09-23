import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Save,
  ShieldCheck,
  UserRound,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import LibraryLayout from '@/components/library/LibraryLayout'
import { useAuth } from '@/contexts/AuthContext'
import { updateAccessProfileRecord } from '@/services/firestoreService'
import { sendPasswordResetEmail } from '@/lib/communityEmail'

export default function LibraryProfile() {
  const { user, accessProfile, updateOwnAuthProfile, refreshAccessProfile } = useAuth()
  const [name, setName] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPass, setShowCurrentPass] = useState(false)
  const [showNewPass, setShowNewPass] = useState(false)
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    setName(user?.displayName || accessProfile.displayName || '')
  }, [accessProfile.displayName, user?.displayName])

  const save = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!user) return
    if (!name.trim()) {
      setMessage({ text: 'Please enter your name.', type: 'error' })
      return
    }
    if (newPassword && newPassword.length < 6) {
      setMessage({ text: 'New password must be at least 6 characters.', type: 'error' })
      return
    }
    if (newPassword && newPassword !== confirmPassword) {
      setMessage({ text: 'New passwords do not match.', type: 'error' })
      return
    }

    setSaving(true)
    setMessage(null)
    try {
      await updateOwnAuthProfile({ displayName: name.trim(), currentPassword, newPassword })
      await updateAccessProfileRecord(user.uid, {
        displayName: name.trim(),
        fullName: name.trim(),
        updated_at: new Date().toISOString(),
      })
      await refreshAccessProfile()
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setMessage({ text: 'Your reader profile has been successfully updated.', type: 'success' })
    } catch (error) {
      setMessage({
        text: error instanceof Error ? error.message : 'Unable to update your profile.',
        type: 'error',
      })
    } finally {
      setSaving(false)
    }
  }

  const resetPassword = async () => {
    if (resetting || resetSent) return
    const email = user?.email
    if (!email) {
      setMessage({ text: 'No email address is associated with this account.', type: 'error' })
      return
    }
    setResetting(true)
    setMessage(null)
    try {
      // Server generates the real Firebase reset link (returnOobLink=true) and
      // sends ONLY the Brevo-branded email. Firebase's own email is never sent.
      await sendPasswordResetEmail(
        email,
        user?.displayName || accessProfile.displayName || 'Reader',
      )
      setResetSent(true)
      setMessage({
        text: `✓ A password-reset link has been sent to ${email}. Check your inbox.`,
        type: 'success',
      })
    } catch (error) {
      setMessage({
        text: error instanceof Error ? error.message : 'Unable to send the password-reset link.',
        type: 'error',
      })
    } finally {
      setResetting(false)
    }
  }

  return (
    <LibraryLayout>
      <main className="mx-auto max-w-lg px-4 py-6 sm:py-8">
        {/* Navigation Breadcrumb */}
        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/library"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 transition-colors hover:text-[#009d83]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Library</span>
          </Link>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400">
            <ShieldCheck className="h-3 w-3" />
            <span>Secure Profile</span>
          </div>
        </div>

        {/* Compact Middle-Sized Profile Card */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-xl ring-1 ring-slate-900/5">
          {/* Card Header */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-[#007d69] px-5 py-5 text-white">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 shadow-inner backdrop-blur-sm">
                <UserRound className="h-6 w-6 text-emerald-300" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-black tracking-tight text-white">Reader Profile</h1>
                <p className="text-xs text-emerald-100/90">Manage your NSS Digital Library credentials & security.</p>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={save} className="space-y-5 p-5 sm:p-6 text-slate-900">
            {/* Status Alert Message */}
            {message && (
              <div
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs font-semibold ${
                  message.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-rose-200 bg-rose-50 text-rose-900'
                }`}
              >
                {message.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                )}
                <span>{message.text}</span>
              </div>
            )}

            {/* Account Details */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="library-profile-name" className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Full Name
                </Label>
                <Input
                  id="library-profile-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                  className="h-10 rounded-xl border-slate-300 bg-slate-50/80 font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#009d83] focus:bg-white focus:ring-2 focus:ring-[#009d83]/20"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="library-profile-email" className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Sign-In Email
                </Label>
                <Input
                  id="library-profile-email"
                  value={user?.email || ''}
                  disabled
                  className="h-10 cursor-not-allowed rounded-xl border-slate-200 bg-slate-100 font-medium text-slate-600"
                />
              </div>
            </div>

            {/* Change Password Card */}
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 space-y-3.5">
              <div className="flex items-start gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#009d83] text-white">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">Change Password</h2>
                  <p className="mt-0.5 text-[11px] text-slate-600 leading-snug">
                    Enter your current password to set a new one, or request a reset link below.
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div className="space-y-1">
                  <Label htmlFor="library-current-password" className="text-[11px] font-bold text-slate-700 uppercase">
                    Current Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="library-current-password"
                      type={showCurrentPass ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(event) => setCurrentPassword(event.target.value)}
                      placeholder="••••••••"
                      className="h-9 rounded-lg border-slate-300 bg-white pr-9 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#009d83]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showCurrentPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="library-new-password" className="text-[11px] font-bold text-slate-700 uppercase">
                      New Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="library-new-password"
                        type={showNewPass ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        placeholder="Min 6 characters"
                        className="h-9 rounded-lg border-slate-300 bg-white pr-9 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#009d83]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass(!showNewPass)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showNewPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="library-confirm-password" className="text-[11px] font-bold text-slate-700 uppercase">
                      Confirm New
                    </Label>
                    <Input
                      id="library-confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder="Repeat new password"
                      className="h-9 rounded-lg border-slate-300 bg-white text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#009d83]"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetPassword}
                  disabled={resetting || resetSent}
                  className={[
                    'mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-200',
                    resetSent
                      ? 'bg-emerald-50 border border-emerald-300 text-emerald-700 cursor-default'
                      : resetting
                      ? 'bg-[#009d83]/10 border border-[#009d83]/30 text-[#009d83] cursor-wait'
                      : 'bg-white border border-slate-300 text-slate-700 hover:border-[#009d83] hover:bg-[#009d83]/5 hover:text-[#009d83] shadow-sm hover:shadow',
                  ].join(' ')}
                >
                  {resetSent ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Reset link sent — check your inbox</span>
                    </>
                  ) : resetting ? (
                    <>
                      <Mail className="h-3.5 w-3.5 animate-pulse" />
                      <span>Sending reset link…</span>
                    </>
                  ) : (
                    <>
                      <Mail className="h-3.5 w-3.5" />
                      <span>Send me a password-reset link</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2">
              <Button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto rounded-xl bg-[#009d83] px-6 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:bg-[#008972] hover:shadow-lg disabled:opacity-50"
              >
                <Save className="mr-2 h-4 w-4" />
                {saving ? 'Saving Changes...' : 'Save Profile Changes'}
              </Button>
            </div>
          </form>
        </section>
      </main>
    </LibraryLayout>
  )
}
