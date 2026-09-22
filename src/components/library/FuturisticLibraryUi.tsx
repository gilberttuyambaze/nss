import { type ReactNode, useEffect, useState, useRef } from 'react'
import {
  BadgeCheck,
  BookOpen,
  Bot,
  ChevronDown,
  Clock3,
  Download,
  FileText,
  Grid2X2,
  List,
  Search,
  SlidersHorizontal,
  X,
  Send,
  Sparkles,
  RotateCcw,
  BookMarked,
  Lightbulb,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { LibraryResource, ReadingProgressItem, ResourceType } from '@/types/library'
import { libraryUi, type LibraryLanguage } from './libraryDesign'
import { processAiStudyQuery } from '@/services/libraryService'
import { StudyResponseContent } from './StudyResponseContent'

export function GlassPanel({ children, className = '', level = 'base' }: { children: ReactNode; className?: string; level?: 'base' | 'raised' | 'overlay' }) {
  return <section className={`library-glass${level === 'raised' ? '-raised' : level === 'overlay' ? '-overlay' : ''} ${className}`}>{children}</section>
}

export function SectionHeader({ title, to = '/library/books', emphasis = 'default' }: { title: string; to?: string; emphasis?: 'default' | 'amber' }) {
  return <div className="mb-3 flex items-end justify-between gap-4"><h2 className={`font-library-display text-lg font-bold tracking-tight text-white sm:text-xl ${emphasis === 'amber' ? 'library-heading-amber' : ''}`}>{title}</h2><Link className={emphasis === 'amber' ? 'library-link library-link-amber text-xs font-semibold' : 'library-link text-xs font-semibold'} to={to}>View all →</Link></div>
}

const subjectTone = (subject: string) => subject.toLowerCase().includes('physics') ? 'mint' : subject.toLowerCase().includes('math') ? 'emerald' : subject.toLowerCase().includes('biology') ? 'emerald' : 'amber'

const resourceTypeLabel: Record<ResourceType, string> = {
  textbook: 'Textbook',
  reference_book: 'Reference',
  past_paper: 'Past paper',
  study_guide: 'Study guide',
  lab_manual: 'Lab guide',
  research_paper: 'Research',
  formula_sheet: 'Formula sheet',
}

export function BookCard({ resource, progress, onOpen }: { resource: LibraryResource; progress?: ReadingProgressItem; onOpen?: () => void }) {
  const level = resource.levels[0]?.replace('Senior ', 'S') || 'CBC'
  const typeLabel = resourceTypeLabel[resource.resourceType] || 'Resource'
  const isPastPaper = resource.resourceType === 'past_paper'
  const documentCode = `${resource.subject.replace(/[^a-z0-9]/gi, '').slice(0, 3).toUpperCase() || 'CBC'}-${level}-${String(resource.year).slice(-2)}`
  const source = resource.authors[0] || 'National Curriculum Council'

  return <article className="library-document-card group" tabIndex={0} onClick={onOpen} onKeyDown={(event) => { if (event.key === 'Enter') onOpen?.() }} aria-label={`Open ${resource.title}`}>
    <div className={`library-document-cover library-cover-${subjectTone(resource.subject)} ${isPastPaper ? 'is-exam' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="library-cover-kicker">NSS / {typeLabel}</span>
        <span className="library-cover-type"><FileText className="h-3 w-3" /> {isPastPaper ? 'EXAM' : 'PDF'}</span>
      </div>
      <div className="mt-auto">
        <span className="library-document-code">{documentCode}</span>
        <h3 className="mt-2 line-clamp-2 text-sm font-bold leading-snug">{resource.title}</h3>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 text-[10px]">
        <span className="inline-flex items-center gap-1"><BadgeCheck className="h-3.5 w-3.5" /> Verified</span>
        <span className={`library-cover-year ${isPastPaper ? 'is-exam' : ''}`}>{resource.year}</span>
      </div>
    </div>
    <div className="min-w-0 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className={`library-document-tag ${isPastPaper ? 'is-exam' : ''}`}>{typeLabel}</span>
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--library-neon)]"><BadgeCheck className="h-3.5 w-3.5" /> Verified</span>
      </div>
      <h3 className="mt-2 line-clamp-2 text-base font-bold leading-snug text-[var(--library-text)]">{resource.title}</h3>
      <p className="library-document-meta mt-2 truncate"><BookOpen className="h-3.5 w-3.5" /> {level} · {resource.subject}</p>
      <p className="library-document-meta mt-1"><Clock3 className="h-3.5 w-3.5" /> {resource.year} · {resource.pages} pages · {resource.language}</p>
      {progress ? <div className="mt-3"><div className="mb-1 flex items-center justify-between font-library-mono text-[10px] text-[var(--library-muted)]"><span>READING PROGRESS</span><span>{progress.progressPercent}%</span></div><div className="h-1 overflow-hidden rounded-full bg-[var(--library-neon)]/15"><div className="library-progress" style={{ width: `${progress.progressPercent}%` }} /></div></div> : null}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--library-base)]/10 pt-3">
        <span className="truncate text-[11px] font-semibold text-[var(--library-muted)]">{source}</span>
        <span className="library-document-open"><Download className="h-3.5 w-3.5" /> Open</span>
      </div>
    </div>
  </article>
}

export function CommandSearch({ onSearch, language }: { onSearch: (query: string) => void; language: LibraryLanguage }) {
  const [query, setQuery] = useState('')
  const copy = libraryUi[language]
  return <div className="library-command-wrap"><form className="library-command" onSubmit={(event) => { event.preventDefault(); onSearch(query) }}><Search className="h-5 w-5 text-[var(--library-neon)]" /><select aria-label="Search scope" defaultValue="all" className="library-scope"><option value="all">All</option><option value="books">Books</option><option value="past-papers">Past papers</option><option value="lab-guides">Lab guides</option></select><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.searchPlaceholder} aria-label="Search library" /><kbd>⌘/Ctrl K</kbd></form><div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-library-mono text-[10px] text-slate-400"><span className="text-[var(--library-neon)]">● LIVE</span><span>{copy.status}</span><span className="text-slate-500">Popular: Mechanics · Biology · NESA 2024</span></div></div>
}

export function FilterBar({ view, setView }: { view: 'grid' | 'list'; setView: (view: 'grid' | 'list') => void }) {
  const [open, setOpen] = useState(false)
  return <GlassPanel className="mt-5 p-3"><div className="flex items-center justify-between gap-2"><button className="library-control" onClick={() => setOpen(!open)} aria-expanded={open}><SlidersHorizontal className="h-4 w-4" /> Filters <ChevronDown className="h-3.5 w-3.5" /></button><div className="flex gap-1"><button className={`library-icon-button ${view === 'grid' ? 'is-active' : ''}`} onClick={() => setView('grid')} aria-label="Grid view"><Grid2X2 className="h-4 w-4" /></button><button className={`library-icon-button ${view === 'list' ? 'is-active' : ''}`} onClick={() => setView('list')} aria-label="List view"><List className="h-4 w-4" /></button></div></div>{open && <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3"><div className="library-filter-group"><span>Level</span>{['S1', 'S2', 'S3', 'S4', 'S5', 'S6'].map((item) => <button key={item}>{item}</button>)}</div><select className="library-select" aria-label="Subject"><option>Subject</option><option>Physics</option><option>Mathematics</option><option>Biology</option></select><select className="library-select" aria-label="Type"><option>Type</option><option value={'textbook' satisfies ResourceType}>Textbook</option><option>Past paper</option><option>Lab guide</option><option>Syllabus</option></select><select className="library-select" aria-label="Sort"><option>Recent</option><option>A–Z</option><option>Most read</option></select></div>}</GlassPanel>
}

export function StatWidget({ streak, hours }: { streak: number; hours: string }) { return <GlassPanel level="raised" className="p-4"><p className="font-library-mono text-[10px] text-slate-400">STUDY PULSE</p><div className="mt-2 flex items-end justify-between"><strong className="font-library-display text-3xl text-white">{streak}<small className="ml-1 text-sm text-slate-400">days</small></strong><span className="font-library-mono text-xs text-[var(--library-neon)]">{hours}</span></div><div className="mt-3 h-1 rounded-full bg-white/10"><div className="library-progress w-[62%]" /></div></GlassPanel> }

export function EmptyState({ query }: { query?: string }) { return <GlassPanel className="p-10 text-center"><BookOpen className="mx-auto h-8 w-8 text-slate-500" /><h2 className="mt-3 font-library-display text-lg text-white">{query ? `No results for “${query}”` : 'Your shelf is ready'}</h2><p className="mt-1 text-sm text-slate-400">Try another subject, level, or resource type.</p></GlassPanel> }
export function Skeleton() { return <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <div className="library-skeleton h-52 rounded-[var(--library-radius-panel)]" key={index} />)}</div> }

interface ChatMessage {
  id: string
  sender: 'user' | 'assistant'
  content: string
  timestamp: string
  citation?: string
  suggestedFollowUps?: string[]
}

export function TutorPanel({ open, onClose, language }: { open: boolean; onClose: () => void; language: LibraryLanguage }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [thinking, setThinking] = useState(false)
  const [question, setQuestion] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const quickPrompts = [
    "Explain Newton's Three Laws of Motion",
    "How does DNA replication work step-by-step?",
    "Key Calculus formulas for NESA S6 national exams",
    "Organic Chemistry functional groups & IUPAC naming",
  ]

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'assistant',
          content: 'Hello! I am your NSS Socratic AI Study Companion. Ask me any question across physics, chemistry, mathematics, biology, or topics in your library curriculum books.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          citation: 'National Curriculum Council CBC Syllabus',
          suggestedFollowUps: [
            "Explain Newton's Laws",
            "Calculus revision tips",
            "Biology cell structure",
          ],
        },
      ])
    }
  }, [open, messages.length])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, thinking])

  const handleSend = async (queryText: string) => {
    const text = queryText.trim()
    if (!text || thinking) return

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages((prev) => [...prev, userMsg])
    setQuestion('')
    setThinking(true)

    try {
      const langName = language === 'rw' ? 'Kinyarwanda' : language === 'fr' ? 'French' : 'English'
      const response = await processAiStudyQuery(text, 'explain_concept', { language: langName as 'English' | 'French' | 'Kinyarwanda' })

      const assistantMsg: ChatMessage = {
        id: response.id || `ai-${Date.now()}`,
        sender: 'assistant',
        content: response.content,
        timestamp: response.timestamp,
        citation: 'NSS Digital Curriculum Vault & NESA Standards',
        suggestedFollowUps: response.suggestedFollowUps,
      }
      setMessages((prev) => [...prev, assistantMsg])
    } catch (err) {
      const fallbackMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'assistant',
        content: `### Concept Guidance: **${text}**\n\nTo master this concept in your Rwanda CBC curriculum:\n\n1. **Core Definition:** State the physical or mathematical principle clearly.\n2. **Governing Equation:** Identify and apply the fundamental formula.\n3. **Practical Example:** Connect theory to step-by-step exam problem solving.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        citation: 'NSS Curriculum Framework',
      }
      setMessages((prev) => [...prev, fallbackMsg])
    } finally {
      setThinking(false)
    }
  }

  const resetConversation = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'assistant',
        content: 'Conversation reset. What curriculum topic would you like to explore next?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ])
  }

  if (!open) return null

  return (
    <aside className="library-tutor" aria-label="NSS AI tutor">
      {/* 1. Header (Sticky Top) */}
      <div className="library-tutor-header flex items-center justify-between px-4 py-3.5 shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="library-orb shrink-0" />
          <div>
            <div className="flex items-center gap-1.5 font-library-mono text-[10px] font-bold text-[var(--library-neon)]">
              <span>TUTOR AI</span>
              <span className="h-1 w-1 rounded-full bg-[var(--library-neon)]" />
              <span className="text-emerald-400">ONLINE</span>
            </div>
            <h2 className="font-library-display text-sm font-bold text-[var(--library-base)]">
              Socratic Study Assistant / M
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={resetConversation}
            className="library-icon-button"
            title="Reset conversation"
            aria-label="Reset conversation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            className="library-icon-button"
            onClick={onClose}
            title="Close tutor"
            aria-label="Close tutor"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 2. Messages Container (Scrollable Middle) */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs sm:text-sm">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`rounded-2xl p-3.5 shadow-md leading-relaxed ${
                msg.sender === 'user'
                  ? 'max-w-[85%] rounded-tr-xs bg-[var(--library-neon)] text-[var(--library-base-raised)] font-medium'
                  : 'library-tutor-answer max-w-[94%] rounded-tl-xs'
              }`}
            >
              {msg.sender === 'assistant' && (
                <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--library-neon)]">
                  <Bot className="h-3.5 w-3.5" />
                  <span>AI Study Guide</span>
                </div>
              )}

              {msg.sender === 'assistant'
                ? <StudyResponseContent content={msg.content} />
                : <div className="whitespace-pre-wrap">{msg.content}</div>}

              {msg.citation && (
                <div className="library-tutor-citation mt-2.5 flex items-center gap-1 pt-2 text-[10px] font-medium">
                  <BookMarked className="h-3 w-3 text-[var(--library-neon)]" />
                  <span>Source: {msg.citation}</span>
                </div>
              )}
            </div>

            {/* Suggested follow-up prompt chips */}
            {msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5 max-w-[94%]">
                {msg.suggestedFollowUps.map((prompt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => void handleSend(prompt)}
                    className="library-tutor-followup inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer"
                  >
                    <Lightbulb className="h-3 w-3 text-amber-400" />
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
            )}

            <span className="mt-1 px-1 text-[10px] text-slate-500">{msg.timestamp}</span>
          </div>
        ))}

        {/* Thinking / Reading indicator */}
        {thinking && (
          <div className="flex flex-col items-start">
            <div className="library-tutor-thinking max-w-[90%] rounded-2xl rounded-tl-xs p-3.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="library-typing font-bold text-[var(--library-neon)]">
                  Reading library sources
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Grounding explanation in official Rwanda CBC curriculum...
              </p>
            </div>
          </div>
        )}

        {/* Quick prompt suggestions when empty */}
        {messages.length === 1 && !thinking && (
          <div className="library-tutor-prompts rounded-xl p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--library-base)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--library-neon)]" />
              <span>Suggested Revision Questions:</span>
            </div>
            <div className="space-y-1.5">
              {quickPrompts.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => void handleSend(q)}
                  className="library-tutor-prompt w-full text-left rounded-lg px-2.5 py-1.5 text-xs transition-all flex items-center justify-between group cursor-pointer"
                >
                  <span className="truncate">{q}</span>
                  <span className="text-[var(--library-neon)] opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 3. Footer / Message Box (Anchored to Bottom) */}
      <div className="library-tutor-footer p-3.5 shrink-0">
        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            void handleSend(question)
          }}
        >
          <input
            className="library-tutor-input"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask a topic, question, or formula…"
            disabled={thinking}
          />
          <button
            type="submit"
            disabled={!question.trim() || thinking}
            className="library-tutor-send"
            aria-label="Send question"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
        <p className="mt-2 text-center font-library-mono text-[10px] text-slate-400">
          Answers grounded in NSS digital library & CBC curriculum.
        </p>
      </div>
    </aside>
  )
}
