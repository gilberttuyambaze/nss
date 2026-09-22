import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Edit3,
  Sparkles,
  Maximize2,
  Minimize2,
  BookOpen,
  List,
  CheckCircle2,
  BookMarked,
  Clock,
  Layers,
  GraduationCap,
  MessageSquare,
  FileText,
  Download,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LibraryResource } from '@/types/library';
import {
  updateReadingProgress,
  addBookmark,
  addStudentNote,
  getStudentNotes,
} from '@/services/libraryService';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface BookReaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  resource: LibraryResource;
  initialPage?: number;
  onOpenAiAssistant?: (book: LibraryResource, query?: string) => void;
}

export const BookReaderModal: React.FC<BookReaderModalProps> = ({
  isOpen,
  onClose,
  resource,
  initialPage = 1,
  onOpenAiAssistant,
}) => {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFullscreenHeaderVisible, setIsFullscreenHeaderVisible] = useState(false);
  const headerRef = React.useRef<HTMLDivElement>(null);
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [studentNotes, setStudentNotes] = useState<any[]>([]);

  // Loading animation states (Animated percentage & animated text, NO spinning)
  const [isLoading, setIsLoading] = useState(true);
  const [loadingPercent, setLoadingPercent] = useState(0);
  const [loadingStatusText, setLoadingStatusText] = useState('Initializing NSS Digital Curriculum Reader...');
  const [loadError, setLoadError] = useState('');
  const [readerAttempt, setReaderAttempt] = useState(0);

  const totalPages = resource?.pages || 180;
  const tableOfContents = resource?.tableOfContents && resource.tableOfContents.length > 0
    ? resource.tableOfContents
    : [
        'Unit 1: Fundamentals & Core Curriculum Competencies',
        'Unit 2: Practical Applications & Investigation',
        'Unit 3: Summary, Review Exercises & Evaluation',
      ];

  // Calculate current unit based on current page
  const currentChapterIndex = Math.min(
    Math.floor(((currentPage - 1) / totalPages) * tableOfContents.length),
    tableOfContents.length - 1
  );
  const currentChapterName = tableOfContents[currentChapterIndex] || 'Unit Overview';

  // Masked internal document vault endpoint (never exposes external origins to client)
  const encodedStream = resource?.downloadUrl
    ? encodeURIComponent(btoa(resource.downloadUrl))
    : '';

  const maskedDocumentUrl = resource?.id || resource?.downloadUrl
    ? `/api/nss-document-vault?docId=${encodeURIComponent(resource?.id || '')}${encodedStream ? `&stream=${encodedStream}` : ''}`
    : '';

  const maskedDownloadUrl = resource?.id || resource?.downloadUrl
    ? `/api/nss-document-vault?docId=${encodeURIComponent(resource?.id || '')}${encodedStream ? `&stream=${encodedStream}` : ''}&download=1`
    : '';

  // Load student notes for this resource
  useEffect(() => {
    if (isOpen && resource) {
      const allNotes = getStudentNotes();
      const bookNotes = allNotes.filter((n) => n.resourceId === resource.id);
      setStudentNotes(bookNotes);
    }
  }, [isOpen, resource, isAddingNote]);

  // The loading UI must follow the real PDF frame lifecycle. The old timer
  // completed at 100% and removed the reader before the remote PDF was ready.
  useEffect(() => {
    if (!isOpen) {
      setIsLoading(true);
      setLoadingPercent(0);
      return;
    }

    setIsLoading(true);
    setLoadingPercent(0);
    setLoadError('');
    setLoadingStatusText('Initializing NSS Digital Curriculum Reader...');

    const loadingStages = [
      { threshold: 20, text: `Connecting to NSS curriculum vault for ${resource?.title || 'Resource'}...` },
      { threshold: 50, text: 'Streaming document pages & syllabus units...' },
      { threshold: 80, text: 'Preparing high-definition reading canvas & study tools...' },
      { threshold: 90, text: 'Waiting for the document reader to confirm readiness...' },
    ];

    let current = 0;
    const interval = setInterval(() => {
      const step = current < 30 ? Math.floor(Math.random() * 8) + 8 : current < 70 ? Math.floor(Math.random() * 6) + 6 : Math.floor(Math.random() * 3) + 2;
      current = Math.min(92, current + step);
      setLoadingPercent(current);

      const matchedStage = [...loadingStages].reverse().find((s) => current >= s.threshold);
      if (matchedStage) {
        setLoadingStatusText(matchedStage.text);
      }

      if (current >= 92) {
        clearInterval(interval);
      }
    }, 40);

    const timeout = window.setTimeout(() => {
      setLoadError('The document is taking longer than expected. Check your connection, then retry.');
      setLoadingStatusText('Reader connection timed out. The document was not opened yet.');
    }, 45000);

    return () => {
      clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [isOpen, resource?.id, readerAttempt]);

  const handleDocumentLoad = () => {
    setLoadingPercent(100);
    setLoadingStatusText('Document ready. Opening reader...');
    window.setTimeout(() => setIsLoading(false), 180);
  };

  const retryDocumentLoad = () => {
    setLoadError('');
    setIsLoading(true);
    setLoadingPercent(0);
    setReaderAttempt((attempt) => attempt + 1);
  };

  useEffect(() => {
    if (isOpen) {
      setCurrentPage(initialPage || 1);
    }
  }, [isOpen, initialPage]);

  // Update real-time reading progress automatically in Firestore on page change
  useEffect(() => {
    if (isOpen && resource && !isLoading) {
      const progressPercent = Math.min(100, Math.round((currentPage / totalPages) * 100));
      updateReadingProgress(
        {
          resourceId: resource.id,
          title: resource.title,
          subject: resource.subject,
          coverUrl: resource.coverUrl,
          progressPercent,
          currentPage,
          totalPages,
          lastReadDate: 'Just now',
          status: progressPercent >= 100 ? 'completed' : 'reading',
        },
        user?.uid
      );
    }
  }, [currentPage, isOpen, resource, user?.uid, isLoading, totalPages]);

  // Keyboard shortcut listener ('Escape' to exit fullscreen or close modal)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen) {
          setIsFullscreen(false);
          setIsFullscreenHeaderVisible(false);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isFullscreen, onClose]);

  // Track mouse position to reveal header at top edge in fullscreen mode
  useEffect(() => {
    if (!isOpen || !isFullscreen) {
      setIsFullscreenHeaderVisible(false);
      return;
    }

    let hideTimer: NodeJS.Timeout;

    const handleMouseMove = (e: MouseEvent) => {
      if (e.clientY <= 45) {
        setIsFullscreenHeaderVisible(true);
        clearTimeout(hideTimer);
      } else if (e.clientY > 90 && !isAddingNote && !isTocOpen) {
        if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
          clearTimeout(hideTimer);
          hideTimer = setTimeout(() => {
            setIsFullscreenHeaderVisible(false);
          }, 350);
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(hideTimer);
    };
  }, [isOpen, isFullscreen, isAddingNote, isTocOpen]);

  if (!isOpen) return null;

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleJumpToChapter = (idx: number) => {
    const targetPage = Math.max(1, Math.floor(((idx + 0.5) / tableOfContents.length) * totalPages));
    setCurrentPage(targetPage);
    setIsTocOpen(false);
  };

  const handleBookmark = () => {
    addBookmark(
      {
        resourceId: resource.id,
        resourceTitle: resource.title,
        chapter: currentChapterName,
        page: currentPage,
        note: `Bookmarked during study session on ${new Date().toLocaleDateString('en-GB')}`,
      },
      user?.uid
    );
    toast.success(`Bookmarked page ${currentPage} (${currentChapterName})`);
  };

  const handleSaveNote = () => {
    if (!noteText.trim()) return;
    addStudentNote(
      {
        resourceId: resource.id,
        resourceTitle: resource.title,
        chapter: currentChapterName,
        page: currentPage,
        content: noteText,
      },
      user?.uid
    );
    setNoteText('');
    setIsAddingNote(false);
    toast.success('Study note saved to your private notebook!');
  };

  const handleAskAiAboutPage = (customQuery?: string) => {
    if (onOpenAiAssistant) {
      const query =
        customQuery ||
        `Can you explain the main concepts from ${currentChapterName} (Page ${currentPage}) of ${resource.title}?`;
      onOpenAiAssistant(resource, query);
    }
  };

  return (
    <div className={`library-reader-backdrop fixed inset-x-0 bottom-0 top-16 sm:top-[72px] z-30 ${isFullscreen ? 'p-0 m-0' : 'p-2 sm:p-4 flex items-center justify-center'} animate-in fade-in duration-200`}>
      <div
        className={`library-reader-frame relative w-full ${
          isFullscreen ? 'h-full max-w-none max-h-none rounded-none border-0' : 'h-full max-h-[920px] rounded-3xl border border-slate-800'
        } bg-slate-950 flex flex-col overflow-hidden text-white`}
      >
        {/* Fullscreen Top Hover Sensor (Invisible sensor at top edge) */}
        {isFullscreen && (
          <div
            className="absolute top-0 left-0 right-0 h-10 z-40"
            onMouseEnter={() => setIsFullscreenHeaderVisible(true)}
          />
        )}

        {/* Top Navigation Bar */}
        <div
          ref={headerRef}
          onMouseEnter={() => isFullscreen && setIsFullscreenHeaderVisible(true)}
          onMouseLeave={() => isFullscreen && setIsFullscreenHeaderVisible(false)}
          className={`
            ${isFullscreen ? 'absolute top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out shadow-2xl' : 'relative z-20'}
            ${isFullscreen && !isFullscreenHeaderVisible && !isAddingNote && !isTocOpen ? '-translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100 pointer-events-auto'}
            flex items-center justify-between px-3 sm:px-6 py-3 bg-slate-900/95 border-b border-slate-800 shrink-0 backdrop-blur-md
          `}
        >
          {/* Book Title & Chapter Info */}
          <div className="flex items-center gap-3 truncate pr-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#009d83]/20 text-[#009d83] border border-[#009d83]/30 shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="truncate">
              <div className="text-xs sm:text-sm font-black text-white truncate flex items-center gap-2">
                <span>{resource.title}</span>
                <Badge className="bg-[#009d83]/15 text-[#009d83] border border-[#009d83]/30 text-[9px] font-bold hidden md:inline-flex">
                  CBC Syllabus
                </Badge>
              </div>
              <div className="text-[10px] sm:text-xs text-slate-400 truncate flex items-center gap-1.5">
                <span className="text-teal-400 font-semibold">{resource.subject}</span>
                <span>•</span>
                <span className="truncate">{currentChapterName}</span>
              </div>
            </div>
          </div>

          {/* Reader Tools */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Table of Contents Drawer Toggle */}
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsTocOpen(!isTocOpen)}
              className="h-8 px-2.5 rounded-xl border-slate-700 bg-slate-800/80 text-slate-200 hover:text-white hover:bg-slate-700 text-xs font-semibold flex items-center gap-1"
              title="Table of Contents"
            >
              <List className="h-3.5 w-3.5 text-[#009d83]" />
              <span className="hidden sm:inline">Units ({tableOfContents.length})</span>
            </Button>

            {/* Masked Download PDF Button */}
            {maskedDownloadUrl && (
              <a
                href={maskedDownloadUrl}
                download
                title="Save Offline Document"
                className="h-8 px-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-[#009d83] text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Download className="h-3.5 w-3.5 text-[#009d83]" />
                <span className="hidden md:inline">Download</span>
              </a>
            )}

            {/* Ask AI Study Tutor */}
            <Button
              size="sm"
              onClick={() => handleAskAiAboutPage()}
              className="h-8 px-3 rounded-xl bg-gradient-to-r from-[#009d83] to-teal-600 hover:from-[#008972] hover:to-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#009d83]/20"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300 animate-pulse" />
              <span className="hidden sm:inline">Ask AI Tutor</span>
            </Button>

            {/* Bookmark */}
            <button
              onClick={handleBookmark}
              title="Bookmark this page"
              className="p-1.5 rounded-xl text-slate-300 hover:text-amber-400 hover:bg-slate-800 transition-colors"
            >
              <Bookmark className="h-4 w-4" />
            </button>

            {/* Add Note */}
            <button
              onClick={() => setIsAddingNote(!isAddingNote)}
              title="Add private study note"
              className="p-1.5 rounded-xl text-slate-300 hover:text-teal-400 hover:bg-slate-800 transition-colors"
            >
              <Edit3 className="h-4 w-4" />
            </button>

            {/* Fullscreen toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors hidden sm:block"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors ml-1"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Note Composer Bar (if active) */}
        {isAddingNote && (
          <div className="p-4 bg-slate-900 border-b border-slate-800 animate-in slide-in-from-top-2 duration-150 z-20">
            <div className="max-w-3xl mx-auto space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                <span>Write Private Study Note for Page {currentPage} ({currentChapterName})</span>
                <button onClick={() => setIsAddingNote(false)} className="text-slate-400 hover:text-white">
                  Cancel
                </button>
              </div>
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Type your notes or revision questions for this chapter..."
                className="w-full h-20 p-2.5 text-xs sm:text-sm bg-slate-950 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#009d83] text-white"
              />
              <div className="flex justify-end gap-2">
                <Button size="sm" onClick={handleSaveNote} className="bg-[#009d83] hover:bg-[#008972] text-white text-xs font-bold rounded-xl">
                  Save Note to Notebook
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Keep the iframe mounted while its loading UI is visible. */}
        <div className="flex-1 flex overflow-hidden relative w-full h-full bg-slate-900">
          <div className="flex-1 w-full h-full relative bg-slate-950 flex flex-col overflow-hidden">
            {maskedDocumentUrl ? (
              <iframe
                key={`${resource.id}-${readerAttempt}`}
                src={`${maskedDocumentUrl}#page=${currentPage}&toolbar=1&navpanes=1`}
                title={resource.title}
                className={`w-full h-full border-0 bg-white transition-opacity duration-200 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
                allow="fullscreen"
                onLoad={handleDocumentLoad}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 space-y-3">
                <BookOpen className="h-12 w-12 text-slate-600" />
                <div className="font-bold text-base text-slate-200">Curriculum Document Archived</div>
                <p className="text-xs max-w-sm">{resource.summary || 'Official syllabus resource is registered in the NSS academic catalog.'}</p>
              </div>
            )}
          </div>

        {isLoading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 select-none animate-in fade-in duration-200">
            <div className="max-w-md w-full text-center space-y-7">
              {/* Emblem with pulsing halo */}
              <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
                <div className="absolute inset-0 rounded-3xl bg-[#009d83]/20 blur-xl animate-pulse" />
                <div className="relative h-20 w-20 rounded-3xl bg-slate-900 border border-[#009d83]/40 flex items-center justify-center text-[#009d83] shadow-xl">
                  <BookOpen className="h-9 w-9" />
                </div>
              </div>

              {/* Resource Title & Level */}
              <div className="space-y-1.5">
                <h3 className="text-lg sm:text-xl font-black text-white tracking-tight line-clamp-1">
                  {resource.title}
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  {resource.subject} • Competency-Based Curriculum (CBC)
                </p>
              </div>

              {/* Large Animated Percentage Counter (NO SPINNER) */}
              <div className="space-y-3">
                <div className="flex items-baseline justify-center gap-1.5 font-mono">
                  <span className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-[#009d83] to-emerald-400 tracking-tight">
                    {loadingPercent}
                  </span>
                  <span className="text-2xl font-bold text-teal-400">%</span>
                </div>

                {/* Smooth Animated Progress Bar */}
                <div className="w-full bg-slate-800/80 rounded-full h-3 p-0.5 border border-slate-700/60 overflow-hidden shadow-inner">
                  <div
                    className="h-full bg-gradient-to-r from-[#009d83] via-teal-400 to-emerald-400 rounded-full transition-all duration-150 ease-out shadow-lg shadow-teal-500/50"
                    style={{ width: `${loadingPercent}%` }}
                  />
                </div>
              </div>

              {/* Animated Cycling Status Text */}
              <div className="h-8 flex items-center justify-center">
                <p className="text-xs font-medium text-slate-300 animate-in fade-in slide-in-from-bottom-1 duration-200">
                  {loadingStatusText}
                </p>
              </div>

              {loadError && (
                <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-left">
                  <p className="text-xs leading-relaxed text-amber-100">{loadError}</p>
                  <Button size="sm" onClick={retryDocumentLoad} className="mt-3 bg-[#009d83] hover:bg-[#008972] text-xs font-bold">Retry document</Button>
                </div>
              )}

              {/* Pulsing indicator dots */}
              <div className="flex items-center justify-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#009d83] animate-ping" />
                <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </div>
            </div>
          </div>
        )}

        {!isLoading && (
          <>
            {/* Table of Contents Sidebar Drawer */}
            {isTocOpen && (
              <div className="w-72 sm:w-80 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 animate-in slide-in-from-left duration-200 z-10">
                <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <List className="h-4 w-4 text-[#009d83]" />
                    <span>Curriculum Units</span>
                  </div>
                  <button onClick={() => setIsTocOpen(false)} className="text-slate-400 hover:text-white text-xs">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1 text-xs">
                  {tableOfContents.map((toc, idx) => {
                    const isSelected = idx === currentChapterIndex;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleJumpToChapter(idx)}
                        className={`w-full text-left p-2.5 rounded-xl transition-all flex items-start gap-2.5 ${
                          isSelected
                            ? 'bg-[#009d83]/20 text-white font-bold border border-[#009d83]/40'
                            : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                        }`}
                      >
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${isSelected ? 'bg-[#009d83] text-white' : 'bg-slate-800 text-slate-400'}`}>
                          Unit {idx + 1}
                        </span>
                        <span className="line-clamp-2">{toc}</span>
                      </button>
                    );
                  })}
                </div>

                {/* User Saved Notes in Drawer */}
                {studentNotes.length > 0 && (
                  <div className="p-3 border-t border-slate-800 bg-slate-950/60 space-y-2">
                    <div className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                      <Edit3 className="h-3 w-3" />
                      <span>Your Saved Notes ({studentNotes.length})</span>
                    </div>
                    <div className="max-h-32 overflow-y-auto space-y-1.5 text-[10px] text-slate-300">
                      {studentNotes.map((n) => (
                        <div key={n.id} className="p-1.5 rounded bg-slate-900 border border-slate-800">
                          <div className="font-semibold text-slate-200">{n.chapter} (p.{n.page})</div>
                          <div className="text-slate-400 line-clamp-2">{n.content}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

          </>
        )}
        </div>
      </div>
    </div>
  );
};

export default BookReaderModal;
