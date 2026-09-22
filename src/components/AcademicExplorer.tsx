import { useState } from 'react';
import { ArrowRight, Check, Cpu, FlaskConical, Globe, GraduationCap, Languages, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ScrollReveal, ScrollRevealContainer } from './ScrollReveal';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface AcademicStream {
  id: string;
  category: string;
  title: string;
  icon: typeof FlaskConical;
  badge: string;
  subjects: string[];
  summary: string;
  keyFeatures: string[];
  careerPaths: string[];
}

const streams: AcademicStream[] = [
  {
    id: 'stem-sciences',
    category: 'Sciences & STEM',
    title: 'Science & Mathematics Combinations',
    icon: FlaskConical,
    badge: 'Flagship Stream',
    subjects: ['Physics', 'Chemistry', 'Biology', 'Advanced Mathematics'],
    summary:
      'Rigorous scientific inquiry combined with structured practical laboratory experiments. Designed for students aspiring to lead in engineering, medicine, data science, and technology.',
    keyFeatures: [
      'Weekly hands-on laboratory sessions in Physics, Chemistry, and Biology',
      'Diagnostic problem-solving and national Olympiad coaching',
      'Integrated technology tools and calculation masterclasses',
    ],
    careerPaths: ['Engineering & Robotics', 'Medicine & Biotechnology', 'Data & Computer Science', 'Environmental Science'],
  },
  {
    id: 'ict-digital',
    category: 'Technology & Computing',
    title: 'ICT & Digital Innovation',
    icon: Cpu,
    badge: 'High Demand',
    subjects: ['Computer Science', 'Digital Literacy', 'Information Systems', 'Software Fundamentals'],
    summary:
      'Imparting real-world computing, problem-solving, and software concepts. Students gain practical experience in our computer labs with digital workflows and modern technology concepts.',
    keyFeatures: [
      'High-speed computing laboratory and developer workspaces',
      'Coding workshops covering web fundamentals, algorithmic thinking, and logic',
      'Direct integration with the NSS Digital System infrastructure',
    ],
    careerPaths: ['Software Engineering', 'Systems Architecture', 'Cybersecurity', 'Digital Entrepreneurship'],
  },
  {
    id: 'languages-comms',
    category: 'Languages & Humanities',
    title: 'Languages & Communication',
    icon: Languages,
    badge: 'Global Readiness',
    subjects: ['English Language & Literature', 'Kinyarwanda', 'French & Regional Languages'],
    summary:
      'Mastery of spoken and written expression, critical reading, and cross-cultural communication. Building articulate, confident communicators prepared for global academic arenas.',
    keyFeatures: [
      'Active Model UN and inter-school Debate championships',
      'Creative writing workshops and school publication contributions',
      'Bilingual proficiency reinforcement aligned with national education guidelines',
    ],
    careerPaths: ['Law & Public Policy', 'International Diplomacy', 'Journalism & Media', 'Corporate Communications'],
  },
  {
    id: 'humanities-civics',
    category: 'Social Sciences',
    title: 'Humanities & Civic Leadership',
    icon: Globe,
    badge: 'Civic Excellence',
    subjects: ['History & Pan-African Studies', 'Geography & Environmental Systems', 'Economics & Entrepreneurship'],
    summary:
      'Cultivating deep awareness of national development, geography, economic drivers, and global history to develop ethical decision-makers and visionary community leaders.',
    keyFeatures: [
      'Field study trips and environmental sustainability surveys in the Eastern Province',
      'Economics and student micro-enterprise incubation projects',
      'Civic engagement and national development dialogue seminars',
    ],
    careerPaths: ['Economics & Banking', 'Urban Planning', 'Public Administration', 'Business Management'],
  },
];

export function AcademicExplorer() {
  const [selectedStream, setSelectedStream] = useState<AcademicStream | null>(null);
  const reducedMotion = useReducedMotion();

  return (
    <section id="academics" className="py-24 bg-[#f1f5f9]/70 border-b border-slate-200/70 relative overflow-hidden">
      {/* Soft Ambient Glow */}
      <div className="absolute top-1/2 left-0 w-80 h-80 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-emerald-100/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <ScrollReveal animation="fade-up" className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#059669] shadow-2xs">
            <GraduationCap className="h-3.5 w-3.5 text-[#F59E0B]" />
            Curriculum & Combinations
          </div>
          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900">
            A comprehensive, <span className="text-[#059669]">rigorous academic</span> & <span className="text-[#F59E0B]">STEM</span> experience
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Nyagatare Secondary School delivers an enriching curriculum that blends national standards with practical STEM instruction and leadership formation.
          </p>
        </ScrollReveal>

        {/* Academic Stream Grid with Staggered ScrollReveal */}
        <ScrollRevealContainer
          animation="fade-up"
          stagger={120}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          {streams.map((stream, idx) => {
            const Icon = stream.icon;
            const accentColors = [
              { border: 'hover:border-[#059669]', iconBg: 'bg-[#059669]/10 text-[#059669]', badge: 'bg-[#059669]/10 text-[#059669] border-[#059669]/30' },
              { border: 'hover:border-[#F59E0B]', iconBg: 'bg-[#F59E0B]/10 text-[#F59E0B]', badge: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30' },
              { border: 'hover:border-[#059669]', iconBg: 'bg-[#059669]/10 text-[#059669]', badge: 'bg-[#059669]/10 text-[#059669] border-[#059669]/30' },
              { border: 'hover:border-[#F59E0B]', iconBg: 'bg-[#F59E0B]/10 text-[#F59E0B]', badge: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30' },
            ][idx % 4];

            return (
              <motion.div
                key={stream.id}
                whileHover={reducedMotion ? undefined : { y: -8, boxShadow: '0 18px 34px rgba(15, 23, 42, 0.14)' }}
                whileTap={reducedMotion ? undefined : { scale: 0.992 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className={`group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-8 shadow-sm transition-colors duration-300 ${accentColors.border}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${accentColors.iconBg} transition-transform group-hover:scale-110 shadow-2xs`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${accentColors.badge}`}>
                      {stream.badge}
                    </span>
                  </div>

                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    {stream.category}
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-900 group-hover:text-[#059669] transition-colors">
                    {stream.title}
                  </h3>
                  <p className="mt-3 text-slate-600 text-sm leading-relaxed">{stream.summary}</p>

                  <div className="mt-6">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                      Featured Subjects:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {stream.subjects.map((sub, sIdx) => (
                        <span
                          key={sIdx}
                          className="inline-flex items-center rounded-lg bg-slate-50 border border-slate-200/90 px-3 py-1 text-xs font-medium text-slate-700"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => setSelectedStream(stream)}
                    className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 hover:text-emerald-800 transition-colors cursor-pointer"
                  >
                    View Program Details
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <Button asChild size="sm" variant="outline" className="text-xs font-semibold rounded-full border-slate-300 hover:bg-slate-50">
                    <Link to="/enroll">Enroll in Stream</Link>
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </ScrollRevealContainer>

        {/* Modal Deep-Dive Dialog */}
        <Dialog open={!!selectedStream} onOpenChange={(open) => !open && setSelectedStream(null)}>
          {selectedStream && (
            <DialogContent className="max-w-2xl bg-white p-6 sm:p-8 rounded-3xl">
              <DialogHeader>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
                  <Sparkles className="h-4 w-4" />
                  {selectedStream.category}
                </div>
                <DialogTitle className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {selectedStream.title}
                </DialogTitle>
                <DialogDescription className="text-slate-600 text-base mt-2">
                  {selectedStream.summary}
                </DialogDescription>
              </DialogHeader>

              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, ease: 'easeOut' }}
                className="mt-6 space-y-6"
              >
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3">
                    Curriculum Highlights & Labs
                  </h4>
                  <div className="space-y-2">
                    {selectedStream.keyFeatures.map((feature, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mt-0.5">
                          <Check className="h-3 w-3" />
                        </div>
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3">
                    Target Higher Education & Careers
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedStream.careerPaths.map((career, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-emerald-50 border border-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800"
                      >
                        {career}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t flex items-center justify-end gap-3">
                  <Button variant="outline" onClick={() => setSelectedStream(null)}>
                    Close
                  </Button>
                  <Button asChild className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                    <Link to="/enroll">Apply for this Stream</Link>
                  </Button>
                </div>
              </motion.div>
            </DialogContent>
          )}
        </Dialog>
      </div>
    </section>
  );
}

export default AcademicExplorer;
