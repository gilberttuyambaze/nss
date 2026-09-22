import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import LibraryLayout from '@/components/library/LibraryLayout'
import BookReaderModal from '@/components/library/BookReaderModal'
import { BookCard, EmptyState, FilterBar, GlassPanel, Skeleton } from '@/components/library/FuturisticLibraryUi'
import { useLibraryResources } from '@/services/libraryService'
import type { EducationLevel, LibraryResource, ResourceType } from '@/types/library'

export default function LibraryBooks() {
  const [params, setParams] = useSearchParams()
  const { resources, loading } = useLibraryResources()
  const [query, setQuery] = useState(params.get('q') || '')
  const [level, setLevel] = useState<EducationLevel | 'all'>('all')
  const [type, setType] = useState<ResourceType | 'all'>((params.get('type') as ResourceType) || 'all')
  const [sort, setSort] = useState<'recent' | 'title' | 'popular'>('recent')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [reader, setReader] = useState<LibraryResource | null>(null)
  const subject = params.get('subject') || 'all'
  const results = useMemo(() => resources.filter((resource) => {
    const searchable = `${resource.title} ${resource.subject} ${resource.authors.join(' ')} ${resource.topics.join(' ')}`.toLowerCase()
    return (!query || searchable.includes(query.toLowerCase())) && (subject === 'all' || resource.subject.toLowerCase().includes(subject.toLowerCase())) && (level === 'all' || resource.levels.includes(level)) && (type === 'all' || resource.resourceType === type)
  }).sort((left, right) => sort === 'title' ? left.title.localeCompare(right.title) : sort === 'popular' ? right.rating - left.rating : right.year - left.year), [resources, query, subject, level, type, sort])
  const updateQuery = (value: string) => { setQuery(value); const next = Object.fromEntries(params); if (value) next.q = value; else delete next.q; setParams(next) }
  return <LibraryLayout><div className="space-y-5 pb-8"><section className="pt-3 sm:pt-6"><p className="font-library-mono text-[10px] text-[var(--library-neon)]">CATALOGUE / ALL RESOURCES</p><h1 className="mt-2 font-library-display text-3xl font-bold text-white">All books & past papers</h1><p className="mt-2 text-sm text-slate-400">A complete, standalone listing of official NSS Digital Library resources.</p></section><GlassPanel className="p-3"><div className="flex min-h-12 items-center gap-2 rounded-[var(--library-radius-control)] border border-white/10 bg-black/20 px-3 focus-within:border-[var(--library-neon)] focus-within:shadow-[var(--library-glow)]"><Search className="h-4 w-4 text-[var(--library-neon)]" /><input value={query} onChange={(event) => updateQuery(event.target.value)} className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500" placeholder="Search title, author, subject or topic…" aria-label="Search all books and papers" />{query && <button onClick={() => updateQuery('')} className="library-icon-button h-8 w-8" aria-label="Clear search"><X className="h-4 w-4" /></button>}</div><div className="mt-3 flex flex-wrap gap-2"><select value={level} onChange={(event) => setLevel(event.target.value as EducationLevel | 'all')} className="library-select rounded-[var(--library-radius-control)] border border-white/10 px-2 py-2" aria-label="Level"><option value="all">All levels</option>{['Senior 1','Senior 2','Senior 3','Senior 4','Senior 5','Senior 6'].map((item) => <option key={item}>{item}</option>)}</select><select value={type} onChange={(event) => setType(event.target.value as ResourceType | 'all')} className="library-select rounded-[var(--library-radius-control)] border border-white/10 px-2 py-2" aria-label="Resource type"><option value="all">All types</option><option value="textbook">Textbooks</option><option value="past_paper">Past papers</option><option value="lab_manual">Lab guides</option><option value="study_guide">Syllabi</option></select><select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} className="library-select rounded-[var(--library-radius-control)] border border-white/10 px-2 py-2" aria-label="Sort results"><option value="recent">Recent</option><option value="title">A–Z</option><option value="popular">Most read</option></select></div></GlassPanel><FilterBar view={view} setView={setView} /><section aria-live="polite"><p className="mb-3 font-library-mono text-[10px] text-slate-500">{results.length} RESOURCES · {subject === 'all' ? 'ALL SUBJECTS' : subject.toUpperCase()}</p>{loading ? <Skeleton /> : results.length ? <div className={view === 'grid' ? 'grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4' : 'grid gap-2'}>{results.map((resource) => <BookCard key={resource.id} resource={resource} onOpen={() => setReader(resource)} />)}</div> : <EmptyState query={query} />}</section></div><BookReaderModal resource={reader as LibraryResource} isOpen={Boolean(reader)} onClose={() => setReader(null)} /></LibraryLayout>
}
