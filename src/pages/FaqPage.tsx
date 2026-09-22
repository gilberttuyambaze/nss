import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Seo from '@/components/Seo';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import FaqSection from '@/components/FaqSection';

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Seo
        title="Frequently Asked Questions | Nyagatare Secondary School"
        description="Find answers to common questions about Nyagatare Secondary School in Rwanda, admissions, school location, national examination preparation, and how to contact the school."
        path="/faq"
        keywords={[
          'Nyagatare Secondary School questions',
          'school admissions Nyagatare',
          'Nyagatare school FAQs',
          'Why choose Nyagatare Secondary School',
          'Nyagatare school contact',
        ]}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Where is Nyagatare Secondary School located?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Nyagatare Secondary School is located in Nyagatare District, Eastern Province, Rwanda.',
              },
            },
            {
              '@type': 'Question',
              name: 'How can I apply to Nyagatare Secondary School?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Applicants can begin with the online admissions form and track their status through the applicant portal.',
              },
            },
            {
              '@type': 'Question',
              name: 'Does the school support national examination preparation?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. The school focuses on academic excellence, discipline, and structured preparation for national examination success.',
              },
            },
          ],
        }}
      />

      <Header />
      <main id="main-content" className="pb-20 pt-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'FAQ', href: '/faq' }]} />
          <div className="rounded-[2rem] border border-slate-200 bg-white/70 p-4 shadow-sm backdrop-blur-sm sm:p-6">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">Help for families</p>
                <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                  Frequently asked questions
                </h1>
              </div>
            </div>
          </div>
          <div className="mt-8">
            <FaqSection />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
