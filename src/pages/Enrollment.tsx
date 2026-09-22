import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowRight, Check, CheckCircle2, FileText, Link2, Sparkles, User, Users, GraduationCap } from 'lucide-react'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Seo from '@/components/Seo'
import { ScrollReveal } from '@/components/ScrollReveal'
import { getApplicationsSettings, submitPublicApplication, subscribeApplicationsSettings } from '@/services/firestoreService'

type ApplicationFormState = {
  first_name: string
  last_name: string
  date_of_birth: string
  gender: 'male' | 'female' | 'other' | ''
  address: string
  phone: string
  email: string
  guardian_name: string
  guardian_relationship: string
  guardian_phone: string
  guardian_email: string
  guardian_occupation: string
  emergency_contact: string
  urubuto_id: string
  sdms_code: string
  report_link: string
  previous_school: string
  applying_grade: string
  academic_year: string
  preferred_subjects: string
  achievements: string
  motivation: string
}

const initialFormState: ApplicationFormState = {
  first_name: '',
  last_name: '',
  date_of_birth: '',
  gender: '',
  address: '',
  phone: '',
  email: '',
  guardian_name: '',
  guardian_relationship: '',
  guardian_phone: '',
  guardian_email: '',
  guardian_occupation: '',
  emergency_contact: '',
  urubuto_id: '',
  sdms_code: '',
  report_link: '',
  previous_school: '',
  applying_grade: '',
  academic_year: '2026',
  preferred_subjects: '',
  achievements: '',
  motivation: '',
}

const steps = [
  { label: 'Personal Information', icon: User },
  { label: 'Guardian Information', icon: Users },
  { label: 'Academic Background', icon: GraduationCap },
  { label: 'Review & Submit', icon: FileText },
]

const normalizeOptionalUrl = (value: string) => {
  const trimmed = value.trim()
  if (!trimmed) return ''

  const candidates = trimmed.startsWith('http://') || trimmed.startsWith('https://')
    ? [trimmed]
    : [`https://${trimmed}`, trimmed]

  for (const candidate of candidates) {
    try {
      const parsed = new URL(candidate)
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.toString()
      }
    } catch (error) {
      continue
    }
  }

  throw new Error('Report link must be a valid http or https URL.')
}

export default function Enrollment() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formState, setFormState] = useState<ApplicationFormState>(initialFormState)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [applicationsOpen, setApplicationsOpen] = useState(true)
  const [applicationsUpdatedAt, setApplicationsUpdatedAt] = useState<string | null>(null)
  const [success, setSuccess] = useState<{
    applicationId: string
    signupUrl?: string
    decisionUrl: string
  } | null>(null)

  const totalSteps = steps.length
  const progress = (currentStep / totalSteps) * 100
  const safeReviewReportLink = (() => {
    try {
      return normalizeOptionalUrl(formState.report_link)
    } catch (error) {
      return ''
    }
  })()

  const updateField = <K extends keyof ApplicationFormState>(field: K, value: ApplicationFormState[K]) => {
    setFormState((current) => ({ ...current, [field]: value }))
  }

  useEffect(() => {
    getApplicationsSettings().then((settings) => {
      setApplicationsOpen(settings.isOpen)
      setApplicationsUpdatedAt(settings.updated_at)
    })

    const unsubscribe = subscribeApplicationsSettings((settings) => {
      setApplicationsOpen(settings.isOpen)
      setApplicationsUpdatedAt(settings.updated_at)
    })

    return unsubscribe
  }, [])

  const stepErrors = useMemo(() => {
    if (currentStep === 1) {
      return !formState.first_name || !formState.last_name || !formState.date_of_birth || !formState.gender || !formState.address || !formState.email
    }
    if (currentStep === 2) {
      return !formState.guardian_name || !formState.guardian_relationship || !formState.guardian_phone
    }
    if (currentStep === 3) {
      return !formState.previous_school || !formState.applying_grade || !formState.academic_year || !formState.motivation
    }
    return false
  }, [currentStep, formState])

  const nextStep = () => {
    if (currentStep === 3) {
      try {
        const normalizedReportLink = normalizeOptionalUrl(formState.report_link)
        if (normalizedReportLink !== formState.report_link) {
          updateField('report_link', normalizedReportLink)
        }
      } catch (validationError) {
        setError(validationError instanceof Error ? validationError.message : 'Please provide a valid report link.')
        return
      }
    }

    if (currentStep < totalSteps && !stepErrors) {
      setCurrentStep((current) => current + 1)
      setError('')
      return
    }

    if (stepErrors) {
      setError('Please complete the required fields before continuing.')
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((current) => current - 1)
      setError('')
    }
  }

  const handleSubmit = async () => {
    if (!applicationsOpen) {
      setError('Applications are currently closed. Please try again later.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const normalizedReportLink = normalizeOptionalUrl(formState.report_link)

      const application = await submitPublicApplication({
        origin: window.location.origin,
        application: {
          ...formState,
          report_link: normalizedReportLink,
          gender: formState.gender || 'other',
          status: 'pending',
          score: 0,
          admin_notes: '',
        },
      })

      setSuccess({
        applicationId: application.application_id,
        signupUrl: application.applicant_signup_url,
        decisionUrl: `${window.location.origin}/applicant-portal?applicationId=${encodeURIComponent(application.application_id)}`,
      })

      if (application.applicant_signup_url) {
        setTimeout(() => {
          window.location.assign(application.applicant_signup_url as string)
        }, 3000)
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to submit application.')
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <>
        <Seo
          title="Application Submitted | Nyagatare Secondary School Admissions"
          description="Your Nyagatare Secondary School application has been submitted. Review your application ID, applicant portal, and account creation next steps."
          path="/enroll"
        />
        <Header />
        <main id="main-content" className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#f0fdf4_50%,#fffdf7_100%)] pb-20 pt-32">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal animation="fade-up">
              <Card className="overflow-hidden border-slate-200/80 bg-white/95 shadow-xl">
                <div className="h-3 w-full bg-[linear-gradient(90deg,#082B63_0%,#0969E8_50%,#159447_100%)]" />
                <CardHeader className="pb-4 pt-8 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-slate-900 md:text-3xl">
                    Application Submitted Successfully
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 p-6 sm:p-8">
                  <p className="text-center text-slate-600">
                    Your application has been received and registered. Your official tracking ID is:
                  </p>
                  <div className="rounded-2xl border border-nss-blue/20 bg-blue-50/60 p-4 text-center">
                    <p className="text-xs font-semibold uppercase tracking-widest text-nss-blue">Application Tracking ID</p>
                    <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-nss-navy">{success.applicationId}</p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
                    <p className="text-sm font-semibold text-slate-900">Applicant Decision Portal Link</p>
                    <p className="mt-1 text-xs text-slate-500">Bookmark this URL to track real-time admission decisions:</p>
                    <p className="mt-2 break-all font-mono text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200">{success.decisionUrl}</p>
                    <div className="mt-4">
                      <Button asChild className="bg-nss-navy text-white hover:bg-nss-navy/90 shadow-md">
                        <a href={success.decisionUrl}>
                          Open Decision Portal
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  </div>

                  {success.signupUrl ? (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
                      <div className="flex items-center gap-2 text-amber-900">
                        <Sparkles className="h-5 w-5 text-nss-warm" />
                        <p className="text-sm font-semibold">One-Time Secure Account Onboarding</p>
                      </div>
                      <p className="mt-2 text-sm text-slate-700">
                        You can now create your applicant account. You will be redirected automatically in a few seconds, or you can click below:
                      </p>
                      <div className="mt-4">
                        <Button className="bg-nss-blue hover:bg-nss-blue/90 text-white shadow-md" asChild>
                          <a href={success.signupUrl}>
                            Create Applicant Account
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-600">
                      No applicant email was provided for automatic account setup. Please contact the admissions desk at <span className="font-medium text-slate-900">admissions@nyagataress.edu.rw</span>.
                    </p>
                  )}
                </CardContent>
              </Card>
            </ScrollReveal>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Seo
        title="Admissions Application | Nyagatare Secondary School"
        description="Apply to Nyagatare Secondary School through the online admissions form, submit applicant details, and begin your applicant portal access."
        path="/enroll"
        keywords={[
          'Nyagatare Secondary School admissions',
          'apply to school in Rwanda',
          'secondary school admissions Rwanda',
          'Nyagatare District school admissions',
          'Rwanda STEM school application',
        ]}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Nyagatare Secondary School Admissions',
          url: 'https://www.nyagataress.edu.rw/enroll',
          about: {
            '@type': 'School',
            name: 'Nyagatare Secondary School',
          },
        }}
      />
      <Header />
      <main id="main-content" className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#fffdf7_100%)] pb-20 pt-32">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          {!applicationsOpen ? (
            <ScrollReveal animation="fade-down">
              <Card className="mb-8 border-amber-200 bg-amber-50/80">
                <CardContent className="p-6">
                  <p className="text-lg font-semibold text-slate-900">Applications are currently closed.</p>
                  <p className="mt-2 text-sm text-slate-700">
                    Admissions intake has been paused by school leadership. Please check back later or contact the admissions office.
                  </p>
                  {applicationsUpdatedAt ? (
                    <p className="mt-2 text-xs text-slate-500">Last updated {new Date(applicationsUpdatedAt).toLocaleString()}</p>
                  ) : null}
                </CardContent>
              </Card>
            </ScrollReveal>
          ) : null}

          {/* Academic Banner Header */}
          <ScrollReveal animation="fade-up">
            <div className="mb-8 rounded-[2.5rem] border border-slate-200/80 bg-white/95 px-6 py-10 text-center shadow-lg sm:px-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-nss-navy/15 bg-nss-navy/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-nss-navy mb-4">
                <Sparkles className="h-3.5 w-3.5 text-nss-blue" />
                Admissions Intake 2026-2027
              </div>
              <h1 className="mb-4 text-4xl font-extrabold text-slate-900 md:text-5xl tracking-tight">
                Student Enrollment Application
              </h1>
              <p className="mx-auto max-w-2xl text-base text-slate-600 md:text-lg leading-relaxed">
                Join Nyagatare Secondary School and start your academic journey in Rwanda's premier STEM & Leadership hub.
              </p>
            </div>
          </ScrollReveal>

          {/* Progress Tracker Card */}
          <ScrollReveal animation="fade-up" delay={80}>
            <Card className="mb-8 border-slate-200/80 bg-white/90 shadow-md">
              <CardContent className="p-6">
                <div className="mb-3 flex justify-between items-center text-sm font-semibold">
                  <span className="text-slate-800">
                    Step {currentStep} of {totalSteps}: <span className="text-nss-blue font-bold">{steps[currentStep - 1].label}</span>
                  </span>
                  <span className="rounded-full bg-nss-blue/10 px-3 py-1 font-mono text-xs font-bold text-nss-blue">
                    {Math.round(progress)}%
                  </span>
                </div>
                <Progress value={progress} className="h-2.5 bg-slate-100 mb-6" />

                {/* Step Pills */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {steps.map((step, index) => {
                    const isCompleted = index + 1 < currentStep
                    const isCurrent = index + 1 === currentStep
                    const StepIcon = step.icon

                    return (
                      <div
                        key={step.label}
                        className={`flex items-center gap-2.5 rounded-xl border p-2.5 transition-all ${
                          isCurrent
                            ? 'border-nss-blue/40 bg-blue-50/80 font-medium text-nss-navy shadow-sm'
                            : isCompleted
                              ? 'border-emerald-200 bg-emerald-50/50 text-emerald-800'
                              : 'border-slate-100 bg-slate-50/50 text-slate-400'
                        }`}
                      >
                        <div
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isCurrent
                              ? 'bg-nss-blue text-white'
                              : isCompleted
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {isCompleted ? <Check className="h-3.5 w-3.5" /> : index + 1}
                        </div>
                        <span className="truncate text-xs font-medium">{step.label}</span>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>

          {/* Form Content Card */}
          <ScrollReveal animation="fade-up" delay={120}>
            <Card className="border-slate-200/80 bg-white shadow-lg">
              <CardHeader className="border-b border-slate-100 bg-slate-50/40 pb-5">
                <CardTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-nss-blue" />
                  {steps[currentStep - 1].label}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 p-6 sm:p-8">
                {error ? (
                  <p className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
                    {error}
                  </p>
                ) : null}

                {currentStep === 1 ? (
                  <div className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label htmlFor="firstName" className="text-slate-800 font-medium">First Name *</Label>
                        <Input
                          id="firstName"
                          name="firstName"
                          autoComplete="given-name"
                          value={formState.first_name}
                          onChange={(event) => updateField('first_name', event.target.value)}
                          placeholder="e.g. Jean"
                          className="mt-1.5 focus-visible:ring-nss-blue"
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName" className="text-slate-800 font-medium">Last Name *</Label>
                        <Input
                          id="lastName"
                          name="lastName"
                          autoComplete="family-name"
                          value={formState.last_name}
                          onChange={(event) => updateField('last_name', event.target.value)}
                          placeholder="e.g. Mugisha"
                          className="mt-1.5 focus-visible:ring-nss-blue"
                        />
                      </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label htmlFor="dateOfBirth" className="text-slate-800 font-medium">Date of Birth *</Label>
                        <Input
                          id="dateOfBirth"
                          name="dateOfBirth"
                          type="date"
                          autoComplete="bday"
                          value={formState.date_of_birth}
                          onChange={(event) => updateField('date_of_birth', event.target.value)}
                          className="mt-1.5 focus-visible:ring-nss-blue"
                        />
                      </div>
                      <div>
                        <Label htmlFor="gender" className="text-slate-800 font-medium">Gender *</Label>
                        <Select value={formState.gender} onValueChange={(value: 'male' | 'female' | 'other') => updateField('gender', value)}>
                          <SelectTrigger id="gender" className="mt-1.5 focus:ring-nss-blue">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="address" className="text-slate-800 font-medium">Home Address / District *</Label>
                      <Textarea
                        id="address"
                        name="address"
                        autoComplete="street-address"
                        value={formState.address}
                        onChange={(event) => updateField('address', event.target.value)}
                        placeholder="e.g. Nyagatare District, Eastern Province, Rwanda"
                        className="mt-1.5 focus-visible:ring-nss-blue"
                      />
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label htmlFor="phone" className="text-slate-800 font-medium">Phone Number</Label>
                        <Input
                          id="phone"
                          name="phone"
                          autoComplete="tel"
                          value={formState.phone}
                          onChange={(event) => updateField('phone', event.target.value)}
                          placeholder="+250 788 000 000"
                          className="mt-1.5 focus-visible:ring-nss-blue"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email" className="text-slate-800 font-medium">Applicant Email *</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={formState.email}
                          onChange={(event) => updateField('email', event.target.value)}
                          placeholder="student@example.rw"
                          className="mt-1.5 focus-visible:ring-nss-blue"
                        />
                      </div>
                    </div>
                  </div>
                ) : null}

                {currentStep === 2 ? (
                  <div className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label htmlFor="guardianName" className="text-slate-800 font-medium">Guardian Full Name *</Label>
                        <Input
                          id="guardianName"
                          name="guardianName"
                          autoComplete="name"
                          value={formState.guardian_name}
                          onChange={(event) => updateField('guardian_name', event.target.value)}
                          placeholder="Full name of parent/guardian"
                          className="mt-1.5 focus-visible:ring-nss-blue"
                        />
                      </div>
                      <div>
                        <Label htmlFor="relationship" className="text-slate-800 font-medium">Relationship *</Label>
                        <Select value={formState.guardian_relationship} onValueChange={(value) => updateField('guardian_relationship', value)}>
                          <SelectTrigger id="relationship" className="mt-1.5 focus:ring-nss-blue">
                            <SelectValue placeholder="Select relationship" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="parent">Parent</SelectItem>
                            <SelectItem value="guardian">Legal Guardian</SelectItem>
                            <SelectItem value="relative">Relative</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label htmlFor="guardianPhone" className="text-slate-800 font-medium">Guardian Phone *</Label>
                        <Input
                          id="guardianPhone"
                          name="guardianPhone"
                          autoComplete="tel"
                          value={formState.guardian_phone}
                          onChange={(event) => updateField('guardian_phone', event.target.value)}
                          placeholder="+250 788 123 456"
                          className="mt-1.5 focus-visible:ring-nss-blue"
                        />
                      </div>
                      <div>
                        <Label htmlFor="guardianEmail" className="text-slate-800 font-medium">Guardian Email</Label>
                        <Input
                          id="guardianEmail"
                          name="guardianEmail"
                          type="email"
                          autoComplete="email"
                          value={formState.guardian_email}
                          onChange={(event) => updateField('guardian_email', event.target.value)}
                          placeholder="guardian@example.com"
                          className="mt-1.5 focus-visible:ring-nss-blue"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="occupation" className="text-slate-800 font-medium">Guardian Occupation</Label>
                      <Input
                        id="occupation"
                        name="guardianOccupation"
                        autoComplete="organization-title"
                        value={formState.guardian_occupation}
                        onChange={(event) => updateField('guardian_occupation', event.target.value)}
                        placeholder="e.g. Agronomist / Civil Servant / Business"
                        className="mt-1.5 focus-visible:ring-nss-blue"
                      />
                    </div>

                    <div>
                      <Label htmlFor="emergencyContact" className="text-slate-800 font-medium">Emergency Contact *</Label>
                      <Input
                        id="emergencyContact"
                        name="emergencyContact"
                        autoComplete="off"
                        value={formState.emergency_contact}
                        onChange={(event) => updateField('emergency_contact', event.target.value)}
                        placeholder="Name and telephone number"
                        className="mt-1.5 focus-visible:ring-nss-blue"
                      />
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label htmlFor="urubutoId" className="text-slate-800 font-medium">Urubuto ID</Label>
                        <Input
                          id="urubutoId"
                          name="urubutoId"
                          autoComplete="off"
                          value={formState.urubuto_id}
                          onChange={(event) => updateField('urubuto_id', event.target.value)}
                          placeholder="Optional Urubuto identifier"
                          className="mt-1.5 focus-visible:ring-nss-blue"
                        />
                      </div>
                      <div>
                        <Label htmlFor="sdmsCode" className="text-slate-800 font-medium">SDMS Code</Label>
                        <Input
                          id="sdmsCode"
                          name="sdmsCode"
                          autoComplete="off"
                          value={formState.sdms_code}
                          onChange={(event) => updateField('sdms_code', event.target.value)}
                          placeholder="Optional SDMS code"
                          className="mt-1.5 focus-visible:ring-nss-blue"
                        />
                      </div>
                    </div>
                  </div>
                ) : null}

                {currentStep === 3 ? (
                  <div className="space-y-6">
                    <div>
                      <Label htmlFor="previousSchool" className="text-slate-800 font-medium">Previous School *</Label>
                      <Input
                        id="previousSchool"
                        name="previousSchool"
                        autoComplete="organization"
                        value={formState.previous_school}
                        onChange={(event) => updateField('previous_school', event.target.value)}
                        placeholder="Name of your previous school"
                        className="mt-1.5 focus-visible:ring-nss-blue"
                      />
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label htmlFor="gradeLevel" className="text-slate-800 font-medium">Applying for Grade *</Label>
                        <Select value={formState.applying_grade} onValueChange={(value) => updateField('applying_grade', value)}>
                          <SelectTrigger id="gradeLevel" className="mt-1.5 focus:ring-nss-blue">
                            <SelectValue placeholder="Select grade level" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Grade 7 (S1)">Grade 7 (S1 - O Level)</SelectItem>
                            <SelectItem value="Grade 8 (S2)">Grade 8 (S2 - O Level)</SelectItem>
                            <SelectItem value="Grade 9 (S3)">Grade 9 (S3 - O Level)</SelectItem>
                            <SelectItem value="Grade 10 (S4)">Grade 10 (S4 - A Level)</SelectItem>
                            <SelectItem value="Grade 11 (S5)">Grade 11 (S5 - A Level)</SelectItem>
                            <SelectItem value="Grade 12 (S6)">Grade 12 (S6 - A Level)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="academicYear" className="text-slate-800 font-medium">Academic Year *</Label>
                        <Select value={formState.academic_year} onValueChange={(value) => updateField('academic_year', value)}>
                          <SelectTrigger id="academicYear" className="mt-1.5 focus:ring-nss-blue">
                            <SelectValue placeholder="Select academic year" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="2026">2026</SelectItem>
                            <SelectItem value="2027">2027</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="subjects" className="text-slate-800 font-medium">Preferred STEM / Academic Combination</Label>
                      <Textarea
                        id="subjects"
                        name="preferredSubjects"
                        autoComplete="off"
                        value={formState.preferred_subjects}
                        onChange={(event) => updateField('preferred_subjects', event.target.value)}
                        placeholder="e.g. Mathematics, Physics, Computer Science (MPC) or Biology, Chemistry (BCG)"
                        className="mt-1.5 focus-visible:ring-nss-blue"
                      />
                    </div>

                    <div>
                      <Label htmlFor="achievements" className="text-slate-800 font-medium">Academic Achievements & Recognitions</Label>
                      <Textarea
                        id="achievements"
                        name="achievements"
                        autoComplete="off"
                        value={formState.achievements}
                        onChange={(event) => updateField('achievements', event.target.value)}
                        placeholder="Describe previous academic awards, science competition results, or leadership roles"
                        className="mt-1.5 focus-visible:ring-nss-blue"
                      />
                    </div>

                    <div>
                      <Label htmlFor="reportLink" className="text-slate-800 font-medium">Online Report / Academic File Link</Label>
                      <Input
                        id="reportLink"
                        name="reportLink"
                        autoComplete="url"
                        value={formState.report_link}
                        onChange={(event) => updateField('report_link', event.target.value)}
                        placeholder="https://drive.google.com/... or https://dropbox.com/..."
                        className="mt-1.5 focus-visible:ring-nss-blue font-mono text-sm"
                      />
                      <p className="mt-1.5 text-xs text-slate-500">
                        Paste a shareable `http` or `https` link to a report card, Google Drive folder, OneDrive file, or cloud document.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-nss-blue/20 bg-blue-50/50 p-4">
                      <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-nss-blue/10 p-2 text-nss-blue">
                          <Link2 className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">Document Verification Support</p>
                          <p className="mt-0.5 text-xs text-slate-600">
                            Our admissions committee directly reviews submitted links. Ensure permissions allow viewing by our academic team.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="motivation" className="text-slate-800 font-medium">Statement of Motivation *</Label>
                      <Textarea
                        id="motivation"
                        name="motivation"
                        autoComplete="off"
                        value={formState.motivation}
                        onChange={(event) => updateField('motivation', event.target.value)}
                        placeholder="Tell us about your academic aspirations and why you want to join Nyagatare Secondary School"
                        rows={4}
                        className="mt-1.5 focus-visible:ring-nss-blue"
                      />
                    </div>
                  </div>
                ) : null}

                {currentStep === 4 ? (
                  <div className="space-y-6">
                    <div className="rounded-2xl border border-nss-blue/20 bg-blue-50/60 p-5">
                      <h3 className="text-base font-bold text-nss-navy">Review Your Application Before Submission</h3>
                      <p className="mt-1 text-sm text-slate-600">
                        Your information will be securely saved into the NSS Admissions Database and evaluated by the Headmaster, DOS, and Admissions Committee.
                      </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-nss-blue">Applicant Details</p>
                        <p className="mt-2 text-base font-bold text-slate-900">{formState.first_name} {formState.last_name}</p>
                        <p className="text-sm text-slate-600">{formState.email}</p>
                        <p className="text-sm text-slate-600">{formState.phone || 'No phone provided'}</p>
                        <p className="mt-2 text-xs text-slate-500">Gender: {formState.gender || 'Not specified'} • DOB: {formState.date_of_birth}</p>
                      </div>

                      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-nss-blue">Academic Placement</p>
                        <p className="mt-2 text-base font-bold text-slate-900">{formState.applying_grade}</p>
                        <p className="text-sm text-slate-600">Academic Year {formState.academic_year}</p>
                        <p className="text-sm text-slate-600">Previous: {formState.previous_school}</p>
                        <p className="mt-2 text-xs text-slate-500">Urubuto: {formState.urubuto_id || 'None'} • SDMS: {formState.sdms_code || 'None'}</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-nss-blue">Motivation & Submission Documents</p>
                      <p className="mt-2 text-sm text-slate-700 italic">"{formState.motivation}"</p>
                      <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                        <span className="font-semibold text-slate-900">Report Link:</span>
                        {safeReviewReportLink ? (
                          <a
                            href={safeReviewReportLink}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-xs text-nss-blue underline underline-offset-2 hover:text-nss-navy truncate max-w-md"
                          >
                            {safeReviewReportLink}
                          </a>
                        ) : (
                          <span className="text-slate-400">None provided</span>
                        )}
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* Stepper Buttons */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-6">
                  <Button
                    variant="outline"
                    onClick={prevStep}
                    disabled={currentStep === 1 || submitting}
                    className="border-slate-200 hover:bg-slate-50 text-slate-700"
                  >
                    Previous Step
                  </Button>

                  <div className="space-x-4">
                    {currentStep < totalSteps ? (
                      <Button
                        onClick={nextStep}
                        className="bg-nss-blue hover:bg-nss-navy text-white shadow-md transition-all"
                        disabled={submitting || !applicationsOpen}
                      >
                        Continue
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        className="bg-nss-green hover:bg-emerald-700 text-white shadow-md transition-all font-semibold"
                        disabled={submitting || !applicationsOpen}
                        onClick={handleSubmit}
                      >
                        {submitting ? 'Submitting Application...' : 'Submit Application Now'}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>

          <div className="mt-8 text-center text-sm text-slate-500">
            Need assistance with your application? Contact our Admissions Office at <a href="mailto:admissions@nyagataress.edu.rw" className="font-medium text-nss-navy underline">admissions@nyagataress.edu.rw</a> or call <span className="font-medium text-slate-700">+250 788 123 456</span>.
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
