import { ArrowRight, CheckCircle2, ClipboardList, FileText, GraduationCap, MapPin, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Seo from '@/components/Seo';
import { Breadcrumbs } from '@/components/Breadcrumbs';

const steps = [
  {
    title: 'Review the school and admissions information',
    description: 'Understand the school identity, academic expectations, and the learning environment before applying.',
    icon: ClipboardList,
  },
  {
    title: 'Complete the online form',
    description: 'Provide your personal details, guardian information, academic background, and supporting school information.',
    icon: FileText,
  },
  {
    title: 'Academic review and follow-up',
    description: 'The school reviews submitted information and provides updates through the applicant tracking portal.',
    icon: GraduationCap,
  },
];

export default function AdmissionsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Seo
        title="Admissions at Nyagatare Secondary School | Apply and Track Your Progress"
        description="Read key admissions information for Nyagatare Secondary School in Rwanda, including the application process, applicant tracking, and how to apply online."
        path="/admissions"
        keywords={[
          'Nyagatare Secondary School admissions',
          'Rwanda secondary school admissions',
          'apply to Nyagatare Secondary School',
          'school application Rwanda',
          'NSS application portal',
        ]}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Admissions at Nyagatare Secondary School',
          url: 'https://nyagatare-secondary-school.vercel.app/admissions',
          description: 'Admissions information and application process for Nyagatare Secondary School in Nyagatare District, Rwanda.',
          publisher: {
            '@type': 'School',
            name: 'Nyagatare Secondary School',
            url: 'https://nyagatare-secondary-school.vercel.app/',
          },
        }}
      />

      <Header />
      <main id="main-content" className="pb-20 pt-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Admissions', href: '/admissions' }]} />

          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Admissions overview
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 md:text-5xl">
              Apply to Nyagatare Secondary School
            </h1>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-600">
              Prospective learners and families can submit an application online, share academic background, and track progress through the applicant portal as the school reviews each submission.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/enroll" className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700">
                Start application <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/applicant-portal" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-50">
                Check application status
              </Link>
            </div>
          </section>

          <section className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map(({ title, description, icon: Icon }) => (
              <article key={title} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">{title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{description}</p>
              </article>
            ))}
          </section>

          <section className="mt-14 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">What the application includes</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">A clear, practical admissions process</h2>
              <ul className="mt-6 space-y-4 text-slate-600">
                <li className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span>Applicant personal information, guardian contacts, and school history are submitted through the online form.</span>
                </li>
                <li className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span>Academic background and intended study interests are reviewed to confirm suitability for the school’s learning environment.</span>
                </li>
                <li className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span>Parents and applicants can track decisions through the applicant portal and review the latest school updates.</span>
                </li>
              </ul>
            </div>

            <aside className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6 sm:p-8">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">School location</p>
              <div className="mt-4 flex items-start gap-3 text-slate-700">
                <MapPin className="mt-0.5 h-5 w-5 text-rose-500" />
                <span>Nyagatare District, Eastern Province, Rwanda</span>
              </div>
              <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-bold text-slate-900">Need more information?</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">Visit the school homepage for academic and student-life information, or contact the school through the main contact section.</p>
                <Link to="/" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-emerald-700">
                  Visit homepage <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
