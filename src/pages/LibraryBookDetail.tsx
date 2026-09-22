import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  MapPin,
  Star,
  Share2,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Edit3,
  Download,
  ExternalLink,
} from 'lucide-react';
import LibraryLayout from '@/components/library/LibraryLayout';
import BookReaderModal from '@/components/library/BookReaderModal';
import BookReservationModal from '@/components/library/BookReservationModal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  useLibraryResources,
  useLibraryResource,
  addBookmark,
  addStudentNote,
} from '@/services/libraryService';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export const LibraryBookDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { resources: allResources } = useLibraryResources();
  const { resource, loading: resourceLoading, isFromFirestore } = useLibraryResource(id);

  const [activeTab, setActiveTab] = useState<'toc' | 'outcomes' | 'sample' | 'past_papers'>('toc');
  const [quickNote, setQuickNote] = useState('');

  // Reader and reservation modals
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [isReservationOpen, setIsReservationOpen] = useState(false);

  if (resourceLoading && !resource) {
    return (
      <LibraryLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center space-y-4">
          <div className="h-12 w-12 rounded-full bg-emerald-50 border-2 border-emerald-500/20 animate-pulse flex items-center justify-center text-emerald-600">
            <BookOpen className="h-6 w-6 animate-pulse" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Accessing NSS Digital Vault...</h2>
          <p className="text-xs text-slate-500 max-w-sm">
            Retrieving official curriculum book metadata from database...
          </p>
        </div>
      </LibraryLayout>
    );
  }

  if (!resource) {
    return (
      <LibraryLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center space-y-4">
          <BookOpen className="h-12 w-12 text-slate-400" />
          <h2 className="text-xl font-bold text-slate-900">Resource Not Found</h2>
          <p className="text-xs text-slate-500 max-w-sm">
            The book or syllabus document you requested does not exist or has been relocated in our archive.
          </p>
          <Button onClick={() => navigate('/library/books')} className="bg-[#009d83] hover:bg-[#008972] text-white text-xs font-bold">
            Back to Catalog
          </Button>
        </div>
      </LibraryLayout>
    );
  }

  const relatedResources = allResources.filter(
    (r) => r.subject === resource.subject && r.id !== resource.id
  );

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickNote.trim()) return;
    addStudentNote(
      {
        resourceId: resource.id,
        resourceTitle: resource.title,
        chapter: resource.tableOfContents[0] || 'General Note',
        page: 1,
        content: quickNote,
      },
      user?.uid
    );
    setQuickNote('');
    toast.success('Study note saved to your private dashboard!');
  };

  const handleBookmarkBook = () => {
    addBookmark(
      {
        resourceId: resource.id,
        resourceTitle: resource.title,
        chapter: resource.tableOfContents[0] || 'Introduction',
        page: 1,
        note: 'Saved from book overview page',
      },
      user?.uid
    );
    toast.success(`Added ${resource.title} to your bookmarks!`);
  };

  return (
    <LibraryLayout activeSubject={resource.subject}>
      <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
        
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
          <Link to="/library" className="hover:text-[#009d83]">Digital Library</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/library/books" className="hover:text-[#009d83]">All Resources</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="font-semibold text-slate-900 truncate">{resource.title}</span>
        </div>

        {/* Main Resource Overview Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs">
          
          {/* Left Column: Visual Cover & CTAs (4 Cols) */}
          <div className="lg:col-span-4 space-y-5">
            <div className="relative aspect-[3/4] max-w-xs mx-auto rounded-2xl bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-800 p-6 text-white shadow-xl flex flex-col justify-between overflow-hidden border border-slate-800">
              <div className="flex items-center justify-between z-10">
                <Badge className="bg-[#009d83] text-white font-bold text-[10px] uppercase border-none">
                  {resource.subject}
                </Badge>
                <div className="flex items-center gap-1 text-xs font-bold text-white bg-slate-900/80 px-2 py-0.5 rounded-full border border-slate-700">
                  <Star className="h-3.5 w-3.5 fill-[#009d83] text-[#009d83]" />
                  <span>{resource.rating.toFixed(1)}</span>
                </div>
              </div>

              <div className="z-10 space-y-2">
                <div className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">
                  NESA Approved CBC Curriculum
                </div>
                <h2 className="text-base sm:text-lg font-black leading-tight">{resource.title}</h2>
                <div className="text-xs text-slate-300">
                  {resource.authors.join(', ')}
                </div>
              </div>

              <div className="z-10 flex items-center justify-between text-[11px] text-slate-400 border-t border-white/10 pt-2 font-mono">
                <span>{resource.year} Edition</span>
                <span>{resource.pages} Pages</span>
              </div>

              <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-[#009d83]/20 blur-2xl pointer-events-none" />
            </div>

            {/* Availability & Physical Shelf locator */}
            <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">Physical Availability:</span>
                <Badge variant="outline" className="bg-[#009d83]/10 text-[#009d83] border-[#009d83]/30 font-bold">
                  {resource.availableCopies} of {resource.totalCopies} on shelf
                </Badge>
              </div>

              <div className="flex items-center gap-1.5 text-slate-700 pt-1">
                <MapPin className="h-4 w-4 text-[#009d83] shrink-0" />
                <span className="font-semibold text-slate-900">{resource.physicalLocation}</span>
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="space-y-2 pt-1">
              <Button
                onClick={() => setIsReaderOpen(true)}
                className="w-full bg-[#009d83] hover:bg-[#008972] text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-sm"
              >
                <BookOpen className="h-4 w-4" />
                <span>Read Online (Digital Reader)</span>
              </Button>

              {resource.downloadUrl && (
                <a
                  href={resource.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm transition-colors shadow-sm"
                >
                  <Download className="h-4 w-4 text-[#009d83]" />
                  <span>Download</span>
                  <ExternalLink className="h-3 w-3 opacity-60 ml-0.5" />
                </a>
              )}

              

              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={handleBookmarkBook}
                  className="text-xs text-slate-600 hover:text-[#009d83] font-semibold flex items-center gap-1 py-1 px-2 rounded-lg hover:bg-slate-100"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>Bookmark Book</span>
                </button>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    toast.success('Link copied to clipboard!');
                  }}
                  className="text-xs text-slate-600 hover:text-slate-900 font-semibold flex items-center gap-1 py-1 px-2 rounded-lg hover:bg-slate-100"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </button>
              </div>
            </div>

          </div>

          {/* Right Column: Metadata, Synopsis & Deep Tabs (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Title & Metadata Headers */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-slate-900 text-white font-bold text-xs">
                  {resource.subject}
                </Badge>
                <Badge variant="outline" className="text-xs font-semibold">
                  {resource.resourceType.replace('_', ' ')}
                </Badge>
                {resource.isbn && (
                  <span className="text-xs font-mono text-slate-400">ISBN: {resource.isbn}</span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                {resource.title}
              </h1>

              {resource.subtitle && (
                <p className="text-sm font-medium text-slate-600">{resource.subtitle}</p>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200 text-xs">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Authors</div>
                  <div className="font-semibold text-slate-900 truncate">{resource.authors.join(', ')}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Publisher</div>
                  <div className="font-semibold text-slate-900 truncate">{resource.publisher || 'NSS Press'}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Language</div>
                  <div className="font-semibold text-slate-900">{resource.language}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Edition</div>
                  <div className="font-semibold text-slate-900">{resource.edition || `${resource.year}`}</div>
                </div>
              </div>

              {/* Target Grades & Combinations */}
              <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                <span className="font-bold text-slate-700">Target Curriculum:</span>
                {resource.levels.map((l) => (
                  <span key={l} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-semibold text-[11px]">
                    {l}
                  </span>
                ))}
                {resource.combinations.map((c) => (
                  <span key={c} className="px-2 py-0.5 rounded-md bg-[#009d83]/15 text-[#009d83] border border-[#009d83]/30 font-bold text-[11px]">
                    Combination: {c}
                  </span>
                ))}
              </div>
            </div>

            {/* Synopsis */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Resource Summary</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {resource.summary}
              </p>
            </div>

            {/* Interactive Content Tabs */}
            <div className="space-y-4 pt-4 border-t border-slate-200">
              
              <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1 scrollbar-none">
                {[
                  { id: 'toc', label: 'Table of Contents', count: resource.tableOfContents.length },
                  { id: 'outcomes', label: 'Learning Outcomes', count: resource.keyLearningOutcomes.length },
                  { id: 'sample', label: 'Sample Excerpt', count: null },
                  { id: 'past_papers', label: 'Related Past Papers', count: resource.relatedPastPaperIds?.length || 2 },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id as any)}
                    className={`px-3.5 py-2 text-xs font-bold border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 ${
                      activeTab === t.id
                        ? 'border-[#009d83] text-[#009d83]'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <span>{t.label}</span>
                    {t.count !== null && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600">
                        {t.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Tab 1: Table of Contents */}
              {activeTab === 'toc' && (
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 mb-2">
                    Chapter breakdown and syllabus milestones:
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {resource.tableOfContents.map((chap, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-50 hover:bg-[#009d83]/10 border border-slate-200 transition-colors flex items-center justify-between gap-3 group text-xs"
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <span className="h-6 w-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-[11px] text-slate-700 shrink-0">
                            {idx + 1}
                          </span>
                          <span className="font-semibold text-slate-900 group-hover:text-[#009d83] truncate">
                            {chap}
                          </span>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => setIsReaderOpen(true)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-[#009d83] text-[#009d83] font-bold text-[11px] shrink-0 flex items-center gap-1 shadow-2xs h-7"
                        >
                          <BookOpen className="h-3 w-3 text-[#009d83]" />
                          <span>Read</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 2: Learning Outcomes */}
              {activeTab === 'outcomes' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-500 mb-2">
                    Official Competency-Based Curriculum Outcomes evaluated in NESA examinations:
                  </div>
                  <div className="grid grid-cols-1 gap-2.5">
                    {resource.keyLearningOutcomes.map((outcome, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-800 leading-snug"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#009d83] shrink-0 mt-0.5" />
                        <span>{outcome}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Sample Excerpt */}
              {activeTab === 'sample' && (
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="font-serif text-xs sm:text-sm text-slate-800 leading-relaxed">
                    {resource.sampleContent || (
                      <p>
                        "In advanced physics and mathematics curricula, problem solving is rooted in establishing
                        governing differential relations, evaluating boundary constraints, and propagating experimental
                        uncertainties. Students are encouraged to test both analytical derivations and numerical approximations."
                      </p>
                    )}
                  </div>
                  <Button
                    onClick={() => setIsReaderOpen(true)}
                    className="bg-[#009d83] hover:bg-[#008972] text-white font-bold text-xs"
                  >
                    Open Complete Digital Reader →
                  </Button>
                </div>
              )}

              {/* Tab 4: Related Past Papers */}
              {activeTab === 'past_papers' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-500 mb-2">
                    Official NESA national examination papers and practical lab guides covering these topics:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {allResources
                      .filter((r) => (r.resourceType === 'past_paper' || r.resourceType === 'lab_manual' || r.resourceType === 'study_guide' || r.resourceType === 'reference_book') && r.subject === resource.subject && r.id !== resource.id)
                      .slice(0, 4)
                      .map((paper) => (
                        <div
                          key={paper.id}
                          className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-2 text-xs"
                        >
                          <div>
                            <Badge variant="outline" className="text-[10px] mb-1">
                              {paper.resourceType.replace('_', ' ')}
                            </Badge>
                            <h4 className="font-bold text-slate-900 line-clamp-1">{paper.title}</h4>
                            <p className="text-[11px] text-slate-500 mt-0.5">{paper.subject} • {paper.year}</p>
                          </div>
                          <Link
                            to={`/library/books/${paper.id}`}
                            className="text-[#009d83] hover:underline font-bold text-[11px] flex items-center gap-1"
                          >
                            <span>Open Exam Paper</span>
                            <ChevronRight className="h-3 w-3" />
                          </Link>
                        </div>
                      ))}
                  </div>
                </div>
              )}

            </div>

            {/* Quick Private Note Composer */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Edit3 className="h-3.5 w-3.5 text-[#009d83]" />
                <span>Private Study Note for this Book</span>
              </div>
              <form onSubmit={handleSaveNote} className="flex gap-2">
                <input
                  type="text"
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                  placeholder="Record an equation, key formula, or revision reminder..."
                  className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#009d83] text-slate-900"
                />
                <Button type="submit" size="sm" className="bg-[#009d83] hover:bg-[#008972] text-white text-xs font-bold shrink-0">
                  Save Note
                </Button>
              </form>
            </div>

          </div>

        </div>

        {/* Related Subject Resources Grid */}
        {relatedResources.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              More Recommended {resource.subject} Resources
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedResources.slice(0, 4).map((rel) => (
                <Link
                  key={rel.id}
                  to={`/library/books/${rel.id}`}
                  className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-[#009d83]/50 transition-all shadow-2xs space-y-2 block group"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[#009d83]">{rel.subject}</span>
                    <span className="text-slate-400">{rel.year}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-[#009d83] line-clamp-2">
                    {rel.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2">{rel.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>

      {isReaderOpen && (
        <BookReaderModal
          isOpen={isReaderOpen}
          onClose={() => setIsReaderOpen(false)}
          resource={resource}
        />
      )}

      {isReservationOpen && (
        <BookReservationModal
          isOpen={isReservationOpen}
          onClose={() => setIsReservationOpen(false)}
          resource={resource}
        />
      )}
    </LibraryLayout>
  );
};

export default LibraryBookDetail;
