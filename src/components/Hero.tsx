import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, FlaskConical, GraduationCap, Trophy } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { loadGsap } from '@/animations/runtime';
import { useMagnetic } from '@/hooks/useMagnetic';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function Hero() {
  const heroRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const primaryMagnetic = useMagnetic<HTMLButtonElement>(0.11)
  const libraryMagnetic = useMagnetic<HTMLAnchorElement>(0.08)

  useEffect(() => {
    if (reducedMotion || !heroRef.current) return
    let cancelled = false
    let cleanup = () => undefined

    void loadGsap().then(({ gsap }) => {
      if (cancelled || !heroRef.current) return
      const scope = gsap.context(() => {
        const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
        timeline
          .from('[data-hero-callout]', { autoAlpha: 0, y: -14, duration: 0.55 })
          .from('[data-hero-stats]', { autoAlpha: 0, y: 20, duration: 0.65 }, '-=.15')

        heroRef.current?.querySelectorAll<HTMLElement>('[data-count]').forEach((counter) => {
          const target = Number(counter.dataset.count ?? 0)
          const suffix = counter.dataset.suffix ?? ''
          const value = { current: 0 }
          gsap.to(value, {
            current: target,
            duration: 1.15,
            delay: 0.35,
            ease: 'power2.out',
            onUpdate: () => { counter.textContent = `${Math.round(value.current).toLocaleString()}${suffix}` },
          })
        })
      }, heroRef)
      cleanup = () => scope.revert()
    }).catch(() => undefined)

    return () => {
      cancelled = true
      cleanup()
    }
  }, [reducedMotion])

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div ref={heroRef} className="relative w-full h-screen min-h-[620px] max-h-[960px] flex flex-col justify-between overflow-hidden bg-slate-900 select-none pt-[11vh] sm:pt-[12vh]">
      {/* 1. Panoramic Background Image & Lighting Overlays */}
      <div
        className="absolute inset-0 bg-cover bg-[center_top_18%] sm:bg-center bg-no-repeat transition-transform duration-1000 scale-[1.01]"
        style={{
          backgroundImage: `url('/images/back(1).jpeg'), url('/images/back%20(1).jpeg'), url('/images/back-1.jpeg')`,
        }}
      />
      <div className="hero-aurora absolute inset-0 pointer-events-none" />
      {/* Cinematic Dual-Tone Overlays for High Contrast Readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/55 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-black/15 pointer-events-none" />

      {/* Top-Right Handwritten Script Callout Badge */}
      <div data-hero-callout className="hidden md:flex flex-col items-center absolute top-20 sm:top-24 lg:top-24 right-6 lg:right-16 xl:right-20 -rotate-3 select-none pointer-events-none z-10 animate-in fade-in duration-700">
        <div className="font-script text-2xl sm:text-3xl lg:text-[38px] font-bold text-[#2e347d] drop-shadow-[0_1.5px_1px_rgba(255,255,255,0.9)] tracking-tight text-center leading-none">
          Better Students<br />A Brighter Future
        </div>
        {/* Emerald Curved Swoosh Underline */}
        <svg
          className="w-40 lg:w-48 h-5 -mt-1 text-[#00E575] overflow-visible"
          viewBox="0 0 220 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M6 16C55 4 140 2 214 18C175 22 88 25 22 23"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="drop-shadow-xs"
          />
        </svg>
      </div>

      {/* 2. Main Hero Text & Action CTAs (Centered within the upper portion) */}
      <div className="relative flex-1 flex items-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10 pt-2 sm:pt-4">
        <div className="max-w-2xl sm:max-w-3xl flex flex-col items-start text-left">
          {/* Kicker Badge */}
          <ScrollReveal animation="clip-up" delay={100}>
            <div className="text-emerald-400 font-bold text-xs sm:text-sm tracking-[0.2em] uppercase mb-2 sm:mb-3 drop-shadow-xs">
              NYAGATARE SECONDARY SCHOOL
            </div>
          </ScrollReveal>

          {/* Main Headline */}
          <ScrollReveal animation="clip-up" delay={200}>
            <h1 className="text-2xl sm:text-4xl lg:text-[44px] xl:text-[50px] font-black text-white tracking-tight leading-[1.08] mb-2.5 sm:mb-3.5">
              Academic Excellence.
              <br />
              Discipline. <span className="text-[#00E575]">STEM Leadership.</span>
            </h1>
          </ScrollReveal>

          {/* Subtitle */}
          <ScrollReveal animation="fade-up" delay={300}>
            <p className="text-xs sm:text-sm lg:text-[15px] xl:text-base text-slate-100 max-w-lg lg:max-w-xl leading-relaxed mb-4 sm:mb-6 opacity-95 font-normal">
              Nurturing curious minds, building <span className="text-[#F59E0B] font-bold">strong character</span>, and preparing future leaders through <span className="text-[#059669] font-bold bg-white/10 px-1.5 py-0.5 rounded-md">quality education, science & innovation</span>.
            </p>
          </ScrollReveal>

          {/* Action Buttons */}
          <ScrollReveal animation="scale-in" delay={400}>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              {/* Explore NSS Button */}
              <button
                ref={primaryMagnetic.ref}
                onPointerMove={primaryMagnetic.onPointerMove}
                onPointerLeave={primaryMagnetic.onPointerLeave}
                onClick={() => scrollToSection('about')}
                data-analytics-id="explore-nss"
                data-analytics-context="hero"
                className="motion-magnetic inline-flex items-center gap-2 rounded-full bg-[#00E575] hover:bg-[#00c966] text-slate-950 font-bold px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm shadow-md shadow-emerald-500/25 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <ArrowRight className="h-4 w-4 stroke-[3]" />
                <span>Explore NSS</span>
              </button>

              {/* Digital Library Button */}
              <Link
                ref={libraryMagnetic.ref}
                onPointerMove={libraryMagnetic.onPointerMove}
                onPointerLeave={libraryMagnetic.onPointerLeave}
                to="/library"
                data-analytics-id="open-digital-library"
                data-analytics-context="hero"
                className="motion-magnetic inline-flex items-center gap-2 rounded-full border border-white/50 hover:border-white text-white bg-white/10 hover:bg-white/20 backdrop-blur-md px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-white" />
                <span>Digital Library</span>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>

      {/* 3. Corner Graphical Curved Wave Ribbons */}
      {/* Bottom-Left Curved Wave Accent (Navy & Green) */}
      <div className="absolute bottom-0 left-0 pointer-events-none z-10 w-36 sm:w-48 md:w-60 lg:w-72 select-none overflow-hidden leading-none">
        <svg
          viewBox="0 0 380 240"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto"
        >
          {/* Deep Navy Curved Wave */}
          <path
            d="M0 240V30C45 30 100 80 160 150C210 210 270 240 330 240H0Z"
            fill="#18114a"
          />
          {/* Vibrant Emerald Curved Ribbon */}
          <path
            d="M0 110C45 110 95 155 145 240H175C125 150 70 85 0 85V110Z"
            fill="#00E575"
          />
        </svg>
      </div>

      {/* Bottom-Right Curved Wave Accent (Emerald Ribbon) */}
      <div className="absolute bottom-0 right-0 pointer-events-none z-10 w-28 sm:w-36 md:w-48 lg:w-56 select-none overflow-hidden leading-none">
        <svg
          viewBox="0 0 320 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto"
        >
          {/* Emerald Curved Swoop */}
          <path
            d="M320 200V40C270 40 210 95 140 200H320Z"
            fill="#00E575"
          />
        </svg>
      </div>

      {/* 4. Bottom Overlapping Floating Stats Bar (Fitted inside the 100vh Viewport) */}
      <div data-hero-stats className="relative z-20 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-3 sm:pb-4 lg:pb-5">
        <div className="rounded-2xl lg:rounded-3xl bg-white shadow-[0_15px_40px_rgba(15,23,42,0.14)] border border-slate-100 py-3 sm:py-3.5 px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-2 md:divide-x md:divide-slate-100">
          {/* Stat 1: 1,200+ Students */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={reducedMotion ? undefined : { y: -3, scale: 1.015 }}
            transition={{ duration: 0.34, delay: 0.08, ease: 'easeOut' }}
            className="flex items-center gap-3 md:px-3"
          >
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#059669]/10 text-[#059669]">
              <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <div className="text-lg sm:text-xl xl:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                <span data-count="1200" data-suffix="+" className="text-[#059669]">1,200+</span>
              </div>
              <div className="text-[11px] sm:text-xs xl:text-sm font-semibold text-slate-500">
                Enrolled Students
              </div>
            </div>
          </motion.div>

          {/* Stat 2: 40+ Qualified Teachers */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={reducedMotion ? undefined : { y: -3, scale: 1.015 }}
            transition={{ duration: 0.34, delay: 0.16, ease: 'easeOut' }}
            className="flex items-center gap-3 md:px-3"
          >
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#F59E0B]/10 text-[#F59E0B]">
              <BookOpen className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <div className="text-lg sm:text-xl xl:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                <span data-count="40" data-suffix="+" className="text-[#F59E0B]">40+</span>
              </div>
              <div className="text-[11px] sm:text-xs xl:text-sm font-semibold text-slate-500">
                Qualified Faculty
              </div>
            </div>
          </motion.div>

          {/* Stat 3: 100% Commitment to Excellence */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={reducedMotion ? undefined : { y: -3, scale: 1.015 }}
            transition={{ duration: 0.34, delay: 0.24, ease: 'easeOut' }}
            className="flex items-center gap-3 md:px-3"
          >
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#059669]/10 text-[#059669]">
              <Trophy className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <div className="text-lg sm:text-xl xl:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                <span data-count="100" data-suffix="%" className="text-[#059669]">100%</span>
              </div>
              <div className="text-[11px] sm:text-xs xl:text-sm font-semibold text-slate-500">
                Excellence Pass Rate
              </div>
            </div>
          </motion.div>

          {/* Stat 4: STEM Innovation & Leadership */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={reducedMotion ? undefined : { y: -3, scale: 1.015 }}
            transition={{ duration: 0.34, delay: 0.32, ease: 'easeOut' }}
            className="flex items-center gap-3 md:px-3"
          >
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#F59E0B]/10 text-[#F59E0B]">
              <FlaskConical className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <div className="text-lg sm:text-xl xl:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                <span className="text-[#F59E0B]">STEM</span>
              </div>
              <div className="text-[11px] sm:text-xs xl:text-sm font-semibold text-slate-500">
                Innovation & Labs
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Hero;
