import { useEffect, useState } from 'react'
import { BarChart3, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getAnalyticsConsent, setAnalyticsConsent } from '@/lib/analytics'

/** Non-blocking consent for anonymous website measurement. */
export default function AnalyticsConsentBanner() {
  const [choice, setChoice] = useState<'granted' | 'denied' | null>(null)

  useEffect(() => setChoice(getAnalyticsConsent()), [])
  if (choice) return null

  const choose = (value: 'granted' | 'denied') => {
    setAnalyticsConsent(value)
    setChoice(value)
  }

  return (
    <aside className="fixed bottom-3 left-3 right-3 z-[1100] mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:bottom-5 sm:p-5" role="dialog" aria-label="Analytics preference">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><BarChart3 className="h-4 w-4" /></div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-900">Help improve the NSS website</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">We use privacy-conscious, anonymous analytics for page use and device trends. We do not collect messages, form contents, passwords, GPS, or personal profiles. <Link to="/privacy" className="font-semibold text-emerald-700 underline underline-offset-2">Learn more</Link></p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => choose('granted')} className="min-h-10 rounded-full bg-emerald-600 px-4 text-xs font-bold text-white transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2">Accept analytics</button>
            <button type="button" onClick={() => choose('denied')} className="min-h-10 rounded-full border border-slate-200 px-4 text-xs font-bold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2">Decline</button>
          </div>
        </div>
        <button type="button" onClick={() => choose('denied')} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close analytics preference"><X className="h-4 w-4" /></button>
      </div>
    </aside>
  )
}
