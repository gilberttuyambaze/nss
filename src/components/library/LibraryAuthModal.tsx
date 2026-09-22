import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { OptimisticButton } from '@/components/ui/optimistic-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  BookOpen,
  Mail,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  User,
  GraduationCap,
  AlertCircle,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
} from 'lucide-react';
import { requestLibraryOtp, verifyLibraryOtpAndRegister } from '@/services/firestoreService';
import { LibraryReaderProfile } from '@/types/database';
import { useAuth } from '@/contexts/AuthContext';
import { auth } from '@/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';

interface LibraryAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (reader: LibraryReaderProfile) => void;
  initialMode?: 'register' | 'login';
}

export const LibraryAuthModal: React.FC<LibraryAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialMode = 'login',
}) => {
  const { signIn, refreshAccessProfile, requestPasswordReset } = useAuth();
  const [mode, setMode] = useState<'register' | 'login'>(initialMode);
  const [step, setStep] = useState<'form' | 'otp' | 'success'>('form');

  // Registration & Login fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [grade, setGrade] = useState('Senior 1');
  const [otpCode, setOtpCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successReader, setSuccessReader] = useState<LibraryReaderProfile | null>(null);
  const [countdown, setCountdown] = useState(0);

  const resetForm = () => {
    setStep('form');
    setOtpCode('');
    setPassword('');
    setErrorMessage('');
    setLoading(false);
  };

  const handleModeChange = (newMode: 'register' | 'login') => {
    setMode(newMode);
    resetForm();
  };

  // Direct Sign In with Email/Username and Password (NO OTP needed for existing users!)
  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    try {
      setLoading(true);
      const res = await signIn(email.trim(), password.trim());

      if (res.error) {
        const msg = res.error.message || '';
        if (msg.includes('user-not-found') || msg.includes('invalid-credential') || msg.includes('wrong-password')) {
          setErrorMessage('Invalid email or password. If you are a new reader, please create an account first.');
        } else {
          setErrorMessage(msg || 'Authentication failed. Please check your credentials.');
        }
        return;
      }

      // Successful sign in
      const displayName = auth.currentUser?.displayName || email.split('@')[0];
      const readerProfile: LibraryReaderProfile = {
        id: auth.currentUser?.uid || `reader-${Date.now()}`,
        uid: auth.currentUser?.uid || `reader-${Date.now()}`,
        email: email.trim().toLowerCase(),
        fullName: displayName,
        role: 'Student',
        grade: 'Active Reader',
        verified: true,
        totalBooksRead: 0,
        totalReadingMinutes: 0,
        activeBookmarks: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      localStorage.setItem('nss_library_reader', JSON.stringify(readerProfile));
      if (onSuccess) onSuccess(readerProfile);
      onClose();
    } catch (err: unknown) {
      const errorObj = err as Error;
      setErrorMessage(errorObj.message || 'Failed to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setErrorMessage('');
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Enter your email address first, then request a password reset.');
      return;
    }
    try {
      setLoading(true);
      await requestPasswordReset(email.trim());
      setErrorMessage('');
      window.alert('A password-reset link has been sent to your email address.');
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to send the password-reset email.');
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Send OTP via Brevo for New Account Registration
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }

    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    if (!password || password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    try {
      setLoading(true);
      await requestLibraryOtp(email.trim(), fullName.trim(), grade);
      setStep('otp');
      setCountdown(60);
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err: unknown) {
      console.error('OTP request error:', err);
      const errorObj = err as Error;
      setErrorMessage(errorObj.message || 'Failed to send verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP, Create Firebase Auth User, and Finalize Registration
  const handleVerifyOtpAndCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (otpCode.trim().length !== 6) {
      setErrorMessage('Please enter the complete 6-digit verification code.');
      return;
    }

    try {
      setLoading(true);

      // 1. Create Firebase Auth user account
      let firebaseUid = '';
      try {
        const userCred = await createUserWithEmailAndPassword(auth, email.trim(), password.trim());
        firebaseUid = userCred.user.uid;
        await updateProfile(userCred.user, { displayName: fullName.trim() });
      } catch (authErr: any) {
        if (authErr.code === 'auth/email-already-in-use') {
          // If already registered in auth, try signing in
          const signRes = await signIn(email.trim(), password.trim());
          if (signRes.error) {
            throw new Error('An account with this email already exists. Please sign in with your password.');
          }
          firebaseUid = auth.currentUser?.uid || '';
        } else {
          throw authErr;
        }
      }

      // 2. Validate OTP in Firestore, register reader profile, and send Brevo Welcome Email
      const reader = await verifyLibraryOtpAndRegister({
        email: email.trim(),
        code: otpCode.trim(),
        fullName: fullName.trim(),
        grade,
        uid: firebaseUid,
      });

      // 3. Save reader profile to localStorage & refresh app auth context
      localStorage.setItem('nss_library_reader', JSON.stringify(reader));
      await refreshAccessProfile();

      setSuccessReader(reader);
      setStep('success');

      if (onSuccess) {
        onSuccess(reader);
      }
    } catch (err: unknown) {
      console.error('Registration error:', err);
      const errorObj = err as Error;
      setErrorMessage(errorObj.message || 'Invalid code or registration issue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;
    try {
      setLoading(true);
      setErrorMessage('');
      await requestLibraryOtp(email.trim(), fullName.trim() || 'NSS Reader', grade);
      setCountdown(60);
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err: unknown) {
      const errorObj = err as Error;
      setErrorMessage(errorObj.message || 'Failed to resend verification code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
          setTimeout(resetForm, 300);
        }
      }}
    >
      <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-white border border-slate-200 shadow-2xl rounded-3xl">
        {/* Modal Top Banner */}
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-[#009d83] p-6 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-36 h-36 bg-[#009d83]/20 rounded-full blur-2xl -mr-10 -mt-10" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-[#4ade80] border border-white/20 shadow-inner">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <DialogTitle className="text-lg font-black text-white tracking-tight">
                {mode === 'register' ? 'Join NSS Digital Library' : 'Welcome Back, Scholar'}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-300 font-medium">
                Unified Authentication • Digital Textbooks & Socratic AI Tutor
              </DialogDescription>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          {step === 'form' && (
            <div className="mt-4 flex rounded-xl bg-slate-950/60 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => handleModeChange('login')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  mode === 'login'
                    ? 'bg-[#009d83] text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In with Password
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('register')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  mode === 'register'
                    ? 'bg-[#009d83] text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
              <div className="leading-tight">{errorMessage}</div>
            </div>
          )}

          {/* MODE A: SIGN IN (Direct Email/Username + Password, NO OTP needed!) */}
          {mode === 'login' && step === 'form' && (
            <form onSubmit={handlePasswordSignIn} className="space-y-4">
              <div>
                <Label htmlFor="login-email" className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#009d83]" />
                  <span>Email Address / Username</span>
                </Label>
                <Input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="student@example.com or user@nss.rw"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl border-slate-200 text-sm focus-visible:ring-[#009d83]"
                />
              </div>

              <div>
                <Label htmlFor="login-password" className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[#009d83]" />
                  <span>Password</span>
                </Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-xl border-slate-200 text-sm pr-10 focus-visible:ring-[#009d83]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <OptimisticButton
                type="submit"
                pending={loading}
                pendingLabel="Signing in…"
                className="w-full bg-[#009d83] hover:bg-[#008972] text-white font-bold py-2.5 rounded-xl shadow-md flex items-center justify-center gap-2 mt-2 cursor-pointer"
              >
                <><span>Sign In</span><ArrowRight className="h-4 w-4" /></>
              </OptimisticButton>

              <div className="flex items-center justify-between pt-2 text-xs">
                <span className="text-slate-500">New to NSS Library?</span>
                <button
                  type="button"
                  onClick={() => handleModeChange('register')}
                  className="font-bold text-[#009d83] hover:underline"
                >
                  Create an account →
                </button>
              </div>

              <button
                type="button"
                onClick={handlePasswordReset}
                disabled={loading}
                className="block w-full text-center text-xs font-semibold text-slate-500 transition-colors hover:text-[#009d83] hover:underline"
              >
                Forgot your password? Send a reset link
              </button>

              <div className="text-center pt-2">
                <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#009d83]" />
                  <span>NSS Unified System & Library Authentication</span>
                </div>
              </div>
            </form>
          )}

          {/* MODE B: CREATE ACCOUNT (1-Time Brevo Email OTP Verification) */}
          {mode === 'register' && step === 'form' && (
            <form onSubmit={handleRequestOtp} className="space-y-3.5">
              <div>
                <Label htmlFor="reg-fullName" className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-[#009d83]" />
                  <span>Full Name</span>
                </Label>
                <Input
                  id="reg-fullName"
                  type="text"
                  required
                  placeholder="e.g. Marie Claire Uwase"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="rounded-xl border-slate-200 text-sm focus-visible:ring-[#009d83]"
                />
              </div>

              <div>
                <Label htmlFor="reg-email" className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#009d83]" />
                  <span>Email Address (For 1-Time Verification)</span>
                </Label>
                <Input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="student@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl border-slate-200 text-sm focus-visible:ring-[#009d83]"
                />
              </div>

              <div>
                <Label htmlFor="reg-password" className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[#009d83]" />
                  <span>Create Password</span>
                </Label>
                <div className="relative">
                  <Input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-xl border-slate-200 text-sm pr-10 focus-visible:ring-[#009d83]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <Label htmlFor="reg-grade" className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5 text-[#009d83]" />
                  <span>Academic Level / Role</span>
                </Label>
                <select
                  id="reg-grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm text-slate-800 font-medium focus:border-[#009d83] focus:outline-none focus:ring-1 focus:ring-[#009d83]"
                >
                  <option value="Senior 1">Senior 1 (Ordinary Level)</option>
                  <option value="Senior 2">Senior 2 (Ordinary Level)</option>
                  <option value="Senior 3">Senior 3 (Ordinary Level)</option>
                  <option value="Senior 4">Senior 4 (Advanced Level)</option>
                  <option value="Senior 5">Senior 5 (Advanced Level)</option>
                  <option value="Senior 6">Senior 6 (Advanced Level)</option>
                  <option value="Teacher / Faculty">Teacher / Faculty</option>
                  <option value="Parent / Guardian">Parent / Guardian</option>
                  <option value="General Scholar">General Scholar / Visitor</option>
                </select>
              </div>

              <OptimisticButton
                type="submit"
                pending={loading}
                pendingLabel="Verification code requested…"
                className="w-full bg-[#009d83] hover:bg-[#008972] text-white font-bold py-2.5 rounded-xl shadow-md flex items-center justify-center gap-2 mt-2 cursor-pointer"
              >
                <><span>Send Verification Code</span><ArrowRight className="h-4 w-4" /></>
              </OptimisticButton>

              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-slate-500">Already registered?</span>
                <button
                  type="button"
                  onClick={() => handleModeChange('login')}
                  className="font-bold text-[#009d83] hover:underline"
                >
                  Sign in directly →
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: ENTER BREVO 6-DIGIT OTP CODE */}
          {mode === 'register' && step === 'otp' && (
            <form onSubmit={handleVerifyOtpAndCreateAccount} className="space-y-4">
              <div className="text-center space-y-1 mb-3">
                <div className="h-10 w-10 mx-auto rounded-full bg-emerald-50 text-[#009d83] flex items-center justify-center">
                  <Mail className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">1-Time Email Verification</h4>
                <p className="text-xs text-slate-500">
                  Enter the 6-digit Brevo code sent to <span className="font-semibold text-slate-700">{email}</span>
                </p>
              </div>

              <div>
                <Label htmlFor="otp" className="text-xs font-bold text-slate-700 mb-1 block text-center">
                  6-Digit Verification Code
                </Label>
                <Input
                  id="otp"
                  type="text"
                  maxLength={6}
                  required
                  placeholder="• • • • • •"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  className="rounded-xl border-slate-200 text-center font-mono tracking-widest text-lg font-bold text-slate-900 focus-visible:ring-[#009d83] h-12"
                  autoFocus
                />
              </div>

              <OptimisticButton
                type="submit"
                disabled={otpCode.length !== 6}
                pending={loading}
                pendingLabel="Creating account…"
                className="w-full bg-[#009d83] hover:bg-[#008972] text-white font-bold py-2.5 rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <><CheckCircle2 className="h-4 w-4" /><span>Verify Code & Complete Account</span></>
              </OptimisticButton>

              <div className="flex items-center justify-between pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="text-slate-500 hover:text-slate-900 font-medium"
                >
                  ← Edit Information
                </button>

                <button
                  type="button"
                  disabled={countdown > 0 || loading}
                  onClick={handleResendOtp}
                  className={`font-semibold ${
                    countdown > 0
                      ? 'text-slate-400 cursor-not-allowed'
                      : 'text-[#009d83] hover:underline cursor-pointer'
                  }`}
                >
                  {countdown > 0 ? `Resend code (${countdown}s)` : 'Resend code'}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: REGISTRATION SUCCESS CELEBRATION */}
          {mode === 'register' && step === 'success' && successReader && (
            <div className="text-center py-4 space-y-4 animate-in zoom-in-95">
              <div className="h-14 w-14 mx-auto rounded-full bg-emerald-100 text-[#009d83] flex items-center justify-center shadow-inner">
                <Sparkles className="h-7 w-7 animate-bounce" />
              </div>

              <div>
                <h3 className="text-base font-black text-slate-900">Welcome to NSS Library!</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Account verified for <span className="font-bold text-[#009d83]">{successReader.fullName}</span> ({successReader.grade})
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1.5 text-slate-600">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#009d83]" />
                  <span>Permanent Account Active</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Your account is verified. For future visits, you can sign in directly with your email and password without needing an OTP code.
                </p>
              </div>

              <Button
                onClick={onClose}
                className="w-full bg-[#009d83] hover:bg-[#008972] text-white font-bold py-2.5 rounded-xl shadow-md cursor-pointer"
              >
                Start Exploring Textbooks & Socratic AI
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LibraryAuthModal;
