/**
 * Developer Page — /about-the-developer
 * ======================================
 * A rich personal profile of Gilbert TUYAMBAZE — the developer behind the
 * Nyagatare Secondary School platform. All data is sourced from his portfolio
 * at https://tuyambaze-gilbert.vercel.app/ and his official CV.
 */

import { useEffect, useRef, useState } from 'react'
import {
  Code2,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  BookOpen,
  Zap,
  Layers,
  Brain,
  ChevronRight,
  Github,
  Phone,
  Star,
  Quote,
  GraduationCap,
  Trophy,
  Users,
  Cpu,
  Music,
  Palette,
  MessageSquare,
} from 'lucide-react'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Seo from '@/components/Seo'
import { ScrollReveal } from '@/components/ScrollReveal'
import { trackButtonClick, trackContactClick } from '@/lib/analytics'

// ─────────────────────────────────────────────────────────────────────────────
// Data — from Gilbert's portfolio and CV
// ─────────────────────────────────────────────────────────────────────────────

const TECH_STACK = [
  { name: 'React', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { name: 'TypeScript', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { name: 'Next.js', color: 'bg-slate-50 text-slate-700 border-slate-300' },
  { name: 'Node.js', color: 'bg-green-50 text-green-700 border-green-200' },
  { name: 'Python', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  { name: 'JavaScript', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  { name: 'React Native', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { name: 'Tailwind CSS', color: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  { name: 'Firebase', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  { name: 'Supabase', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { name: 'FastAPI', color: 'bg-teal-50 text-teal-700 border-teal-200' },
  { name: 'Socket.IO', color: 'bg-slate-50 text-slate-700 border-slate-300' },
  { name: 'MongoDB', color: 'bg-green-50 text-green-700 border-green-200' },
  { name: 'shadcn/ui', color: 'bg-slate-50 text-slate-700 border-slate-200' },
  { name: 'Vite', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { name: 'Git & GitHub', color: 'bg-rose-50 text-rose-700 border-rose-200' },
  { name: 'Vercel', color: 'bg-slate-50 text-slate-700 border-slate-200' },
  { name: 'SQLAlchemy', color: 'bg-blue-50 text-blue-700 border-blue-200' },
]

const FEATURED_PROJECTS = [
  {
    name: 'Nyagatare Secondary School Website',
    description: 'A modern school platform with events, enrollment, digital library (479+ REB books), AI assistant, satellite campus map, admin portal with 15+ role types, and public community features.',
    tags: ['React', 'TypeScript', 'Firebase', 'Tailwind CSS', 'Leaflet', 'Groq AI'],
    live: 'https://nyagatare-secondary-school.vercel.app/',
    highlight: true,
    badge: 'This Website',
  },
  {
    name: 'MarketPlace Pro',
    description: 'A full-stack marketplace app with multi-role access, claims support, chat, announcements, payments, and real-world e-commerce workflows.',
    tags: ['Next.js', 'TypeScript', 'Firebase', 'shadcn-ui', 'Tailwind'],
    live: 'https://marketplacepro.vercel.app/',
  },
  {
    name: 'URNAV — Indoor Navigation System',
    description: 'A real-time indoor positioning and navigation prototype for the University of Rwanda using Wi-Fi fingerprinting, IMU sensor fusion, Kalman filtering, and A* pathfinding.',
    tags: ['React Native', 'TypeScript', 'Graph Algorithms', 'Sensor Fusion'],
    live: '#',
  },
  {
    name: 'UR Academic Resource Hub',
    description: 'An academic resource platform for University of Rwanda students with searchable materials, uploads, moderation, and a FastAPI backend.',
    tags: ['React', 'TypeScript', 'FastAPI', 'SQLAlchemy', 'Firebase'],
    live: 'https://paperhubur.vercel.app/',
  },
  {
    name: 'Ournests — Cross-Platform Chat',
    description: 'A private real-time messaging platform with web, desktop, and mobile clients, secure JWT auth, file sharing, and cross-device sync.',
    tags: ['React', 'Node.js', 'Socket.IO', 'MongoDB', 'Electron', 'Expo'],
    live: 'https://ournests.vercel.app/',
  },
  {
    name: 'G-Tracker',
    description: 'A dashboard-driven platform for tracking investments, budgets, habits, and personal analytics with live charts and observability tools.',
    tags: ['React', 'TypeScript', 'Supabase', 'Recharts', 'Sentry', 'PostHog'],
    live: 'https://gtracker-nu.vercel.app/',
  },
]

const SERVICES = [
  {
    icon: Code2,
    title: 'Web Development',
    desc: 'Custom websites and full-stack web applications built with React, Next.js, and modern best practices.',
    color: 'bg-blue-50 text-blue-700',
  },
  {
    icon: Palette,
    title: 'UI/UX Design',
    desc: 'Beautiful, intuitive user interfaces focused on user research, wireframing, prototyping, and visual design.',
    color: 'bg-pink-50 text-pink-700',
  },
  {
    icon: Layers,
    title: 'Full-Stack Development',
    desc: 'End-to-end solutions including frontend, backend APIs, database design, and cloud deployment.',
    color: 'bg-violet-50 text-violet-700',
  },
  {
    icon: Cpu,
    title: 'Systems & Algorithms',
    desc: 'Real-time systems, indoor navigation, sensor fusion, and graph-based routing for complex engineering problems.',
    color: 'bg-emerald-50 text-emerald-700',
  },
  {
    icon: Users,
    title: 'Tech Mentorship',
    desc: 'Founder of Twigane Community — teaching programming to students in Rwanda through peer-learning systems.',
    color: 'bg-amber-50 text-amber-700',
  },
  {
    icon: Music,
    title: 'Music Production',
    desc: 'Professional music production, audio mixing, sound design, and podcast editing for media and entertainment.',
    color: 'bg-rose-50 text-rose-700',
  },
]

const EDUCATION = [
  {
    institution: 'A2SV — Africa to Silicon Valley',
    degree: 'Software Engineering Fellowship',
    period: '2026 – Present',
    desc: 'Training in data structures, algorithms, system design, and real-world scalable software engineering.',
    icon: Brain,
    color: 'bg-violet-50 border-violet-200 text-violet-700',
  },
  {
    institution: 'University of Rwanda – College of Science and Technology',
    degree: 'BSc in Applied Physics',
    period: '2025 – Present',
    desc: 'Applied Physics with focus on computational methods and technology systems.',
    icon: GraduationCap,
    color: 'bg-blue-50 border-blue-200 text-blue-700',
  },
  {
    institution: 'Nyagatare Secondary School (NSS)',
    degree: 'Rwanda National Advanced Secondary (MPC)',
    period: '2022 – 2024',
    desc: 'Mathematics, Physics and Computer Science. National exam score: 70.9%. This is the school whose platform was built.',
    icon: BookOpen,
    color: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  },
]

const TESTIMONIALS = [
  {
    name: 'WILIRA',
    role: 'General Director at FIVE RAYS GROUP',
    text: "I can't wait to see you at the top of this game — building world-class web apps, powerful APIs, scalable systems, and turning crazy ideas into products that make an impact. You're not just becoming a Full-Stack Developer; you're becoming a serious builder, a problem-solver, and a force the tech world won't be able to ignore.",
    type: 'Testimonial',
  },
  {
    name: 'mwiza joy',
    role: 'Co-Executive at MUDEX',
    text: 'Gilbert is one of the best web developers I have worked with, consistently delivering astonishing products through exceptional technical skills, creativity, communication, dedication, and an impressive ability to transform complex ideas into outstanding solutions.',
    type: 'Testimonial',
  },
  {
    name: 'Aimable Bizimungu',
    role: 'Product Designer — Independent Client',
    text: 'Gilbert has a strong eye for structure and visual rhythm. He did not just build a site for me — he shaped how my work is presented and made the experience feel more credible.',
    type: 'Testimonial',
  },
  {
    name: 'Tuyizere Tresor',
    role: 'Software Developer — Independent Client',
    text: 'Working with Gilbert felt easy from the first call. He translated ideas into a clean product direction, communicated clearly, and delivered a portfolio that looked polished on both desktop and mobile.',
    type: 'Testimonial',
  },
]

const ACHIEVEMENTS = [
  'Founded Twigane Community — a peer-learning initiative expanding access to programming education in Rwanda',
  'A2SV Software Engineering Fellow — training alongside Africa\'s top engineering talent',
  'Built and deployed 10+ full-stack web applications independently under limited-resource conditions',
  'Developed URNAV — a real-time indoor navigation prototype using Wi-Fi fingerprinting and sensor fusion',
  'Creator of an automated school bell and announcement system (Visual Basic) deployed at a Rwandan school',
  'Practiced competitive programming on LeetCode, Codeforces, HackerRank, and GeeksforGeeks',
]

// ─────────────────────────────────────────────────────────────────────────────
// Three-stage identity reveal
// ─────────────────────────────────────────────────────────────────────────────
function ThreeStageReveal() {
  const ref = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) { setStage(3); return }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setStage(1), 100)
          setTimeout(() => setStage(2), 650)
          setTimeout(() => setStage(3), 1250)
          observer.unobserve(el)
        }
      },
      { threshold: 0.25 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const ease = 'cubic-bezier(0.16, 1, 0.3, 1)'

  return (
    <div ref={ref} className="relative w-full max-w-xs mx-auto space-y-3" aria-hidden="true">
      {/* Card 1 — Identity */}
      <div
        className={`rounded-2xl border border-emerald-200/70 bg-white p-5 shadow-lg transition-all duration-700 ${stage >= 1 ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}
        style={{ transitionTimingFunction: ease }}
      >
        <div className="flex items-center gap-3 mb-3">
           <div
  className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#18114a] text-white font-black text-2xl mx-auto mb-5"
  aria-label="Gilbert Tuyambaze initials"
>
  <img
    src="https://tuyambaze-gilbert.vercel.app/images/gilbert-tuyambaze-dark.jpeg"
    alt="Gilbert Tuyambaze"
    className="h-full w-full object-cover"
  />
</div>
          <div>
            <p className="text-sm font-extrabold text-slate-900">Gilbert TUYAMBAZE</p>
            <p className="text-xs text-emerald-700 font-semibold">Full-Stack Developer</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <MapPin className="h-3 w-3 text-rose-400 shrink-0" />
          Kigali, Rwanda
        </div>
      </div>

      {/* Card 2 — Current status */}
      <div
        className={`rounded-2xl border border-violet-200/70 bg-white p-4 shadow-sm transition-all duration-700 ${stage >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        style={{ transitionTimingFunction: ease, transitionDelay: '80ms' }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Brain className="h-4 w-4 text-violet-600 shrink-0" />
          <p className="text-xs font-bold text-violet-700">A2SV Software Engineering Fellow</p>
        </div>
        <p className="text-[11px] text-slate-500 pl-6 leading-relaxed">Training in algorithms, system design, and scalable real-world software engineering alongside Africa's top engineering talent.</p>
      </div>

      {/* Card 3 — Stack preview */}
      <div
        className={`rounded-2xl border border-[#18114a]/20 bg-[#18114a] p-4 shadow-lg transition-all duration-700 ${stage >= 3 ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}`}
        style={{ transitionTimingFunction: ease, transitionDelay: '160ms' }}
      >
        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-2.5">Featured Technologies</p>
        <div className="flex flex-wrap gap-1.5">
          {['React', 'TypeScript', 'Node.js', 'Firebase', 'Next.js', 'Python'].map((t) => (
            <span key={t} className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/90">{t}</span>
          ))}
        </div>
        <div className="mt-3 flex gap-3">
          <a href="https://tuyambaze-gilbert.vercel.app/" target="_blank" rel="noopener noreferrer" className="text-[11px] font-bold text-emerald-300 hover:text-emerald-200 flex items-center gap-1">
            <Globe className="h-3 w-3" /> Portfolio
          </a>
          <a href="mailto:tuyambazegilbert05@gmail.com" className="text-[11px] font-bold text-emerald-300 hover:text-emerald-200 flex items-center gap-1">
            <Mail className="h-3 w-3" /> Email
          </a>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Project card
// ─────────────────────────────────────────────────────────────────────────────
function ProjectCard({ project }: { item?: unknown; project: typeof FEATURED_PROJECTS[0] }) {
  return (
    <div className={`rounded-2xl border bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full ${project.highlight ? 'border-emerald-300 ring-1 ring-emerald-200' : 'border-slate-200'}`}>
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="font-bold text-slate-900 text-[15px] leading-snug">{project.name}</h3>
        {project.badge && (
          <span className="shrink-0 rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide">{project.badge}</span>
        )}
      </div>
      <p className="text-sm text-slate-600 leading-relaxed flex-1 mb-4">{project.description}</p>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {project.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">{tag}</span>
        ))}
      </div>
      {project.live && project.live !== '#' && (
        <a
          href={project.live}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 transition-colors"
        >
          <Globe className="h-3.5 w-3.5" /> Live Demo <ExternalLink className="h-3 w-3 opacity-60" />
        </a>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export default function DeveloperPage() {
  return (
    <>
      <Seo
        title="About the Developer | Nyagatare Secondary School"
        description="Learn about the developer behind the Nyagatare Secondary School digital platform, including his work in web development and software engineering."
        path="/about-the-developer"
        robots="noindex,nofollow"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          name: 'Developer Profile | Nyagatare Secondary School',
          url: 'https://nyagatare-secondary-school.vercel.app/about-the-developer',
          isPartOf: {
            '@type': 'WebSite',
            name: 'Nyagatare Secondary School',
            url: 'https://nyagatare-secondary-school.vercel.app/',
          },
        }}
      />
      <Header variant="default" />
      <main className="min-h-screen bg-white">

        {/* ─── HERO ─── */}
        <section className="relative overflow-hidden bg-[#18114a] pt-28 pb-24 px-4">
          <div className="pointer-events-none absolute inset-0 opacity-[0.18]" aria-hidden="true">
            <div className="absolute left-0 top-0 h-96 w-96 rounded-full bg-emerald-400 blur-3xl" />
            <div className="absolute right-0 bottom-0 h-96 w-96 rounded-full bg-violet-500 blur-3xl" />
          </div>
          <div className="relative max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-emerald-300 mb-6">
                <Code2 className="h-3.5 w-3.5" />
                Full-Stack Developer · Kigali, Rwanda
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
                Hi, I'm{' '}
                <span className="text-emerald-400">Gilbert</span>
                <br />
                <span className="text-slate-300 text-3xl sm:text-4xl lg:text-5xl font-bold">TUYAMBAZE</span>
              </h1>
              <p className="mt-5 text-lg text-slate-300 leading-relaxed max-w-2xl">
                A web developer and designer based in <span className="text-white font-semibold">Kigali, Rwanda</span>, focused on building modern websites, full-stack web applications, and clear digital experiences. Currently training as a <span className="text-emerald-300 font-semibold">Software Engineering Fellow at A2SV</span> (Africa to Silicon Valley).
              </p>
              <p className="mt-3 text-slate-400 text-sm leading-relaxed max-w-xl">
                I built the Nyagatare Secondary School platform as an NSS alumnus — a tribute to the school and a demonstration of what's possible with modern open-source technology.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="https://tuyambaze-gilbert.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackButtonClick('developer_portfolio', 'developer_page_hero')}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-emerald-400 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400"
                >
                  <Globe className="h-4 w-4" /> View Portfolio <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                </a>
                <a
                  href="https://gilbert-tuyambaze-cv.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackButtonClick('developer_cv', 'developer_page_hero')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition-colors"
                >
                  <BookOpen className="h-4 w-4" /> Download CV
                </a>
                <a
                  href="https://github.com/GILBERT-Tuyambaze"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackContactClick('github')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition-colors"
                >
                  <Github className="h-4 w-4" /> GitHub
                </a>
              </div>
            </div>
            <div className="w-full">
              <ThreeStageReveal />
            </div>
          </div>
        </section>

        {/* ─── ABOUT ─── */}
        <section className="py-20 px-4 border-b border-slate-100">
          <div className="max-w-4xl mx-auto">
            <ScrollReveal animation="fade-up">
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-slate-600 mb-5">
                <Users className="h-3.5 w-3.5 text-emerald-600" /> About Me
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-5">
                Building for communities that need it most
              </h2>
              <div className="space-y-4 text-slate-700 text-[15px] leading-relaxed">
                <p>
                  I'm a <strong>Kigali, Rwanda-based frontend and full-stack developer</strong> with a strong interest in modern web development, web design, UI/UX design, and music production. I am currently a <strong>Software Engineering Fellow at A2SV (Africa to Silicon Valley)</strong>, where I train in data structures, algorithms, system design, and real-world problem solving.
                </p>
                <p>
                  I enjoy turning ideas into scalable, high-performance digital products through clean code, thoughtful design, and responsive website experiences. Many of my projects are built for <strong>underserved or low-connectivity environments</strong> — optimised for older devices and limited bandwidth.
                </p>
                <p>
                  Beyond client work, I founded <strong>Twigane Community</strong>, a peer-learning initiative that expands access to programming and digital literacy education in Rwanda, with offline-first learning materials for students with limited internet access.
                </p>
              </div>
              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
                {[
                  { value: '10+', label: 'Projects Deployed' },
                  { value: 'A2SV', label: 'Engineering Fellow' },
                  { value: '2024', label: 'NSS Alumnus' },
                  { value: 'RW', label: 'Based in Kigali' },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-4 text-center">
                    <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
                    <p className="text-xs text-slate-500 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* ─── SERVICES ─── */}
        <section className="py-20 px-4 bg-[#f8fafc] border-b border-slate-200/60">
          <div className="max-w-6xl mx-auto">
            <ScrollReveal animation="fade-up" className="mb-12">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-slate-200 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-slate-600 mb-5">
                <Zap className="h-3.5 w-3.5 text-amber-500" /> Services
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">What I offer</h2>
              <p className="mt-3 text-slate-600 text-lg">From custom web apps to music production — a full creative and technical toolkit.</p>
            </ScrollReveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {SERVICES.map((s) => {
                const Icon = s.icon
                return (
                  <ScrollReveal key={s.title} animation="fade-up">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 h-full shadow-sm hover:shadow-md transition-shadow">
                      <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${s.color}`}>
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="font-bold text-slate-900 text-base mb-2">{s.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                    </div>
                  </ScrollReveal>
                )
              })}
            </div>
          </div>
        </section>

        {/* ─── FEATURED PROJECTS ─── */}
        <section className="py-20 px-4 border-b border-slate-100">
          <div className="max-w-6xl mx-auto">
            <ScrollReveal animation="fade-up" className="mb-12">
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-slate-600 mb-5">
                <Layers className="h-3.5 w-3.5 text-violet-600" /> Featured Projects
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">Selected work</h2>
              <p className="mt-3 text-slate-600 text-lg">A sample of recent projects across web development, systems engineering, and design.</p>
            </ScrollReveal>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {FEATURED_PROJECTS.map((project) => (
                <ScrollReveal key={project.name} animation="fade-up">
                  <ProjectCard project={project} />
                </ScrollReveal>
              ))}
            </div>
            <ScrollReveal animation="fade-up" delay={100} className="mt-8 text-center">
              <a
                href="https://github.com/GILBERT-Tuyambaze?tab=repositories"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackButtonClick('developer_github_repos', 'developer_page_projects')}
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 hover:border-slate-400 hover:text-slate-900 transition-colors"
              >
                <Github className="h-4 w-4" /> View All Repositories on GitHub <ExternalLink className="h-3.5 w-3.5 opacity-60" />
              </a>
            </ScrollReveal>
          </div>
        </section>

        {/* ─── TECH STACK ─── */}
        <section className="py-20 px-4 bg-[#f8fafc] border-b border-slate-200/60">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal animation="fade-up" className="mb-10">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-slate-200 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-slate-600 mb-5">
                <Cpu className="h-3.5 w-3.5 text-blue-600" /> Technical Skills
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">Technologies I use</h2>
              <p className="mt-3 text-slate-600">Every tool here was chosen for practical reasons and used in real, deployed projects.</p>
            </ScrollReveal>
            <ScrollReveal animation="fade-up" delay={100}>
              <div className="flex flex-wrap gap-2.5">
                {TECH_STACK.map((tech) => (
                  <span key={tech.name} className={`rounded-full border px-3.5 py-2 text-xs font-bold ${tech.color}`}>
                    {tech.name}
                  </span>
                ))}
              </div>
            </ScrollReveal>
            {/* Algorithm areas */}
            <ScrollReveal animation="fade-up" delay={150} className="mt-8">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Algorithms & Concepts</p>
              <div className="flex flex-wrap gap-2">
                {['Data Structures', 'Graph Traversal', 'A* Pathfinding', 'Sensor Fusion', 'Kalman Filtering', 'Dynamic Programming', 'System Design', 'Time & Space Complexity'].map((c) => (
                  <span key={c} className="rounded-full border border-dashed border-slate-300 bg-white px-3 py-1.5 text-[11px] text-slate-600 font-semibold">{c}</span>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* ─── EDUCATION ─── */}
        <section className="py-20 px-4 border-b border-slate-100">
          <div className="max-w-4xl mx-auto">
            <ScrollReveal animation="fade-up" className="mb-10">
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-slate-600 mb-5">
                <GraduationCap className="h-3.5 w-3.5 text-emerald-600" /> Education
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">Academic background</h2>
            </ScrollReveal>
            <div className="space-y-5">
              {EDUCATION.map((e, i) => {
                const Icon = e.icon
                return (
                  <ScrollReveal key={i} animation="fade-up" delay={i * 80}>
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                      <div className="flex items-start gap-4">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${e.color}`}>
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <div>
                              <p className="font-bold text-slate-900">{e.degree}</p>
                              <p className="text-sm text-slate-600 mt-0.5">{e.institution}</p>
                            </div>
                            <span className="text-xs font-bold text-slate-400 shrink-0">{e.period}</span>
                          </div>
                          <p className="text-sm text-slate-500 leading-relaxed mt-2">{e.desc}</p>
                        </div>
                      </div>
                    </div>
                  </ScrollReveal>
                )
              })}
            </div>
          </div>
        </section>

        {/* ─── ACHIEVEMENTS ─── */}
        <section className="py-20 px-4 bg-[#f8fafc] border-b border-slate-200/60">
          <div className="max-w-4xl mx-auto">
            <ScrollReveal animation="fade-up" className="mb-10">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-slate-200 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-slate-600 mb-5">
                <Trophy className="h-3.5 w-3.5 text-amber-500" /> Achievements
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">Highlights</h2>
            </ScrollReveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ACHIEVEMENTS.map((a, i) => (
                <ScrollReveal key={i} animation="fade-up" delay={i * 60}>
                  <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <ChevronRight className="h-4 w-4 shrink-0 mt-0.5 text-emerald-500" aria-hidden="true" />
                    <p className="text-sm text-slate-700 leading-relaxed">{a}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── TESTIMONIALS ─── */}
        <section className="py-20 px-4 border-b border-slate-100">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal animation="fade-up" className="mb-12">
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-slate-600 mb-5">
                <MessageSquare className="h-3.5 w-3.5 text-blue-600" /> What People Say
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">Testimonials</h2>
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-1.5">
                  {[1,2,3,4,5].map((s) => <Star key={s} className="h-4 w-4 fill-amber-400 text-amber-400" />)}
                </div>
                <span className="text-sm font-bold text-slate-700">4.7 avg from 6 reviews</span>
              </div>
            </ScrollReveal>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {TESTIMONIALS.map((t, i) => (
                <ScrollReveal key={i} animation="fade-up" delay={i * 80}>
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-full">
                    <Quote className="h-6 w-6 text-emerald-400/30 mb-3" aria-hidden="true" />
                    <blockquote className="text-sm text-slate-700 leading-relaxed italic mb-5">
                      "{t.text}"
                    </blockquote>
                    <footer className="flex items-center gap-3 border-t border-slate-100 pt-4">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#18114a] text-white font-bold text-xs">
                        {t.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{t.name}</p>
                        <p className="text-[11px] text-slate-500">{t.role}</p>
                      </div>
                    </footer>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── CONTACT ─── */}
        <section className="py-20 px-4">
          <div className="max-w-3xl mx-auto">
            <ScrollReveal animation="fade-up" className="text-center mb-12">
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-slate-600 mb-5">
                <Mail className="h-3.5 w-3.5 text-emerald-600" /> Get in Touch
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">Let's work together</h2>
              <p className="mt-4 text-slate-600 text-lg leading-relaxed">
                Looking for a web developer or designer in Kigali, Rwanda? I'm open to freelance work, collaborations, and new opportunities in frontend, full-stack, and UI/UX.
              </p>
            </ScrollReveal>

            <ScrollReveal animation="fade-up" delay={80}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {[
                  {
                    icon: Mail,
                    label: 'Email',
                    value: 'tuyambazegilbert05@gmail.com',
                    href: 'mailto:tuyambazegilbert05@gmail.com',
                    color: 'bg-blue-50 text-blue-700 border-blue-200',
                    onClick: () => trackContactClick('email'),
                  },
                  {
                    icon: Phone,
                    label: 'Phone / WhatsApp',
                    value: '+250 793 438 873',
                    href: 'https://wa.me/250793438873?text=Hello%20Gilbert%2C%20I%20saw%20your%20portfolio%20and%20would%20like%20to%20discuss%20a%20project.',
                    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    onClick: () => trackContactClick('whatsapp'),
                  },
                  {
                    icon: MapPin,
                    label: 'Location',
                    value: 'Kigali, Rwanda',
                    href: 'https://www.google.com/maps/search/?api=1&query=Kigali+Rwanda',
                    color: 'bg-rose-50 text-rose-700 border-rose-200',
                    onClick: () => trackButtonClick('developer_location', 'developer_page_contact'),
                  },
                  {
                    icon: Globe,
                    label: 'Portfolio',
                    value: 'tuyambaze-gilbert.vercel.app',
                    href: 'https://tuyambaze-gilbert.vercel.app/',
                    color: 'bg-violet-50 text-violet-700 border-violet-200',
                    onClick: () => trackButtonClick('developer_portfolio', 'developer_page_contact'),
                  },
                ].map((c) => {
                  const Icon = c.icon
                  return (
                    <a
                      key={c.label}
                      href={c.href}
                      target={c.href.startsWith('http') ? '_blank' : undefined}
                      rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      onClick={c.onClick}
                      className={`flex items-center gap-3 rounded-2xl border p-4 shadow-sm hover:shadow-md transition-all ${c.color}`}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/60">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider opacity-70">{c.label}</p>
                        <p className="text-sm font-bold mt-0.5 break-all">{c.value}</p>
                      </div>
                    </a>
                  )
                })}
              </div>

              {/* CTA */}
              <div className="flex flex-wrap justify-center gap-3">
                <a
                  href="https://tuyambaze-gilbert.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackButtonClick('developer_portfolio_cta', 'developer_page_contact')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#18114a] px-6 py-3 text-sm font-bold text-white hover:bg-[#281e6b] transition-colors shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#18114a]"
                >
                  <Globe className="h-4 w-4" /> Full Portfolio <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                </a>
                <a
                  href="https://github.com/GILBERT-Tuyambaze"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackContactClick('github')}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 hover:border-slate-400 transition-colors"
                >
                  <Github className="h-4 w-4" /> GitHub
                </a>
                <a
                  href="https://gilbert-tuyambaze-cv.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 hover:border-slate-400 transition-colors"
                >
                  <BookOpen className="h-4 w-4" /> Download CV
                </a>
              </div>
            </ScrollReveal>
          </div>
        </section>

      </main>
      <Footer />
    </>
  )
}
