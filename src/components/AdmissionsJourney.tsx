import { ArrowRight, CheckCircle, FileText, Laptop, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { ScrollReveal, ScrollRevealContainer } from './ScrollReveal';

interface FunnelStep {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  icon: typeof FileText;
}

const steps: FunnelStep[] = [
  {
    number: '01',
    title: 'Discover & Choose',
    subtitle: 'Academic Combinations',
    description: 'Review our science, ICT, and humanities curriculum streams and verify eligibility requirements.',
    icon: Sparkles,
  },
  {
    number: '02',
    title: 'Submit Online Form',
    subtitle: 'Digital Application',
    description: 'Provide applicant profile, parent/guardian contacts, and previous academic transcripts online.',
    icon: FileText,
  },
  {
    number: '03',
    title: 'Academic Review',
    subtitle: 'Admissions Assessment',
    description: 'Our committee evaluates academic standing and conducts diagnostic verification.',
    icon: UserCheck,
  },
  {
    number: '04',
    title: 'Decision & Status',
    subtitle: 'Applicant Portal',
    description: 'Check real-time application updates and admission letter decisions with your Application ID.',
    icon: ShieldCheck,
  },
  {
    number: '05',
    title: 'Enroll & Join',
    subtitle: 'Welcome to NSS',
    description: 'Complete fee enrollment and activate your student workspace on the NSS Digital System.',
    icon: Laptop,
  },
];

export function AdmissionsJourney() {
  return (
    <section id="admissions" className="py-24 bg-[#009d83] border-y border-emerald-700/50 relative overflow-hidden">
      {/* Soft Ambient Background Highlights */}
      <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-white/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-emerald-300/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <ScrollReveal animation="fade-up" className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-white shadow-2xs backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
            Admissions Process
          </div>
          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
            Your <span className="text-[#F59E0B]">5-step journey</span> to joining NSS
          </h2>
          <p className="mt-4 text-base sm:text-lg text-emerald-50/90 leading-relaxed">
            A transparent, streamlined digital admissions process designed to guide prospective learners and families from application to campus enrollment.
          </p>
        </ScrollReveal>

        {/* 5-Step Process Roadmap */}
        <ScrollRevealContainer animation="fade-up" stagger={100} className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-14">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isAmber = index % 2 === 1;
            const accentText = isAmber ? 'text-[#F59E0B]' : 'text-[#059669]';
            const accentBg = isAmber ? 'bg-[#F59E0B]/10 text-[#F59E0B]' : 'bg-[#059669]/10 text-[#059669]';
            const hoverBg = isAmber ? 'group-hover:bg-[#F59E0B]' : 'group-hover:bg-[#059669]';

            return (
              <div
                key={step.number}
                className="relative flex flex-col justify-between rounded-2xl border border-white/20 bg-white p-6 shadow-xl transition-all duration-300 hover:shadow-2xl hover:border-emerald-300 hover:-translate-y-1 group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className={`text-2xl font-black font-mono ${accentText}`}>
                      {step.number}
                    </span>
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${accentBg} ${hoverBg} group-hover:text-white transition-colors`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mb-1">{step.title}</h3>
                  <div className={`text-[11px] font-bold uppercase tracking-wider mb-2 ${accentText}`}>
                    {step.subtitle}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.description}</p>
                </div>

                <div className={`mt-6 pt-4 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-semibold ${accentText}`}>
                  <CheckCircle className={`h-3.5 w-3.5 ${accentText}`} /> Step {index + 1} of 5
                </div>
              </div>
            );
          })}
        </ScrollRevealContainer>

        {/* Action Banner */}
        <ScrollReveal animation="zoom-in" delay={150}>
          <div className="rounded-3xl border border-white/20 bg-white shadow-2xl p-8 md:p-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="max-w-2xl text-center lg:text-left">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Ready to begin your application?
              </h3>
              <p className="mt-2 text-slate-600 text-sm sm:text-base leading-relaxed">
                Applications are reviewed on a <span className="text-[#F59E0B] font-bold">rolling basis</span>. Prepare your academic transcripts and start the online submission in <span className="text-[#059669] font-bold">less than 10 minutes</span>.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3.5 shrink-0">
              <Button
                asChild
                size="lg"
                className="bg-[#00E575] hover:bg-[#00c966] text-slate-950 font-bold px-7 rounded-full shadow-md shadow-emerald-950/20"
              >
                <Link to="/enroll">
                  Start Online Application
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-slate-300 bg-white text-slate-800 hover:bg-slate-50 font-semibold rounded-full"
              >
                <Link to="/applicant-portal">
                  Track Existing Application
                </Link>
              </Button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

export default AdmissionsJourney;
