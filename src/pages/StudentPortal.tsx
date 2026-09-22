import React, { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Search, FileText, Clock, CheckCircle, XCircle, AlertCircle, Sparkles, ArrowRight, ArrowLeft } from 'lucide-react'
import { getApplicationByApplicationId } from '@/services/firestoreService'
import { Application } from '@/types/database'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Seo from '@/components/Seo'
import { ScrollReveal } from '@/components/ScrollReveal'

const StudentPortal: React.FC = () => {
  const [searchParams] = useSearchParams()
  const [applicationId, setApplicationId] = useState('')
  const [application, setApplication] = useState<Application | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadApplication = async (nextApplicationId: string) => {
    if (!nextApplicationId.trim()) {
      setApplication(null)
      setError('Please enter your application ID')
      return
    }

    setLoading(true)
    setError('')

    try {
      const result = await getApplicationByApplicationId(nextApplicationId.trim())
      if (result) {
        setApplication(result)
      } else {
        setApplication(null)
        setError('Application not found. Please check your application ID and try again.')
      }
    } catch (fetchError) {
      setApplication(null)
      setError('Failed to fetch application. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const queryApplicationId = searchParams.get('applicationId')
    if (queryApplicationId) {
      setApplicationId(queryApplicationId)
      void loadApplication(queryApplicationId)
    }
  }, [searchParams])

  useEffect(() => {
    if (application && (application.status === 'admitted' || application.status === 'rejected')) {
      window.setTimeout(() => {
        document.getElementById('decision-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 150)
    }
  }, [application])

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault()
    await loadApplication(applicationId)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-5 w-5 text-amber-600" />
      case 'review':
        return <AlertCircle className="h-5 w-5 text-nss-blue" />
      case 'admitted':
        return <CheckCircle className="h-5 w-5 text-emerald-600" />
      case 'rejected':
        return <XCircle className="h-5 w-5 text-rose-600" />
      case 'waitlist':
        return <Clock className="h-5 w-5 text-amber-600" />
      default:
        return <FileText className="h-5 w-5 text-slate-600" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-amber-100 text-amber-900 border border-amber-200">Pending Review</Badge>
      case 'review':
        return <Badge className="bg-blue-100 text-nss-blue border border-blue-200">Under Committee Review</Badge>
      case 'admitted':
        return <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-300">Admission Offered</Badge>
      case 'rejected':
        return <Badge className="bg-rose-100 text-rose-800 border border-rose-300">Not Admitted</Badge>
      case 'waitlist':
        return <Badge className="bg-amber-100 text-amber-800 border border-amber-300">Waitlisted</Badge>
      default:
        return <Badge className="bg-slate-100 text-slate-800">Submitted</Badge>
    }
  }

  const getStatusMessage = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Your application has been received and is queued for preliminary review by our admissions department.'
      case 'review':
        return 'Your application is actively being evaluated by the Academic Committee and the Director of Studies.'
      case 'admitted':
        return 'Congratulations! An offer of admission has been granted. Please review your decision notice and complete registration.'
      case 'rejected':
        return 'A final admissions decision has been recorded. Please read the note below from the school leadership.'
      case 'waitlist':
        return 'Your application has been placed on the admissions waitlist. We will notify you if an opening becomes available.'
      default:
        return 'Status information is being processed.'
    }
  }

  const decisionMessage = application?.decision_notes || application?.admin_notes || ''

  return (
    <>
      <Seo
        title="Applicant Portal & Decision Tracker | Nyagatare Secondary School"
        description="Track your application status, review admissions decisions, and continue onboarding through the official Nyagatare Secondary School applicant portal."
        path="/applicant-portal"
        robots="noindex,nofollow"
      />
      <Header />
      <main id="main-content" className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#fffdf7_100%)] pb-20 pt-32">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6">
          {/* Header Banner */}
          <ScrollReveal animation="fade-up">
            <div className="mb-10 rounded-[2.5rem] border border-slate-200/80 bg-white/95 px-6 py-10 text-center shadow-lg sm:px-10">
              <div className="mb-4 flex items-center justify-center">
                <Link to="/" className="inline-flex items-center text-sm font-semibold text-nss-navy hover:text-nss-blue transition-colors">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to NSS Home
                </Link>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-nss-navy/15 bg-nss-navy/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-nss-navy mb-4">
                <Sparkles className="h-3.5 w-3.5 text-nss-blue" />
                Admissions Status Tracker
              </div>
              <h1 className="text-4xl font-extrabold text-slate-900 md:text-5xl tracking-tight">
                Applicant Decision Portal
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 md:text-lg leading-relaxed">
                Check real-time admissions status, view decision letters, and activate your student account.
              </p>
            </div>
          </ScrollReveal>

          {/* Search Application Form */}
          <ScrollReveal animation="fade-up" delay={50}>
            <Card className="mb-8 rounded-[2rem] border border-slate-200/80 bg-white shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-xl font-bold text-slate-900">
                  <Search className="mr-2.5 h-5 w-5 text-nss-blue" />
                  Track Your Application
                </CardTitle>
                <CardDescription className="text-sm text-slate-600">
                  Enter the unique tracking ID assigned upon form submission (e.g. <span className="font-mono font-medium text-nss-navy">APP-2026-XXXXXX</span>).
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 pt-2">
                <form onSubmit={handleSearch} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="applicationId" className="text-sm font-semibold text-slate-800">
                      Application Tracking ID
                    </Label>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <Input
                        id="applicationId"
                        name="applicationId"
                        autoComplete="off"
                        placeholder="e.g. APP-2026-123456"
                        value={applicationId}
                        onChange={(event) => setApplicationId(event.target.value)}
                        className="rounded-xl border-slate-200 font-mono focus-visible:ring-nss-blue sm:max-w-md"
                      />
                      <Button
                        type="submit"
                        disabled={loading}
                        className="bg-nss-navy hover:bg-nss-blue text-white font-semibold rounded-xl px-6 shadow-md transition-all"
                      >
                        {loading ? 'Verifying...' : 'Track Application'}
                      </Button>
                    </div>
                  </div>

                  {error ? (
                    <Alert variant="destructive" className="rounded-xl border-rose-200 bg-rose-50 text-rose-800">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  ) : null}
                </form>
              </CardContent>
            </Card>
          </ScrollReveal>

          {/* Result Card */}
          {application ? (
            <ScrollReveal animation="fade-up" delay={80}>
              <Card className="overflow-hidden rounded-[2.5rem] border border-slate-200/80 bg-white shadow-xl">
                <div className="h-3 w-full bg-[linear-gradient(90deg,#082B63_0%,#0969E8_50%,#159447_100%)]" />
                <CardHeader className="border-b border-slate-100 bg-slate-50/40 p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Application Record</p>
                      <CardTitle className="mt-1 text-2xl font-bold text-slate-900">
                        {application.first_name} {application.last_name}
                      </CardTitle>
                    </div>
                    {getStatusBadge(application.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-8 p-6 sm:p-8">
                  {/* Status Banner */}
                  <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5">
                    <div className="rounded-xl bg-white p-2.5 shadow-sm">
                      {getStatusIcon(application.status)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Official Status Notice</h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">{getStatusMessage(application.status)}</p>
                    </div>
                  </div>

                  {/* Information Grid */}
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="rounded-2xl border border-slate-100 bg-slate-50/40 p-5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-nss-navy mb-3">Applicant Profile</h4>
                      <div className="space-y-2 text-sm text-slate-700">
                        <div><span className="font-semibold text-slate-900">Tracking ID:</span> <span className="font-mono text-xs">{application.application_id}</span></div>
                        <div><span className="font-semibold text-slate-900">Grade Level:</span> {application.applying_grade}</div>
                        <div><span className="font-semibold text-slate-900">Academic Year:</span> {application.academic_year}</div>
                        <div><span className="font-semibold text-slate-900">Previous School:</span> {application.previous_school}</div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-100 bg-slate-50/40 p-5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-nss-navy mb-3">Evaluation Timeline</h4>
                      <div className="space-y-2 text-sm text-slate-700">
                        <div><span className="font-semibold text-slate-900">Submitted:</span> {new Date(application.created_at).toLocaleDateString()}</div>
                        {application.reviewed_at ? (
                          <div><span className="font-semibold text-slate-900">Reviewed On:</span> {new Date(application.reviewed_at).toLocaleDateString()}</div>
                        ) : null}
                        {application.reviewed_by ? (
                          <div><span className="font-semibold text-slate-900">Reviewed By:</span> {application.reviewed_by}</div>
                        ) : null}
                        {application.score > 0 ? (
                          <div><span className="font-semibold text-slate-900">Assessment Score:</span> <span className="font-bold text-nss-blue">{application.score}%</span></div>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Official Decision Message */}
                  {decisionMessage ? (
                    <section id="decision-section" className="scroll-mt-28">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">School Decision Letter</h4>
                      <div
                        className={`rounded-2xl border p-5 text-sm leading-relaxed ${
                          application.status === 'admitted'
                            ? 'border-emerald-200 bg-emerald-50/60 text-emerald-950'
                            : application.status === 'rejected'
                              ? 'border-rose-200 bg-rose-50/60 text-rose-950'
                              : 'border-blue-200 bg-blue-50/60 text-slate-900'
                        }`}
                      >
                        <p className="font-bold text-base mb-1">
                          {application.status === 'admitted'
                            ? 'Official Offer of Admission'
                            : application.status === 'rejected'
                              ? 'Admissions Review Outcome'
                              : 'Committee Communication'}
                        </p>
                        <p className="whitespace-pre-line">{decisionMessage}</p>
                      </div>
                    </section>
                  ) : null}

                  {/* Next Step Action */}
                  <div className="border-t border-slate-100 pt-6">
                    <h4 className="text-sm font-bold text-slate-900 mb-2">Next Steps for Applicant</h4>
                    <div className="text-sm text-slate-600">
                      {application.status === 'pending' ? (
                        <p>Your application is currently awaiting initial document verification. Check back within 3-5 school days.</p>
                      ) : null}
                      {application.status === 'review' ? (
                        <p>The academic panel is currently processing interviews and score placements.</p>
                      ) : null}
                      {application.status === 'admitted' ? (
                        <div className="space-y-3">
                          <p>Congratulations! Proceed to create your official digital student credentials.</p>
                          {application.applicant_signup_url ? (
                            <Button asChild className="bg-nss-green hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-md">
                              <a href={application.applicant_signup_url}>
                                Complete Digital Account Setup
                                <ArrowRight className="ml-2 h-4 w-4" />
                              </a>
                            </Button>
                          ) : null}
                        </div>
                      ) : null}
                      {application.status === 'waitlist' ? (
                        <p>We are currently confirming admitted registrations and will contact your parent/guardian directly if a vacancy arises.</p>
                      ) : null}
                      {application.status === 'rejected' ? (
                        <p>If you have any questions regarding this decision, you may contact the admissions committee.</p>
                      ) : null}
                    </div>
                  </div>

                  {/* Support Notice */}
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 text-xs text-slate-600 space-y-1">
                    <p className="font-bold text-slate-800">Admissions Office Support Desk</p>
                    <p>Email: <a href="mailto:admissions@nyagataress.edu.rw" className="text-nss-blue font-medium underline">admissions@nyagataress.edu.rw</a> • Tel: +250 788 123 456</p>
                    <p>Office Hours: Monday - Friday, 8:00 AM - 5:00 PM CAT</p>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          ) : null}
        </div>
      </main>
      <Footer />
    </>
  )
}

export default StudentPortal
