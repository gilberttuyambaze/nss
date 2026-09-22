import { useState } from 'react';
import {
  Atom,
  Bot,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Flame,
  Lightbulb,
  Rocket,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollReveal, ScrollRevealContainer } from './ScrollReveal';

interface StudentProject {
  id: string;
  title: string;
  category: 'Technology' | 'Engineering' | 'Environment' | 'Science';
  studentLead: string;
  description: string;
  impact: string;
  toolsUsed: string[];
  status: 'Deployed in School' | 'Regional Award Winner' | 'Prototype Phase';
}

const studentProjects: StudentProject[] = [
  {
    id: 'smart-bell',
    title: 'Automated Smart School Bell System',
    category: 'Engineering',
    studentLead: 'NSS Robotics & Tech Club',
    description:
      'Microcontroller-driven automated bell scheduler synced with the NSS timetable master system, eliminating manual delays between class periods.',
    impact: 'Automated 100% of daily class period transitions with zero time drift.',
    toolsUsed: ['Arduino / ESP32', 'Real-Time Clock (RTC)', 'Relay Modules', 'C++'],
    status: 'Deployed in School',
  },
  {
    id: 'solar-station',
    title: 'IoT Weather & Solar Monitor',
    category: 'Environment',
    studentLead: 'Physics & Environmental Science Team',
    description:
      'A solar-powered campus weather station recording ambient temperature, humidity, rainfall metrics, and solar irradiance across Nyagatare District.',
    impact: 'Provides real-time local weather observations for geography and agriculture research.',
    toolsUsed: ['Sensors (DHT22, BMP280)', 'Solar Inverter', 'Python Telemetry'],
    status: 'Regional Award Winner',
  },
  {
    id: 'ai-assistant',
    title: 'NSS Public AI School Assistant',
    category: 'Technology',
    studentLead: 'Senior ICT Developers',
    description:
      'Intelligent digital conversational companion assisting prospective students with admissions queries, school rules, and calendar events.',
    impact: 'Handles thousands of visitor questions 24/7 on the official NSS web portal.',
    toolsUsed: ['TypeScript', 'Firestore API', 'Large Language Models', 'Tailwind CSS'],
    status: 'Deployed in School',
  },
  {
    id: 'water-sensor',
    title: 'Smart Water Conservation Alarm',
    category: 'Science',
    studentLead: 'Junior STEM Innovators',
    description:
      'Ultrasonic level sensors placed inside campus storage tanks to avoid overflow and preserve water resources during dry seasons.',
    impact: 'Reduced school water wastage by over 35% during term periods.',
    toolsUsed: ['Ultrasonic Transducers', 'Buzzer Circuitry', 'Solar Battery'],
    status: 'Prototype Phase',
  },
];

export function StemBentoGrid() {
  const [selectedProject, setSelectedProject] = useState<StudentProject | null>(null);

  return (
    <section id="stem-innovation" className="py-24 bg-[#009d83] border-b border-emerald-700/50 relative overflow-hidden">
      {/* Background Subtle Ambience */}
      <div className="absolute top-1/4 -left-48 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-emerald-300/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal animation="fade-up" className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-white shadow-2xs backdrop-blur-sm">
            <Atom className="h-3.5 w-3.5 text-[#F59E0B]" />
            STEM & Innovation Hub
          </div>
          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
            Where <span className="text-[#F59E0B]">practical science</span> meets <span className="underline decoration-[#F59E0B] decoration-2">student innovation</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-emerald-50/90 leading-relaxed">
            At Nyagatare Secondary School, our STEM ecosystem integrates modern laboratories, coding incubators, and student-engineered technology solutions.
          </p>
        </ScrollReveal>

        {/* Bento Grid Layout */}
        <ScrollRevealContainer animation="fade-up" stagger={140} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {/* Card 1: Modern Physics & Chemistry Laboratories */}
          <div className="md:col-span-2 lg:col-span-2 rounded-3xl border border-slate-200/90 bg-white p-8 shadow-sm hover:shadow-md hover:border-emerald-400 transition-all relative group flex flex-col justify-between overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <Atom className="h-44 w-44 text-[#059669]" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#059669] mb-3">
                <Flame className="h-4 w-4 text-[#F59E0B]" />
                Physical Sciences
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
                Fully Equipped Science Laboratories
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                Students perform hands-on chemical titrations, optical bench physics experiments, and microscopic biological analyses with modern apparatus under qualified teacher guidance.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold text-slate-700">
                <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                  <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
                  <span>Physics Mechanics & Optics</span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                  <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
                  <span>Organic & Inorganic Chemistry</span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                  <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
                  <span>Biology Specimen Research</span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                  <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
                  <span>Safety & Calibration Standards</span>
                </div>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Weekly Practical Sessions</span>
              <span className="text-[#059669] font-bold">100% Practical Exam Readiness</span>
            </div>
          </div>

          {/* Card 2: Computer & Software Lab */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F59E0B]/10 text-[#F59E0B] mb-6">
                <Cpu className="h-6 w-6" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#F59E0B] mb-1">
                Computing Lab
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                Coding & Digital Literacy
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Empowering learners with algorithmic problem-solving, web basics, and digital tool mastery for the modern global economy.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#059669] font-bold">
                <Zap className="h-3.5 w-3.5 text-[#059669]" /> High-speed Internet Access
              </span>
            </div>
          </div>

          {/* Card 3: Robotics & IoT Makerspace */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#059669]/10 text-[#059669] mb-6">
                <Bot className="h-6 w-6" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#059669] mb-1">
                Engineering
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                Robotics & Electronics
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Microcontroller circuits, sensors, and automated hardware projects built by our award-winning student STEM club.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#F59E0B] font-bold">
                <Rocket className="h-3.5 w-3.5 text-[#F59E0B]" /> National Science Fair Competitors
              </span>
            </div>
          </div>
        </ScrollRevealContainer>

        {/* Student Innovation Showcase */}
        <div className="mt-16">
          <ScrollReveal animation="fade-up" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h3 className="text-2xl font-extrabold text-white flex items-center gap-2">
                <Lightbulb className="h-6 w-6 text-[#F59E0B]" />
                Student-Engineered Projects
              </h3>
              <p className="text-emerald-50/90 text-sm mt-1">
                Real solutions conceptualized and constructed by NSS secondary learners.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-white bg-white/20 px-3.5 py-1.5 rounded-full border border-white/30 backdrop-blur-sm shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
              4 Featured Innovations
            </div>
          </ScrollReveal>

          <ScrollRevealContainer animation="fade-up" stagger={100} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {studentProjects.map((project) => (
              <div
                key={project.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:border-emerald-400 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 border border-slate-200">
                      {project.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        project.status === 'Deployed in School'
                          ? 'bg-emerald-50 text-[#059669] border-[#059669]/30'
                          : project.status === 'Regional Award Winner'
                          ? 'bg-amber-50 text-[#F59E0B] border-[#F59E0B]/30'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-slate-900 mb-2 line-clamp-2">
                    {project.title}
                  </h4>
                  <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                    {project.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-medium">
                    By: {project.studentLead}
                  </span>
                  <button
                    onClick={() => setSelectedProject(project)}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    Details <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </ScrollRevealContainer>
        </div>

        {/* Project Detail Dialog */}
        <Dialog open={!!selectedProject} onOpenChange={(open) => !open && setSelectedProject(null)}>
          {selectedProject && (
            <DialogContent className="max-w-lg bg-white border border-slate-200 text-slate-900 p-6 sm:p-8 rounded-3xl shadow-2xl">
              <DialogHeader>
                <div className="flex items-center gap-2 mb-2">
                  <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700">
                    {selectedProject.category} Innovation
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">
                    {selectedProject.status}
                  </span>
                </div>
                <DialogTitle className="text-2xl font-bold text-slate-900">
                  {selectedProject.title}
                </DialogTitle>
                <DialogDescription className="text-slate-600 text-sm mt-1">
                  Built by {selectedProject.studentLead}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4 space-y-4 text-sm">
                <div>
                  <h5 className="font-bold text-slate-900 mb-1">Project Concept & Implementation</h5>
                  <p className="text-slate-600 leading-relaxed">{selectedProject.description}</p>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                  <h5 className="font-bold text-emerald-800 mb-1">Measurable Campus Impact</h5>
                  <p className="text-slate-700">{selectedProject.impact}</p>
                </div>

                <div>
                  <h5 className="font-bold text-slate-900 mb-2">Technologies & Components</h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.toolsUsed.map((tool, i) => (
                      <span
                        key={i}
                        className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <Button
                    variant="outline"
                    className="border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl"
                    onClick={() => setSelectedProject(null)}
                  >
                    Close
                  </Button>
                </div>
              </div>
            </DialogContent>
          )}
        </Dialog>
      </div>
    </section>
  );
}

export default StemBentoGrid;
