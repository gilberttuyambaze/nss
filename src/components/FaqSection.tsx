import { motion } from 'framer-motion';
import { ArrowRight, CircleHelp, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const faqs = [
  {
    question: 'Where is Nyagatare Secondary School located?',
    answer:
      'Nyagatare Secondary School is located in Nyagatare District, Eastern Province, Rwanda. The school serves the local community and families seeking secondary education with a strong focus on academics, discipline, and student growth.',
  },
  {
    question: 'What is Nyagatare Secondary School known for?',
    answer:
      'Nyagatare Secondary School is known for academic excellence, discipline, STEM and digital learning, and student leadership in Nyagatare District. Families often look for a school that balances strong results with practical learning and responsible citizenship.',
  },
  {
    question: 'How can a student get placed at Nyagatare Secondary School?',
    answer:
      'Students who want a place at Nyagatare Secondary School should apply through the official school placement and admission process, and, where applicable, list Nyagatare Secondary School as their first choice when selecting schools. Strong academic performance matters, and students who work hard to achieve good grades and complete all required application information improve their chances of placement. Families should also stay updated through the applicant portal and school communication channels.',
  },
  {
    question: 'How can I get my child placed at a school during national examinations?',
    answer:
      'Families should follow the official school placement and admission process, choose schools carefully, and submit complete information during the national selection process. Where possible, a student should list Nyagatare Secondary School as a first choice and prepare well academically to improve placement chances.',
  },
  {
    question: 'How can I apply to Nyagatare Secondary School?',
    answer:
      'You can begin with the online admissions form on our website and complete the required details. Parents and applicants can also track progress through the applicant portal after submission. For government or allocated students, the school also works with official placement and admission processes managed through the relevant education channels.',
  },
  {
    question: 'Can parents track the progress of an application?',
    answer:
      'Yes. The application process includes applicant tracking, so families can monitor status updates and keep in touch with the admissions process through the school’s online system and applicant portal.',
  },
  {
    question: 'What makes Nyagatare Secondary School a strong choice for students?',
    answer:
      'The school focuses on academic excellence, responsible citizenship, STEM and digital learning, and student leadership. It also encourages practical learning, school discipline, and active participation in school life and community service.',
  },
  {
    question: 'Does the school support students preparing for national examinations?',
    answer:
      'Yes. The school is committed to strong academic preparation, discipline, and structured learning support that prepare students for national examination success and long-term educational growth.',
  },
  {
    question: 'Where can I find Nyagatare Secondary School contact information?',
    answer:
      'Parents and prospective students can contact the school through the contact details available on the website, including the admissions and general school contacts. The school is available to assist with admissions and school information. Phone: +250 785 972 954. Email: nshekschool@yahoo.com.',
  },
  {
    question: 'Who leads Nyagatare Secondary School?',
    answer:
      'The school is led by the school leadership team and governance structure shown on the website. Parents can also review the leadership and board members section for more information about the school administration and oversight.',
  },
  {
    question: 'Can I see Nyagatare Secondary School photos and information online?',
    answer:
      'Yes. The school showcases academic life, campus information, student experience, events, and school updates through the website so families can learn more before applying.',
  },
  {
    question: 'Is Nyagatare Secondary School a good school in Nyagatare?',
    answer:
      'Nyagatare Secondary School is regarded as a school focused on quality secondary education, academic discipline, and student development in Nyagatare District. Families often evaluate it through its academic focus, STEM learning, and school leadership and values.',
  },
];

const supportCards = [
  { title: 'Admission guidance', detail: 'First-choice placement and clear next steps' },
  { title: 'Academic readiness', detail: 'Strong grades, discipline, and focus' },
  { title: 'Parent support', detail: 'Application status and school follow-up' },
];

export function FaqSection({ compact = false }: { compact?: boolean }) {
  const visibleFaqs = compact ? faqs.slice(0, 5) : faqs;

  return (
    <section className="relative overflow-hidden py-14 sm:py-18">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(16,208,128,0.16),transparent_28%),radial-gradient(circle_at_right,_rgba(99,102,241,0.12),transparent_18%),linear-gradient(180deg,_rgba(248,250,252,0.7),_rgba(255,255,255,0.95))]" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-700">
              <CircleHelp className="h-3.5 w-3.5" />
              Q&A for parents
            </div>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Questions parents ask most
            </h2>
          </div>

          {!compact && (
            <Link
              to="/faq"
              className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white/80 px-3.5 py-2 text-sm font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:text-emerald-700"
            >
              Open full FAQ
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <motion.div
            initial={{ opacity: 0, x: -14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="rounded-[1.7rem] border border-white/60 bg-white/65 p-2.5 shadow-[0_18px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl"
            style={{ transformStyle: 'preserve-3d' }}
            whileHover={{ rotateX: 2, rotateY: -2, y: -2 }}
          >
            <Accordion type="single" collapsible className="space-y-2.5">
              {visibleFaqs.map((item, index) => (
                <AccordionItem
                  key={item.question}
                  value={`faq-${index}`}
                  className="overflow-hidden rounded-2xl border border-slate-200/70 bg-gradient-to-br from-white/90 to-emerald-50/80 shadow-[0_8px_18px_rgba(148,163,184,0.08)]"
                >
                  <AccordionTrigger className="px-4 py-3.5 text-left text-sm font-semibold text-slate-900 hover:no-underline sm:text-[15px]">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 text-sm leading-6 text-slate-600 sm:text-[14px]">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, x: 14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="relative overflow-hidden rounded-[1.7rem] border border-emerald-200/70 bg-[linear-gradient(135deg,rgba(16,185,129,0.12),rgba(255,255,255,0.8),rgba(59,130,246,0.08))] p-5 shadow-[0_18px_60px_rgba(16,185,129,0.12)] backdrop-blur-xl"
            style={{ transformStyle: 'preserve-3d' }}
            whileHover={{ rotateX: 2, rotateY: 2, y: -2 }}
          >
            <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-white/45 blur-2xl" />
            <p className="relative text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-700">Need quick answers?</p>
            <h3 className="relative mt-3 text-xl font-extrabold text-slate-900">School support at a glance</h3>

            <div className="relative mt-5 space-y-3 text-sm text-slate-700">
              {supportCards.map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-white/70 bg-white/75 p-3 shadow-[0_8px_20px_rgba(15,23,42,0.04)]"
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700">{card.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{card.detail}</p>
                </div>
              ))}
            </div>

            <div className="relative mt-5 space-y-3 text-sm text-slate-700">
              <div className="flex items-start gap-3 rounded-2xl border border-white/60 bg-white/70 p-3">
                <MapPin className="mt-0.5 h-4 w-4 text-emerald-600" />
                <span>Nyagatare District, Eastern Province, Rwanda</span>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-white/60 bg-white/70 p-3">
                <Phone className="mt-0.5 h-4 w-4 text-emerald-600" />
                <span>+250 785 972 954</span>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-white/60 bg-white/70 p-3">
                <Mail className="mt-0.5 h-4 w-4 text-emerald-600" />
                <span>nshekschool@yahoo.com</span>
              </div>
            </div>

            <Link
              to="/admissions"
              className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/15 transition-transform hover:-translate-y-0.5"
            >
              View admissions info
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
