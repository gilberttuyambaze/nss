import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Seo from '@/components/Seo'
import { ScrollReveal } from '@/components/ScrollReveal'
import { CheckCircle2, AlertCircle, Clock, ArrowRight, HeartHandshake } from 'lucide-react'

export default function DonationCompletePage() {
  const search = useSearchParams()[0]
  const navigate = useNavigate()
  const [status, setStatus] = useState<'pending' | 'completed' | 'failed' | 'refunded'>('pending')
  const [message, setMessage] = useState('Verifying your payment transaction with provider...')

  useEffect(() => {
    const txRef = search.get('tx_ref')
    const transactionId = search.get('transaction_id')

    const verify = async () => {
      try {
        const res = await fetch('/api/donations-verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transaction_id: transactionId, tx_ref: txRef }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data?.error || 'Verify failed')

        setStatus(data.status || 'pending')
        setMessage(
          data.status === 'completed'
            ? 'Thank you for your generous contribution to Nyagatare Secondary School. Your payment has been confirmed.'
            : data.status === 'failed'
              ? 'Payment was not completed. Please try again or choose another payment method.'
              : 'Payment is being processed by the financial provider. We will update the status shortly.'
        )
      } catch (error) {
        setStatus('pending')
        setMessage('We could not verify the payment instantly. Please contact our finance office with your reference code.')
      }
    }

    if (txRef && transactionId) {
      void verify()
    } else {
      setMessage('No payment transaction reference detected in URL. Please reach out to the finance desk.')
    }
  }, [search])

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#fffdf7_100%)] flex flex-col justify-between">
      <Seo
        title="Donation Verification Status | Nyagatare Secondary School"
        description="Donation payment verification status for Nyagatare Secondary School development and STEM programs."
        path="/donation-complete"
        robots="noindex,nofollow"
      />
      <Header />

      <main className="pb-20 pt-36 px-4">
        <div className="mx-auto max-w-xl">
          <ScrollReveal animation="fade-up">
            <Card className="overflow-hidden rounded-[2.5rem] border border-slate-200/80 bg-white shadow-xl">
              <div className="h-3 w-full bg-[linear-gradient(90deg,#082B63_0%,#0969E8_50%,#159447_100%)]" />
              <CardHeader className="text-center pt-8 pb-4">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-nss-blue">
                  {status === 'completed' ? (
                    <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                  ) : status === 'failed' ? (
                    <AlertCircle className="h-8 w-8 text-rose-600" />
                  ) : (
                    <HeartHandshake className="h-8 w-8 text-nss-blue" />
                  )}
                </div>
                <CardTitle className="text-2xl font-bold text-slate-900">
                  Donation Contribution Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 p-6 sm:p-8 pt-0 text-center">
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Transaction Status</p>
                  <p
                    className={`mt-1 text-lg font-bold ${
                      status === 'completed'
                        ? 'text-emerald-700'
                        : status === 'failed'
                          ? 'text-rose-700'
                          : 'text-nss-navy'
                    }`}
                  >
                    {status.toUpperCase()}
                  </p>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{message}</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                  <Button
                    className="bg-nss-navy hover:bg-nss-blue text-white font-semibold rounded-xl shadow-md transition-all"
                    onClick={() => navigate('/')}
                  >
                    Return to NSS Homepage
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>
      </main>

      <Footer />
    </div>
  )
}
