import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'
import Seo from '@/components/Seo'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { ScrollReveal } from '@/components/ScrollReveal'
import { ArrowLeft, Home, Compass } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#fffdf7_100%)] flex flex-col justify-between">
      <Seo
        title="Page Not Found (404) | Nyagatare Secondary School"
        description="The requested page could not be found on the Nyagatare Secondary School portal."
        path="/404"
        robots="noindex,nofollow"
      />
      <Header />

      <main className="pb-20 pt-36 px-4 flex-1 flex items-center justify-center">
        <ScrollReveal animation="fade-up">
          <div className="mx-auto max-w-lg text-center rounded-[2.5rem] border border-slate-200/80 bg-white p-8 sm:p-12 shadow-xl">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-nss-blue">
              <Compass className="h-10 w-10 animate-spin" style={{ animationDuration: '10s' }} />
            </div>
            <h1 className="font-extrabold text-7xl text-nss-navy tracking-tight">404</h1>
            <h2 className="mt-3 text-2xl font-bold text-slate-900">Page Not Found</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              The page you are looking for might have been removed, renamed, or is temporarily unavailable.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild className="bg-nss-navy hover:bg-nss-blue text-white font-semibold rounded-xl shadow-md transition-all">
                <Link to="/">
                  <Home className="mr-2 h-4 w-4" />
                  Return Home
                </Link>
              </Button>
              <Button
                variant="outline"
                className="border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl"
                onClick={() => window.history.back()}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Go Back
              </Button>
            </div>
          </div>
        </ScrollReveal>
      </main>

      <Footer />
    </div>
  )
}
