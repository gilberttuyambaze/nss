import { useMemo, useState, type ReactNode } from 'react'
import { ArrowRight, BookOpen, CalendarDays, FlaskConical, GraduationCap } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import LibraryLayout from '@/components/library/LibraryLayout'
import BookReaderModal from '@/components/library/BookReaderModal'
import { BookCard, CommandSearch, EmptyState, GlassPanel, SectionHeader, Skeleton, StatWidget } from '@/components/library/FuturisticLibraryUi'
import { useLibraryResources, getReadingProgress, getStudyGoals } from '@/services/libraryService'
import type { LibraryResource, ReadingProgressItem } from '@/types/library'

export default function Library() {
  const navigate = useNavigate()
  const { resources, loading } = useLibraryResources()
  const [reader, setReader] = useState<LibraryResource | null>(null)
  const progress = getReadingProgress()
  const goals = getStudyGoals()
  const continuing = useMemo(() => progress.map((item) => ({ resource: resources.find((entry) => entry.id === item.resourceId), item })).filter((entry): entry is { resource: LibraryResource; item: ReadingProgressItem } => Boolean(entry.resource)).slice(0, 4), [resources, progress])
  const recent = useMemo(() => [...resources].sort((a, b) => b.year - a.year).slice(0, 4), [resources])
  const papers = useMemo(() => resources.filter((resource) => resource.resourceType === 'past_paper').slice(0, 4), [resources])
  const subjects = useMemo(() => Array.from(new Set(resources.map((resource) => resource.subject))).slice(0, 8), [resources])
  return <LibraryLayout><div className="space-y-9 pb-8">
    <section className="pt-3 sm:pt-7"><p className="mb-3 font-library-mono text-[10px] text-[var(--library-neon)]">NSS DIGITAL LIBRARY / RWANDA CBC</p><h1 className="font-library-display max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl">Search the curriculum. Build your next idea.</h1><p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">Verified resources for Senior 1–6: textbooks, NESA past papers, laboratory guides and syllabi.</p><div className="mt-7"><CommandSearch language="en" onSearch={(query) => navigate(`/library/books?q=${encodeURIComponent(query)}`)} /></div></section>
    <section className="grid gap-4 lg:grid-cols-[1.5fr_.5fr]"><GlassPanel level="raised" className="relative overflow-hidden p-5 sm:p-6"><div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-[var(--library-amber)]/15 blur-3xl" /><p className="font-library-mono text-[10px] text-[var(--library-neon)]">RESEARCH PATHWAY</p><h2 className="mt-2 font-library-display text-2xl font-bold text-white">Explore verified national learning resources.</h2><p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">Pick up where you left off, prepare for an exam, or progress through a subject one focused resource at a time.</p><Link to="/library/books" className="library-control mt-5 w-fit border-[var(--library-neon)]/40 text-[var(--library-neon)]">Open catalogue <ArrowRight className="h-4 w-4" /></Link></GlassPanel><StatWidget streak={goals.streakDays} hours={`${goals.completedHours}/${goals.weeklyTargetHours} HRS`} /></section>
    <Shelf title="Continue reading" to="/library/my-reading">{loading ? <Skeleton /> : continuing.length ? <Grid resources={continuing.map(({ resource, item }) => ({ resource, item }))} onOpen={setReader} /> : <EmptyState />}</Shelf>
    <Shelf title="Recently added"><Grid resources={recent.map((resource) => ({ resource }))} onOpen={setReader} /></Shelf>
    <Shelf title="Past papers by year" to="/library/books?type=past_paper" emphasis="amber">{papers.length ? <Grid resources={papers.map((resource) => ({ resource }))} onOpen={setReader} /> : <EmptyState query="past papers" />}</Shelf>
    <Shelf title="Browse by subject"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{subjects.map((subject, index) => <Link key={subject} to={`/library/books?subject=${encodeURIComponent(subject)}`}><GlassPanel className="group min-h-28 p-4 transition-transform duration-200 hover:-translate-y-1 hover:border-[var(--library-neon)]/50"><div className="flex justify-between"><span className="font-library-mono text-[10px] text-slate-500">0{index + 1} / SUBJECT</span>{index % 2 ? <GraduationCap className="h-5 w-5 text-[var(--library-neon)]" /> : <FlaskConical className="h-5 w-5 text-[var(--library-amber)]" />}</div><h3 className="mt-5 font-library-display text-base font-bold text-white">{subject}</h3></GlassPanel></Link>)}</div></Shelf>
    <GlassPanel className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"><div><p className="library-amber-kicker font-library-mono text-[10px]">NESA EXAM DESK</p><h2 className="mt-2 font-library-display text-lg font-bold text-white">Prepare with past papers by year.</h2></div><Link to="/library/books?type=past_paper" className="library-control library-amber-control w-fit"><CalendarDays className="h-4 w-4" /> Browse exams</Link></GlassPanel>
  </div><BookReaderModal resource={reader as LibraryResource} isOpen={Boolean(reader)} onClose={() => setReader(null)} /></LibraryLayout>
}

function Shelf({ title, to, emphasis, children }: { title: string; to?: string; emphasis?: 'default' | 'amber'; children: ReactNode }) { return <section><SectionHeader title={title} to={to} emphasis={emphasis} />{children}</section> }
function Grid({ resources, onOpen }: { resources: Array<{ resource: LibraryResource; item?: ReadingProgressItem }>; onOpen: (resource: LibraryResource) => void }) { return <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{resources.map(({ resource, item }) => <BookCard key={resource.id} resource={resource} progress={item} onOpen={() => onOpen(resource)} />)}</div> }
