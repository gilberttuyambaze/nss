import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Bookmark,
  Sparkles,
  ArrowLeft,
  Layers,
  Search,
  Menu,
  X,
  Flame,
  ChevronRight,
  Calculator,
  Atom,
  FlaskConical,
  Dna,
  History,
  TrendingUp,
  Award,
  Cpu,
  FileText,
  UserRound,
  LogOut,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import AiStudyAssistantModal from './AiStudyAssistantModal';
import { getStudyGoals, getStudentNotes } from '@/services/libraryService';
import { AiStudyMode, LibraryResource } from '@/types/library';
import { useAuth } from '@/contexts/AuthContext';
import { GlassPanel, TutorPanel } from './FuturisticLibraryUi';
import { type LibraryLanguage } from './libraryDesign';

interface LibraryLayoutProps {
  children: React.ReactNode;
  activeSubject?: string;
  onOpenAiAssistant?: (mode?: AiStudyMode, query?: string) => void;
}

export const LibraryLayout: React.FC<LibraryLayoutProps> = ({
  children,
  activeSubject,
  onOpenAiAssistant,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, accessProfile, signOut } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiModalMode, setAiModalMode] = useState<AiStudyMode>('explain_concept');
  const [aiModalQuery, setAiModalQuery] = useState('');
  const [aiContextBook, setAiContextBook] = useState<LibraryResource | null>(null);
  const [isRailExpanded, setIsRailExpanded] = useState(true);
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [language, setLanguage] = useState<LibraryLanguage>('en');
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await signOut();
      navigate('/');
    } catch {
      setIsSigningOut(false);
    }
  };


  const studyGoals = getStudyGoals();
  const notesCount = getStudentNotes().length;

  const handleOpenAi = (mode: AiStudyMode = 'explain_concept', query: string = '', contextBook: LibraryResource | null = null) => {
    setAiModalMode(mode);
    setAiModalQuery(query);
    setAiContextBook(contextBook);
    setIsAiModalOpen(true);
    if (onOpenAiAssistant) {
      onOpenAiAssistant(mode, query);
    }
  };

  const navItems = [
    { label: 'Library Hub', path: '/library', icon: Compass, exact: true },
    { label: 'All Books & Past Papers', path: '/library/books', icon: BookOpen },
    { label: 'Curriculum Tree', path: '/library/curriculum', icon: Layers },
    { label: 'My Reading & Notebook', path: '/library/my-reading', icon: Bookmark, badge: 'Active' },
  ];

  const isNavItemActive = (item: typeof navItems[0]) => {
    if (item.exact) {
      return location.pathname === item.path;
    }
    return location.pathname.startsWith(item.path);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 select-none">
      
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-1 text-[11px] font-semibold text-[#009d83] hover:text-white transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to School Portal</span>
          </Link>
          <Link to="/library/books">
            <Badge className="bg-[#009d83]/20 hover:bg-[#009d83] text-[#009d83] hover:text-white border-[#009d83]/30 text-[9px] font-bold px-1.5 py-0 transition-colors cursor-pointer">
              All Books
            </Badge>
          </Link>
        </div>

        <Link to="/library" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#009d83] text-white shadow-md group-hover:scale-105 transition-transform shrink-0">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="truncate">
            <div className="text-xs font-black uppercase tracking-tight text-white leading-tight">
              NSS DIGITAL LIBRARY
            </div>
            <div className="text-[10px] text-slate-400 font-medium truncate">
              Nyagatare Secondary School
            </div>
          </div>
        </Link>
      </div>

      {/* Socratic AI Study Companion Trigger Banner */}
      <div className="px-4 pt-4 pb-2">
        <button
          onClick={() => handleOpenAi('explain_concept', '')}
          className="w-full p-3 rounded-2xl bg-[#009d83] hover:bg-[#008972] text-white text-left shadow-md hover:shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] group flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20 text-white shrink-0">
              <Sparkles className="h-4 w-4 text-white animate-pulse" />
            </div>
            <div>
              <div className="text-xs font-bold flex items-center gap-1">
                <span>Ask AI Study Tutor</span>
              </div>
              <div className="text-[10px] text-white/80 font-normal">
                Socratic hints & past paper quizzes
              </div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-white/80 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* Navigation Sections (Scrollable) */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-5 scrollbar-thin scrollbar-thumb-slate-800">
        
        {/* Main Sections */}
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Navigation
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#009d83] text-white font-bold shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-[#009d83]'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-[#009d83]/20 text-[#009d83]'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Categorized Academic Subjects Explorer */}
        <div className="space-y-3">
          <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Rwandan Curriculum (S1-S6)</span>
            <Link to="/library/books" className="text-[9px] text-[#009d83] hover:underline">
              All Books
            </Link>
          </div>

          {/* Sciences & Mathematics */}
          <div className="space-y-0.5">
            <div className="px-3 text-[9px] font-bold uppercase text-slate-500 tracking-wider">Sciences & Math</div>
            {[
              { name: 'Mathematics', query: 'Mathematics', icon: Calculator },
              { name: 'Physics', query: 'Physics', icon: Atom },
              { name: 'Chemistry', query: 'Chemistry', icon: FlaskConical },
              { name: 'Biology', query: 'Biology', icon: Dna },
              { name: 'SET (Science & Tech)', query: 'Science & Elementary Technology (SET)', icon: Cpu },
            ].map((sub) => {
              const Icon = sub.icon;
              const isSubActive = location.pathname === '/library/books' && location.search.includes(encodeURIComponent(sub.query));
              return (
                <Link
                  key={sub.name}
                  to={`/library/books?subject=${encodeURIComponent(sub.query)}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isSubActive
                      ? 'bg-white/10 text-white font-bold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-[#009d83]" />
                  <span className="truncate">{sub.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Humanities & Economics */}
          <div className="space-y-0.5">
            <div className="px-3 text-[9px] font-bold uppercase text-slate-500 tracking-wider">Humanities & Social</div>
            {[
              { name: 'Geography', query: 'Geography', icon: Compass },
              { name: 'History & Civics', query: 'History & Citizenship', icon: History },
              { name: 'Economics', query: 'Entrepreneurship & Business', icon: TrendingUp },
              { name: 'Entrepreneurship', query: 'Entrepreneurship & Business', icon: Award },
              { name: 'Religion & Ethics', query: 'Social Studies & Ethics', icon: BookOpen },
              { name: 'Social Studies', query: 'Social Studies & Ethics', icon: Compass },
            ].map((sub) => {
              const Icon = sub.icon;
              const isSubActive = location.pathname === '/library/books' && location.search.includes(encodeURIComponent(sub.query));
              return (
                <Link
                  key={sub.name}
                  to={`/library/books?subject=${encodeURIComponent(sub.query)}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isSubActive
                      ? 'bg-white/10 text-white font-bold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-[#009d83]" />
                  <span className="truncate">{sub.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Languages */}
          <div className="space-y-0.5">
            <div className="px-3 text-[9px] font-bold uppercase text-slate-500 tracking-wider">Languages</div>
            {[
              { name: 'English', query: 'English', icon: BookOpen },
              { name: 'French (Français)', query: 'French', icon: BookOpen },
              { name: 'Kinyarwanda', query: 'Kinyarwanda', icon: BookOpen },
            ].map((sub) => {
              const Icon = sub.icon;
              const isSubActive = location.pathname === '/library/books' && location.search.includes(encodeURIComponent(sub.query));
              return (
                <Link
                  key={sub.name}
                  to={`/library/books?subject=${encodeURIComponent(sub.query)}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isSubActive
                      ? 'bg-white/10 text-white font-bold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-[#009d83]" />
                  <span className="truncate">{sub.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Technology & Applied Sciences */}
          <div className="space-y-0.5">
            <div className="px-3 text-[9px] font-bold uppercase text-slate-500 tracking-wider">Technology & Applied</div>
            {[
              { name: 'ICT & Computing', query: 'ICT & Computer Studies', icon: Cpu },
              { name: 'Agriculture & Environment', query: 'Environmental Studies & Agriculture', icon: FlaskConical },
              { name: 'Health & Sanitation', query: 'Health & Sanitation', icon: Bookmark },
            ].map((sub) => {
              const Icon = sub.icon;
              const isSubActive = location.pathname === '/library/books' && location.search.includes(encodeURIComponent(sub.query));
              return (
                <Link
                  key={sub.name}
                  to={`/library/books?subject=${encodeURIComponent(sub.query)}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isSubActive
                      ? 'bg-white/10 text-white font-bold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-[#009d83]" />
                  <span className="truncate">{sub.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Arts & Sports */}
          <div className="space-y-0.5">
            <div className="px-3 text-[9px] font-bold uppercase text-slate-500 tracking-wider">Arts & Athletics</div>
            {[
              { name: 'Physical Education & Sports', query: 'Physical Education & Sports', icon: Flame },
              { name: 'Music & Performing Arts', query: 'Music & Performing Arts', icon: Sparkles },
              { name: 'Creative Arts & Culture', query: 'Creative Arts & Culture', icon: Layers },
            ].map((sub) => {
              const Icon = sub.icon;
              const isSubActive = location.pathname === '/library/books' && location.search.includes(encodeURIComponent(sub.query));
              return (
                <Link
                  key={sub.name}
                  to={`/library/books?subject=${encodeURIComponent(sub.query)}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isSubActive
                      ? 'bg-white/10 text-white font-bold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-[#009d83]" />
                  <span className="truncate">{sub.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Resource Type Quick Filters */}
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Resource Formats
          </div>
          <Link
            to="/library/books?type=past_paper"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <FileText className="h-3.5 w-3.5 text-[#009d83]" />
            <span>NESA Past Exam Papers</span>
          </Link>
          <Link
            to="/library/books?type=lab_manual"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <FlaskConical className="h-3.5 w-3.5 text-[#009d83]" />
            <span>Practical Lab Manuals</span>
          </Link>
        </div>

      </div>

      {/* Student Study Goals Widget at Bottom of Sidebar */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/60 space-y-2.5">
        <Link
          to="/library/profile"
          onClick={() => setIsMobileMenuOpen(false)}
          className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/90 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#009d83]/70 hover:bg-[#009d83]/15 hover:shadow-lg"
          title="Open and edit your reader profile"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#009d83]/20 text-[#4ade80] transition-transform group-hover:scale-110 group-hover:bg-[#009d83] group-hover:text-white">
            <UserRound className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-black text-white">{accessProfile.displayName || user?.displayName || 'Reader profile'}</p>
            <p className="text-[10px] text-slate-400 transition-colors group-hover:text-emerald-100">Edit profile & password <span className="inline-block transition-transform group-hover:translate-x-0.5">→</span></p>
          </div>
        </Link>
        {/* Sign out of library */}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="flex w-full items-center gap-2.5 rounded-xl border border-red-900/40 bg-red-950/30 px-3 py-2 text-[11px] font-semibold text-red-400 transition-all hover:border-red-600/60 hover:bg-red-900/30 hover:text-red-300 disabled:opacity-50"
          title="Sign out of the library"
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {isSigningOut ? 'Signing out…' : 'Sign out'}
        </button>
        <div className="flex items-center justify-between text-xs">
          <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-[#009d83] fill-[#009d83]" />
            <span>{studyGoals.streakDays}-Day Study Streak</span>
          </span>
          <span className="text-[10px] text-[#009d83] font-semibold font-mono">
            {studyGoals.completedHours}/{studyGoals.weeklyTargetHours}h
          </span>
        </div>

        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-[#009d83] h-full rounded-full transition-all"
            style={{ width: `${Math.min(100, (studyGoals.completedHours / studyGoals.weeklyTargetHours) * 100)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
          <span>{studyGoals.completedBooks} of {studyGoals.targetBooks} Books Read</span>
          <Link to="/library/my-reading" className="text-[#009d83] hover:underline">
            Notebook ({notesCount}) →
          </Link>
        </div>
      </div>

    </div>
  );

  return <>
    <Header />
    <div className="library-shell flex min-h-screen flex-col">
    <div className="flex flex-1 pt-16 sm:pt-[72px]">
    <aside className={`library-rail hidden shrink-0 p-3 transition-[width] duration-300 lg:flex lg:flex-col ${isRailExpanded ? 'w-[260px]' : 'w-[72px]'}`}>
      <div className="mb-7 flex min-h-11 items-center gap-2 px-2">
        <Link to="/library" className="min-w-0 font-library-display text-sm font-bold tracking-wide text-[var(--library-text)]" title="NSS Archive">
          <span className={isRailExpanded ? '' : 'sr-only'}>NSS <span className="text-[var(--library-neon)]">/ ARCHIVE</span></span>
          <BookOpen className={`h-5 w-5 text-[var(--library-neon)] ${isRailExpanded ? 'hidden' : ''}`} />
        </Link>
        <button onClick={() => setIsRailExpanded(!isRailExpanded)} className={`library-icon-button ml-auto ${isRailExpanded ? '' : 'hidden'}`} aria-label="Collapse library navigation"><ChevronRight className="h-4 w-4 rotate-180" /></button>
      </div>
      <nav className="space-y-5" aria-label="Library navigation">
        <div><p className={`px-2 font-library-mono text-[10px] text-slate-500 ${isRailExpanded ? '' : 'sr-only'}`}>BROWSE</p>{navItems.slice(0, 3).map((item) => { const Icon = item.icon; return <Link key={item.path} to={item.path} className={`mt-1 flex min-h-11 items-center gap-3 rounded-[var(--library-radius-control)] px-3 text-sm ${isNavItemActive(item) ? 'bg-[var(--library-neon)]/10 text-[var(--library-neon)] shadow-[var(--library-glow)]' : 'text-slate-300 hover:bg-white/5'}`} title={item.label}><Icon className="h-[18px] w-[18px] shrink-0" /><span className={isRailExpanded ? '' : 'sr-only'}>{item.label}</span></Link> })}</div>
        <div><p className={`px-2 font-library-mono text-[10px] text-slate-500 ${isRailExpanded ? '' : 'sr-only'}`}>MY LIBRARY</p>{navItems.slice(3).map((item) => { const Icon = item.icon; return <Link key={item.path} to={item.path} className="mt-1 flex min-h-11 items-center gap-3 rounded-[var(--library-radius-control)] px-3 text-sm text-slate-300 hover:bg-white/5" title={item.label}><Icon className="h-[18px] w-[18px] shrink-0" /><span className={isRailExpanded ? '' : 'sr-only'}>{item.label}</span></Link> })}</div>
        <div><p className={`px-2 font-library-mono text-[10px] text-slate-500 ${isRailExpanded ? '' : 'sr-only'}`}>TOOLS</p><button onClick={() => setIsTutorOpen(true)} className="mt-1 flex min-h-11 w-full items-center gap-3 rounded-[var(--library-radius-control)] px-3 text-sm text-slate-300 hover:bg-white/5" title="Open tutor"><Sparkles className="h-[18px] w-[18px] text-[var(--library-mint)]" /><span className={isRailExpanded ? '' : 'sr-only'}>Tutor</span></button></div>
      </nav>
    </aside>
    <div className="min-w-0 flex-1 pb-0"><header className="library-topbar px-4 py-3 sm:px-6"><div className="mx-auto flex max-w-[1500px] items-center justify-end gap-3"><div className="flex items-center gap-2"><select value={language} onChange={(event) => setLanguage(event.target.value as LibraryLanguage)} className="library-select border-0 px-2" aria-label="Language"><option value="en">EN</option><option value="fr">FR</option><option value="rw">RW</option></select><button className="library-control" onClick={() => setIsTutorOpen(true)}><span className="library-orb" /> <span className="hidden sm:inline">TUTOR</span></button><Link to="/library/profile" className="library-icon-button" aria-label="Open profile"><UserRound className="h-4 w-4" /></Link><button onClick={handleSignOut} disabled={isSigningOut} className="library-icon-button text-red-400 hover:text-red-300 hover:bg-red-950/40 disabled:opacity-40" aria-label="Sign out" title="Sign out"><LogOut className="h-4 w-4" /></button></div></div></header>
      <main className="mx-auto max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8">{children}</main>
      <nav className="library-glass-overlay mt-4 flex justify-around border-x-0 border-b-0 p-2 lg:hidden" aria-label="Mobile library navigation">{navItems.slice(0, 2).map((item) => <Link key={item.path} to={item.path} className="flex min-h-11 min-w-11 items-center justify-center text-slate-300" aria-label={item.label}><item.icon className="h-5 w-5" /></Link>)}<Link to="/library/my-reading" className="flex min-h-11 min-w-11 items-center justify-center text-slate-300" aria-label="My library"><Bookmark className="h-5 w-5" /></Link><button onClick={() => setIsTutorOpen(true)} className="flex min-h-11 min-w-11 items-center justify-center text-[var(--library-neon)]" aria-label="Open tutor"><Sparkles className="h-5 w-5" /></button><button onClick={handleSignOut} disabled={isSigningOut} className="flex min-h-11 min-w-11 items-center justify-center text-red-400 disabled:opacity-40" aria-label="Sign out"><LogOut className="h-5 w-5" /></button></nav>
    </div>
    </div>
    <TutorPanel open={isTutorOpen} onClose={() => setIsTutorOpen(false)} language={language} />
    </div>
    <Footer />
  </>;
};

export default LibraryLayout;
