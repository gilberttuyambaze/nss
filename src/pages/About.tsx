import { ArrowRight, BookOpen, Building2, Cpu, GraduationCap, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Seo from '@/components/Seo';
import { Breadcrumbs } from '@/components/Breadcrumbs';

const pillars = [
  {
    title: 'Academic excellence',
    description: 'Our learning culture blends strong academic foundation, regular assessment, and student support around science, mathematics, and communication subjects.',
    icon: GraduationCap,
  },
  {
    title: 'STEM and digital learning',
    description: 'Science labs, computer access, and practical project work help learners connect theory to real problem-solving and innovation.',
    icon: Cpu,
  },
  {
    title: 'Discipline and character',
    description: 'The school culture places value on punctuality, responsibility, and respectful behaviour as part of student growth.',
    icon: ShieldCheck,
  },
  {
    title: 'Leadership and service',
    description: 'Students take part in school leadership, civic engagement, and collaborative community activities that strengthen confidence and initiative.',
    icon: Building2,
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Seo
        title="About Nyagatare Secondary School | Rwanda Secondary Education and Leadership"
        description="Learn about Nyagatare Secondary School in Rwanda: academic excellence, STEM learning, discipline, leadership, and the school community in Nyagatare District."
        path="/about"
        keywords={[
          'about Nyagatare Secondary School',
          'Nyagatare District school',
          'secondary school in Rwanda',
          'Rwanda school leadership',
          'STEM school Rwanda',
        ]}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'School',
          name: 'Nyagatare Secondary School',
          url: 'https://nyagatare-secondary-school.vercel.app/about',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Nyagatare District',
            addressRegion: 'Eastern Province',
            addressCountry: 'RW',
          },
          description: 'Nyagatare Secondary School is a secondary school in Nyagatare District, Rwanda, focused on academic excellence, STEM learning, discipline, and leadership.',
          telephone: '+250785972954',
          email: 'nshekschool@yahoo.com',
          sameAs: ['https://nyagatare-secondary-school.vercel.app/'],
        }}
      />

      <Header />
      <main id="main-content" className="pb-20 pt-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'About', href: '/about' }]} />

          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              About the school
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 md:text-5xl">
              Nyagatare Secondary School
            </h1>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-600">
              Nyagatare Secondary School is a Rwandan secondary education institution in Nyagatare District, Eastern Province, committed to academic excellence, responsible citizenship, STEM development, and strong student leadership.
            </p>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
              Parents and students often search for a school at Nyagatare, a good Nyagatare high school, or a school that matches academic goals and discipline. Nyagatare Secondary School is presented as a school focused on strong learning culture, orderly student life, and clear progression through national examination preparation and school development.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <MapPin className="h-4 w-4 text-rose-500" />
                  Location
                </div>
                <p className="mt-2 text-sm text-slate-600">Nyagatare District, Eastern Province, Rwanda</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <GraduationCap className="h-4 w-4 text-emerald-600" />
                  Focus
                </div>
                <p className="mt-2 text-sm text-slate-600">Academic quality, science learning, and student formation</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Cpu className="h-4 w-4 text-blue-600" />
                  Learning model
                </div>
                <p className="mt-2 text-sm text-slate-600">Practical STEM, digital systems, and school-wide mentoring</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <BookOpen className="h-4 w-4 text-amber-500" />
                  Community
                </div>
                <p className="mt-2 text-sm text-slate-600">Students, parents, staff, and school leadership working together</p>
              </div>
            </div>
          </section>

          <section className="mt-14">
            <div className="mb-6">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">What sets NSS apart</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">The school experience</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {pillars.map(({ title, description, icon: Icon }) => (
                <article key={title} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{description}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="mt-14 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">School culture</p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Built for meaningful learning and responsible citizenship</h2>
                <ul className="mt-6 space-y-4 text-slate-600">
                  <li className="flex gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    <span>Academic work is strengthened through structured revision, classroom discipline, and guided learning support.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    <span>Practical STEM classes and digital learning support give students regular chances to experiment, build, and reason.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    <span>School leadership, student clubs, and community initiatives help strengthen confidence, communication, and service.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    <span>For families searching for a school in Nyagatare or a secondary school in Rwanda with a clear academic direction, this page gives a direct overview of the school’s identity, focus, and structure.</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-6">
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Useful next steps</p>
                <div className="mt-4 space-y-3">
                  <Link to="/admissions" className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-900 transition-colors hover:border-emerald-200 hover:text-emerald-700">
                    Admissions overview <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/board-members" className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-900 transition-colors hover:border-emerald-200 hover:text-emerald-700">
                    Leadership and board <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/events" className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-900 transition-colors hover:border-emerald-200 hover:text-emerald-700">
                    School events calendar <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
