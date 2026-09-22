import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  BookOpen,
  Building2,
  Calendar,
  ChevronDown,
  Compass,
  Cpu,
  GraduationCap,
  Heart,
  Lightbulb,
  MapPin,
  Menu,
  MessageSquareQuote,
  Newspaper,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { DonationModal } from './DonationModal';
import { GlobalCommandSearch } from './GlobalCommandSearch';
import { useAuth } from '@/contexts/AuthContext';
import { getHeaderSystemNav } from '@/loginpage/lib/systemNavigation';

interface HeaderProps {
  variant?: 'default' | 'system';
}

export const Header = ({ variant = 'default' }: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDonationOpen, setIsDonationOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { accessProfile, user } = useAuth();

  const isSystem = variant === 'system';
  const isHome = location.pathname === '/' && !location.hash;

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const systemNavItems = [
    ...getHeaderSystemNav(accessProfile).map((item) => ({
      name: item.label,
      href: item.to,
      type: 'route' as const,
      icon: item.icon,
    })),
    { name: 'Website', href: '/', type: 'route' as const, icon: Compass },
  ];

  const scrollToSection = (sectionId: string) => {
    if (location.pathname !== '/') {
      window.location.href = `/#${sectionId}`;
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setIsMenuOpen(false);
  };

  // Hero overlay mode: On Home page before user scrolls down (Zero border, pure seamless hero integration)
  const isHeroOverlay = !isScrolled && isHome && !isSystem;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[1000] h-16 sm:h-[72px] flex items-center transition-all duration-300 ${
          isHeroOverlay
            ? 'bg-gradient-to-b from-slate-950/70 via-slate-950/20 to-transparent text-white border-none shadow-none'
            : isSystem
            ? 'border-b border-slate-200 bg-white/95 text-slate-900 shadow-xs backdrop-blur-md'
            : isScrolled
            ? 'bg-white/95 text-slate-900 shadow-md backdrop-blur-md border-b border-slate-200/80'
            : 'bg-white text-slate-900 border-b border-slate-200/60 shadow-2xs'
        }`}
      >
        <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 xl:px-8 flex items-center justify-between gap-2 sm:gap-4">
          {/* School Crest & Identity Stack */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0 mr-1 lg:mr-2 xl:mr-4">
            <div
              className={`flex h-9 w-9 sm:h-10 sm:w-10 xl:h-11 xl:w-11 shrink-0 items-center justify-center rounded-xl p-0.5 transition-transform group-hover:scale-105 shadow-2xs ${
                isHeroOverlay ? 'bg-white/95 border border-white/30' : 'bg-white border border-slate-100'
              }`}
            >
              <img
                src="/images/nss-logo.jpg"
                alt="Nyagatare Secondary School Crest"
                className="nss-logo-3d h-full w-full object-contain"
              />
            </div>
            <div className="flex flex-col justify-center select-none">
              <div
                className={`text-xs sm:text-[13px] xl:text-[14px] font-black uppercase tracking-tight leading-tight whitespace-nowrap transition-colors ${
                  isHeroOverlay ? 'text-white drop-shadow-md' : 'text-slate-900'
                }`}
              >
                NYAGATARE SECONDARY SCHOOL
              </div>
              <div
                className={`text-[9px] sm:text-[10px] xl:text-[11px] font-semibold tracking-tight leading-tight whitespace-nowrap transition-colors ${
                  isHeroOverlay ? 'text-emerald-300 drop-shadow-xs' : 'text-slate-500'
                }`}
              >
                Knowledge · Discipline · Excellence
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {isSystem ? (
              systemNavItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-emerald-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
                >
                  {'icon' in item && item.icon ? <item.icon className="h-3.5 w-3.5 text-slate-400" /> : null}
                  {item.name}
                </Link>
              ))
            ) : (
              <>
                {/* 1. Home */}
                <Link
                  to="/"
                  className={`px-2.5 py-1.5 xl:px-3 xl:py-2 text-xs xl:text-sm font-semibold rounded-full transition-all whitespace-nowrap ${
                    isHeroOverlay
                      ? isHome
                        ? 'text-emerald-400 bg-white/15 font-bold border border-emerald-400/30 drop-shadow-xs'
                        : 'text-white/90 hover:text-white hover:bg-white/10'
                      : isHome
                      ? 'text-emerald-700 bg-emerald-50/90 font-bold'
                      : 'text-slate-700 hover:text-emerald-700 hover:bg-slate-50'
                  }`}
                >
                  Home
                </Link>

                {/* 2. About NSS Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 xl:px-3 xl:py-2 text-xs xl:text-sm font-semibold rounded-full outline-none transition-colors cursor-pointer whitespace-nowrap ${
                      isHeroOverlay
                        ? 'text-white/90 hover:text-white hover:bg-white/10'
                        : 'text-slate-700 hover:text-emerald-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>About</span>
                    <ChevronDown className={`h-3 w-3 xl:h-3.5 xl:w-3.5 ${isHeroOverlay ? 'opacity-80' : 'opacity-60'}`} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-72 rounded-2xl p-2 bg-white text-slate-900 border border-slate-200/90 shadow-2xl space-y-1">
                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <button onClick={() => scrollToSection('about')} className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 mt-0.5">
                          <ShieldCheck className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">About NSS Rwanda</div>
                          <div className="text-[11px] text-slate-500">Mission, vision & school philosophy</div>
                        </div>
                      </button>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <button onClick={() => scrollToSection('why-nss')} className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 mt-0.5">
                          <Sparkles className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">The NSS Distinction</div>
                          <div className="text-[11px] text-slate-500">4 pillars of academic & character strength</div>
                        </div>
                      </button>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <Link to="/board-members" className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 mt-0.5">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Leadership & Board</div>
                          <div className="text-[11px] text-slate-500">Board of Governors & School administration</div>
                        </div>
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <Link to="/blog" className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 mt-0.5">
                          <Newspaper className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">News & Announcements</div>
                          <div className="text-[11px] text-slate-500">Milestones, press releases & articles</div>
                        </div>
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <button onClick={() => scrollToSection('contact')} className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-700 mt-0.5">
                          <Phone className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Contact Administration</div>
                          <div className="text-[11px] text-slate-500">Campus location, phone & email</div>
                        </div>
                      </button>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* 3. Academics Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 xl:px-3 xl:py-2 text-xs xl:text-sm font-semibold rounded-full outline-none transition-colors cursor-pointer whitespace-nowrap ${
                      isHeroOverlay
                        ? 'text-white/90 hover:text-white hover:bg-white/10'
                        : 'text-slate-700 hover:text-emerald-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>Academics</span>
                    <ChevronDown className={`h-3 w-3 xl:h-3.5 xl:w-3.5 ${isHeroOverlay ? 'opacity-80' : 'opacity-60'}`} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-72 rounded-2xl p-2 bg-white text-slate-900 border border-slate-200/90 shadow-2xl space-y-1">
                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <button onClick={() => scrollToSection('academics')} className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 mt-0.5">
                          <BookOpen className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Curriculum & Combinations</div>
                          <div className="text-[11px] text-slate-500">Sciences, STEM, ICT & Humanities</div>
                        </div>
                      </button>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <button onClick={() => scrollToSection('stem-innovation')} className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 mt-0.5">
                          <Cpu className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">STEM & Science Laboratories</div>
                          <div className="text-[11px] text-slate-500">Physics, Chemistry, Biology & ICT Labs</div>
                        </div>
                      </button>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <Link to="/library" className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 mt-0.5">
                          <BookOpen className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                            <span>NSS Digital Library</span>
                            <span className="rounded-full bg-emerald-100 text-emerald-800 px-1.5 py-0.2 text-[9px] font-bold">New</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Textbooks, past papers & Socratic AI tutor</div>
                        </div>
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <button onClick={() => scrollToSection('stem-innovation')} className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 mt-0.5">
                          <Lightbulb className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Student Innovation Showcase</div>
                          <div className="text-[11px] text-slate-500">Robotics, IoT bell & weather stations</div>
                        </div>
                      </button>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <Link to="/events" className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-700 mt-0.5">
                          <Calendar className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Academic Calendar</div>
                          <div className="text-[11px] text-slate-500">Terms, schedules & exam milestones</div>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* 4. Admissions Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 xl:px-3 xl:py-2 text-xs xl:text-sm font-semibold rounded-full outline-none transition-colors cursor-pointer whitespace-nowrap ${
                      isHeroOverlay
                        ? 'text-white/90 hover:text-white hover:bg-white/10'
                        : 'text-slate-700 hover:text-emerald-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>Admissions</span>
                    <ChevronDown className={`h-3 w-3 xl:h-3.5 xl:w-3.5 ${isHeroOverlay ? 'opacity-80' : 'opacity-60'}`} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-72 rounded-2xl p-2 bg-white text-slate-900 border border-slate-200/90 shadow-2xl space-y-1">
                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <button onClick={() => scrollToSection('admissions')} className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 mt-0.5">
                          <Sparkles className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Admissions Guide</div>
                          <div className="text-[11px] text-slate-500">5-step streamlined application journey</div>
                        </div>
                      </button>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <Link to="/enroll" className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 mt-0.5">
                          <GraduationCap className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                            <span>Apply Online 2026/2027</span>
                            <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.2 text-[9px] font-bold">Open</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Submit multi-step student enrollment</div>
                        </div>
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <Link to="/applicant-portal" className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 mt-0.5">
                          <UserCheck className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Applicant Status Portal</div>
                          <div className="text-[11px] text-slate-500">Track admission letters & review status</div>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* 5. Campus Life Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 xl:px-3 xl:py-2 text-xs xl:text-sm font-semibold rounded-full outline-none transition-colors cursor-pointer whitespace-nowrap ${
                      isHeroOverlay
                        ? 'text-white/90 hover:text-white hover:bg-white/10'
                        : 'text-slate-700 hover:text-emerald-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>Campus Life</span>
                    <ChevronDown className={`h-3 w-3 xl:h-3.5 xl:w-3.5 ${isHeroOverlay ? 'opacity-80' : 'opacity-60'}`} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-72 rounded-2xl p-2 bg-white text-slate-900 border border-slate-200/90 shadow-2xl space-y-1">
                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <button onClick={() => scrollToSection('campus-map')} className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 mt-0.5">
                          <MapPin className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Campus Blueprint & Map</div>
                          <div className="text-[11px] text-slate-500">Interactive tour of facilities & labs</div>
                        </div>
                      </button>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <button onClick={() => scrollToSection('student-life')} className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 mt-0.5">
                          <Trophy className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Clubs & Athletics</div>
                          <div className="text-[11px] text-slate-500">Sports, Robotics, Debate & Cultural arts</div>
                        </div>
                      </button>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <Link to="/events" className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-700 mt-0.5">
                          <Calendar className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Events & Competitions</div>
                          <div className="text-[11px] text-slate-500">STEM Fair, Open Days & tournaments</div>
                        </div>
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <Link to="/testimonials" className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 mt-0.5">
                          <MessageSquareQuote className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Student &amp; Alumni Voices</div>
                          <div className="text-[11px] text-slate-500">Inspiring stories from NSS scholars</div>
                        </div>
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="rounded-xl p-2.5 focus:bg-emerald-50 focus:text-emerald-800 cursor-pointer">
                      <Link to="/feedback" className="flex items-start gap-3 w-full text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 mt-0.5">
                          <Heart className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">Share Feedback</div>
                          <div className="text-[11px] text-slate-500">Help NSS improve — we read every message</div>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-1.5 xl:gap-2.5 shrink-0">
            {/* Quick Search Button */}
            {!isSystem && (
              <button
                type="button"
                onClick={() => setIsCommandOpen(true)}
                className={`flex h-9 w-9 xl:h-10 xl:w-10 items-center justify-center rounded-full transition-all shadow-2xs cursor-pointer shrink-0 ${
                  isHeroOverlay
                    ? 'border border-white/30 bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm'
                    : 'border border-slate-200/90 bg-slate-50/80 hover:bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
                title="Search site (Ctrl+K)"
                aria-label="Search site"
              >
                <Search className="h-4 w-4" />
              </button>
            )}

            {/* Donate Button */}
            {!isSystem && (
              <button
                type="button"
                onClick={() => setIsDonationOpen(true)}
                className={`inline-flex items-center gap-1.5 rounded-full text-xs font-bold px-3 py-2 xl:px-4 xl:py-2 transition-all shadow-2xs hover:shadow-xs cursor-pointer shrink-0 whitespace-nowrap ${
                  isHeroOverlay
                    ? 'border border-rose-400/40 bg-rose-500/20 hover:bg-rose-500/30 text-white backdrop-blur-sm'
                    : 'border border-rose-200/80 bg-rose-50/60 hover:bg-rose-100 text-rose-700'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isHeroOverlay ? 'text-rose-300 fill-rose-300/40' : 'text-rose-500 fill-rose-100'}`} />
                <span>Donate</span>
              </button>
            )}

            {/* Library entry: unauthenticated readers land on the protected sign-in gateway. */}
            {!isSystem && (
              <Link
                to="/library"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold transition-all shadow-2xs hover:-translate-y-0.5 hover:shadow-sm shrink-0 whitespace-nowrap ${
                  isHeroOverlay
                    ? 'border-emerald-300/50 bg-emerald-400/15 text-white hover:bg-emerald-400/25 backdrop-blur-sm'
                    : 'border-[#009d83]/25 bg-emerald-50 text-[#007d69] hover:border-[#009d83]/55 hover:bg-emerald-100'
                }`}
                title={user ? 'Open NSS Digital Library' : 'Sign in to NSS Digital Library'}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{user ? 'My Library' : 'Library Sign In'}</span>
              </Link>
            )}

            {/* Student Portal Button */}
            <Link
              to="/login"
              className={`inline-flex items-center gap-1.5 rounded-full text-xs font-bold px-3.5 py-2 xl:px-4.5 xl:py-2 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 shrink-0 whitespace-nowrap ${
                isHeroOverlay
                  ? 'bg-[#00E575] hover:bg-[#00c966] text-slate-950 shadow-md shadow-emerald-500/25 font-black'
                  : 'bg-[#18114a] hover:bg-[#281e6b] text-white'
              }`}
            >
              <User className={`h-3.5 w-3.5 ${isHeroOverlay ? 'text-slate-950' : 'text-emerald-300'}`} />
              <span>Student Portal</span>
            </Link>
          </div>

          {/* Mobile Action Controls (< 1024px) */}
          <div className="flex items-center gap-1 lg:hidden shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsCommandOpen(true)}
              className={`rounded-full h-9 w-9 ${isHeroOverlay ? 'text-white hover:bg-white/15' : 'text-slate-700 hover:bg-slate-100'}`}
              aria-label="Search site"
            >
              <Search className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`rounded-full h-9 w-9 ${isHeroOverlay ? 'text-white hover:bg-white/15' : 'text-slate-700 hover:bg-slate-100'}`}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Drawer (< 1024px) */}
        <AnimatePresence initial={false}>
          {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="lg:hidden absolute top-full left-0 right-0 bg-white text-slate-900 border-b border-slate-200 p-4 shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            <div className="space-y-1 mb-6">
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-emerald-700 bg-emerald-50/80"
              >
                <span>Home</span>
                <span>→</span>
              </Link>
              <button
                onClick={() => scrollToSection('about')}
                className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors text-left"
              >
                <span>About NSS & Leadership</span>
                <span>→</span>
              </button>
              <button
                onClick={() => scrollToSection('academics')}
                className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors text-left"
              >
                <span>Academics & Combinations</span>
                <span>→</span>
              </button>
              <Link
                to="/library"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-emerald-800 bg-emerald-50/60 hover:bg-emerald-100/80 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <span>📚 NSS Digital Library</span>
                  <span className="rounded-full bg-emerald-600 text-white px-1.5 py-0.2 text-[9px] font-bold">New</span>
                </span>
                <span>→</span>
              </Link>
              <button
                onClick={() => scrollToSection('stem-innovation')}
                className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors text-left"
              >
                <span>STEM Labs & Innovation</span>
                <span>→</span>
              </button>
              <Link
                to="/enroll"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <span>Apply Online (2026/2027)</span>
                <span>→</span>
              </Link>
              <Link
                to="/applicant-portal"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <span>Track Application Status</span>
                <span>→</span>
              </Link>
              <button
                onClick={() => scrollToSection('campus-map')}
                className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors text-left"
              >
                <span>Campus Blueprint & Map</span>
                <span>→</span>
              </button>
              <Link
                to="/events"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <span>Events & School Calendar</span>
                <span>→</span>
              </Link>
              <Link
                to="/blog"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <span>News & Announcements</span>
                <span>→</span>
              </Link>
              <Link
                to="/board-members"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <span>Board of Governors</span>
                <span>→</span>
              </Link>
              <button
                onClick={() => scrollToSection('contact')}
                className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors text-left"
              >
                <span>Contact Administration</span>
                <span>→</span>
              </button>
            </div>

            <div className="flex flex-col gap-3 px-2 pt-2 border-t border-slate-100">
              <Button
                onClick={() => {
                  setIsMenuOpen(false);
                  setIsDonationOpen(true);
                }}
                variant="outline"
                className="w-full border-rose-200 bg-rose-50/50 text-rose-700 font-bold py-3 rounded-full flex items-center justify-center gap-2"
              >
                <Heart className="h-4 w-4 text-rose-500 fill-rose-100" />
                <span>Donate to NSS</span>
              </Button>

              <Button
                asChild
                variant="outline"
                className="w-full border-[#009d83]/30 bg-emerald-50 text-[#007d69] hover:bg-emerald-100 font-bold py-3 rounded-full flex items-center justify-center gap-2"
              >
                <Link to="/library" onClick={() => setIsMenuOpen(false)}>
                  <BookOpen className="h-4 w-4" />
                  <span>{user ? 'Open My Library' : 'Library Sign In / Register'}</span>
                </Link>
              </Button>

              <Button
                asChild
                className="w-full bg-[#18114a] hover:bg-[#281e6b] text-white font-bold py-3 rounded-full flex items-center justify-center gap-2 shadow-sm"
              >
                <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                  <User className="h-4 w-4 text-emerald-300" />
                  <span>Student Portal Login</span>
                </Link>
              </Button>
            </div>
          </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Global Command Search Dialog */}
      <GlobalCommandSearch open={isCommandOpen} onOpenChange={setIsCommandOpen} />

      {/* Donation Modal */}
      {!isSystem && <DonationModal open={isDonationOpen} onOpenChange={setIsDonationOpen} />}
    </>
  );
};

export default Header;
