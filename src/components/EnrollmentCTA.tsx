import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const EnrollmentCTA = () => {
  return (
    <section id="enroll" className="relative overflow-hidden bg-gradient-to-br from-nss-navy via-[#0c397c] to-nss-navy py-20">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(9,105,232,0.2),_transparent_60%)]" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center text-white mb-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-blue-300">
            Admissions Journey
          </span>
          <h2 className="mt-4 text-3xl md:text-5xl font-extrabold tracking-tight">
            A modern application path into NSS
          </h2>
          <p className="mt-4 text-lg text-slate-200 max-w-3xl mx-auto leading-relaxed">
            From application submission to applicant portal access, our admissions flow is designed to be clear, digital, and supportive for families.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="rounded-3xl border border-white/10 bg-white/[0.07] backdrop-blur shadow-xl">
            <CardContent className="p-8 text-center text-white">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-nss-blue/20 text-2xl font-bold text-blue-300 border border-nss-blue/30 shadow-inner">
                1
              </div>
              <h3 className="text-xl font-bold mb-3">Submit Application</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Complete the digital form with applicant information, optional codes, and academic report details.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border border-white/10 bg-white/[0.07] backdrop-blur shadow-xl">
            <CardContent className="p-8 text-center text-white">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-nss-green/20 text-2xl font-bold text-emerald-300 border border-nss-green/30 shadow-inner">
                2
              </div>
              <h3 className="text-xl font-bold mb-3">Review and Decision</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Admissions leaders review the application, save notes, and publish a clear applicant decision.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border border-white/10 bg-white/[0.07] backdrop-blur shadow-xl">
            <CardContent className="p-8 text-center text-white">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 text-2xl font-bold text-amber-300 border border-amber-500/30 shadow-inner">
                3
              </div>
              <h3 className="text-xl font-bold mb-3">Secure Onboarding</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Accepted applicants continue with a one-time secure account link into the NSS digital platform.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-14">
          <Link to="/enroll">
            <Button 
              size="lg"
              className="rounded-2xl bg-white px-8 py-6 text-base font-bold text-nss-navy shadow-xl shadow-black/20 hover:bg-slate-100 hover:scale-105 transition-all"
            >
              Start Application
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default EnrollmentCTA;
