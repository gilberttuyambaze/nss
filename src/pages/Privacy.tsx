import { useEffect, useState } from 'react'
import { BarChart3, ShieldCheck } from 'lucide-react'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Seo from '@/components/Seo'
import { getAnalyticsConsent, setAnalyticsConsent } from '@/lib/analytics'

export default function Privacy() {
  const [choice, setChoice] = useState<'granted' | 'denied' | null>(null)

  useEffect(() => setChoice(getAnalyticsConsent()), [])
  const updateChoice = (next: 'granted' | 'denied') => {
    setAnalyticsConsent(next)
    setChoice(next)
  }

  return (
    <>
      <Seo
        title="Privacy & Analytics | Nyagatare Secondary School"
        description="How Nyagatare Secondary School uses privacy-conscious website analytics."
        path="/privacy"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Nyagatare Secondary School Privacy & Analytics',
          url: 'https://nyagatare-secondary-school.vercel.app/privacy',
          isPartOf: {
            '@type': 'WebSite',
            name: 'Nyagatare Secondary School',
            url: 'https://www.nyagataress.edu.rw/',
          },
          breadcrumb: {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://nyagatare-secondary-school.vercel.app/' },
              { '@type': 'ListItem', position: 2, name: 'Privacy & Analytics', item: 'https://nyagatare-secondary-school.vercel.app/privacy' },
            ],
          },
        }}
      />
      <Header />
      <main className="bg-slate-50 py-14 sm:py-20">
        <article className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><ShieldCheck className="h-6 w-6" /></div>
              <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">NSS website</p><h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Privacy & analytics</h1></div>
            </div>
            <div className="space-y-6 text-sm leading-7 text-slate-600">
              <p>NSS uses optional, first-party website analytics to understand which pages and services are useful. This helps staff improve admissions information, learning resources, and the public website.</p>
              <section><h2 className="font-bold text-slate-900">What is collected after you agree</h2><p>Anonymous page views, section and button use, approximate visible-time engagement, device type, browser, broad traffic source, and when the hosting provider supplies it, country code only.</p></section>
              <section><h2 className="font-bold text-slate-900">What is not collected</h2><p>We do not put your messages, form contents, passwords, names, email addresses, GPS coordinates, precise location, recordings, or IP address into website analytics.</p></section>
              <section><h2 className="font-bold text-slate-900">Your choice</h2><p>You can decline analytics without losing access to the public NSS website. Changing this setting affects future anonymous measurement.</p></section>
            </div>
            <section className="mt-8 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5" aria-labelledby="preference-title">
              <div className="flex items-center gap-2"><BarChart3 className="h-5 w-5 text-emerald-700" /><h2 id="preference-title" className="font-bold text-slate-900">Analytics preference</h2></div>
              <p className="mt-2 text-sm text-slate-600">Current setting: <strong className="text-slate-900">{choice === 'granted' ? 'Accepted' : choice === 'denied' ? 'Declined' : 'Not chosen'}</strong></p>
              <div className="mt-4 flex flex-wrap gap-3"><button type="button" onClick={() => updateChoice('granted')} className="min-h-10 rounded-full bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2">Accept analytics</button><button type="button" onClick={() => updateChoice('denied')} className="min-h-10 rounded-full border border-slate-300 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2">Decline analytics</button></div>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </>
  )
}
