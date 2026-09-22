import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Layers,
  BookOpen,
  HelpCircle,
  FlaskConical,
  Atom,
  Calculator,
  Cpu,
  Dna,
  History,
  Globe,
  TrendingUp,
  Award,
  Flame,
  ChevronRight,
  ArrowRight,
  Download,
  Star,
  MapPin,
} from 'lucide-react';
import LibraryLayout from '@/components/library/LibraryLayout';
import BookReaderModal from '@/components/library/BookReaderModal';
import BookReservationModal from '@/components/library/BookReservationModal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  EducationLevel,
  LibraryResource,
} from '@/types/library';
import {
  getCurriculumSubjects,
  useLibraryResources,
} from '@/services/libraryService';

export const LibraryCurriculum: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') || 'mathematics';

  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubject);
  const [selectedLevel, setSelectedLevel] = useState<EducationLevel | 'all'>('all');

  const [readerResource, setReaderResource] = useState<LibraryResource | null>(null);
  const [reservationResource, setReservationResource] = useState<LibraryResource | null>(null);

  const { resources: allResources, isFromFirestore } = useLibraryResources();
  const subjects = useMemo(() => getCurriculumSubjects(allResources), [allResources]);

  // Sync with searchParams
  useEffect(() => {
    const sub = searchParams.get('subject');
    if (sub) {
      setSelectedSubjectId(sub);
    }
  }, [searchParams]);

  const currentSubject = useMemo(() => {
    if (!subjects || subjects.length === 0) return undefined;
    return (
      subjects.find(
        (s) =>
          s.id === selectedSubjectId ||
          s.name.toLowerCase() === selectedSubjectId.toLowerCase() ||
          selectedSubjectId.toLowerCase().includes(s.name.toLowerCase())
      ) || subjects[0]
    );
  }, [subjects, selectedSubjectId]);

  // Find all corresponding books for the active subject
  const subjectBooks = useMemo(() => {
    if (!currentSubject) return [];
    const targetName = currentSubject.name.toLowerCase();
    return allResources.filter((r) => {
      const rSub = r.subject.toLowerCase();
      const matchSub =
        rSub === targetName ||
        rSub.includes(targetName) ||
        targetName.includes(rSub) ||
        (targetName.includes('math') && rSub.includes('math')) ||
        (targetName.includes('history') && rSub.includes('history')) ||
        (targetName.includes('ict') && (rSub.includes('ict') || rSub.includes('computer'))) ||
        (targetName.includes('entrepreneurship') && (rSub.includes('entrepreneurship') || rSub.includes('business')));
      const matchLevel =
        selectedLevel === 'all' ||
        r.levels.includes(selectedLevel as EducationLevel) ||
        r.levels.includes('General');
      return matchSub && matchLevel;
    });
  }, [allResources, currentSubject, selectedLevel]);

  const filteredTopics = useMemo(() => {
    return (currentSubject?.topics || []).filter((t) => {
      return selectedLevel === 'all' || t.level === selectedLevel;
    });
  }, [currentSubject, selectedLevel]);

  const getSubjectIcon = (iconName: string, className: string = 'h-5 w-5') => {
    switch (iconName) {
      case 'Atom':
        return <Atom className={`${className} text-[#009d83]`} />;
      case 'Calculator':
        return <Calculator className={`${className} text-[#009d83]`} />;
      case 'FlaskConical':
        return <FlaskConical className={`${className} text-[#009d83]`} />;
      case 'Cpu':
        return <Cpu className={`${className} text-[#009d83]`} />;
      case 'Dna':
        return <Dna className={`${className} text-[#009d83]`} />;
      case 'History':
        return <History className={`${className} text-[#009d83]`} />;
      case 'Globe':
        return <Globe className={`${className} text-[#009d83]`} />;
      case 'TrendingUp':
        return <TrendingUp className={`${className} text-[#009d83]`} />;
      case 'Award':
        return <Award className={`${className} text-[#009d83]`} />;
      case 'Flame':
        return <Flame className={`${className} text-[#009d83]`} />;
      default:
        return <BookOpen className={`${className} text-[#009d83]`} />;
    }
  };

  return (
    <LibraryLayout activeSubject={currentSubject.id}>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        
        {/* Subject Explorer Top Banner */}
        <div className="library-curriculum-hero p-6 sm:p-8 rounded-3xl space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#009d83] flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-[#009d83]" />
                <span>Rwanda Competency Based Curriculum (CBC) · S1–S6 Catalogue</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {currentSubject.name} Curriculum & Textbooks
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl">
                Explore all official REB curriculum textbooks, teacher guides, practical manuals, and syllabus modules for {currentSubject.name}.
              </p>
            </div>

            <Link
              to={`/library/books?subject=${encodeURIComponent(currentSubject.name)}`}
              className="px-4 py-2.5 rounded-xl bg-[#009d83] hover:bg-[#008972] text-white font-bold text-xs shrink-0 self-start md:self-center shadow-xs flex items-center gap-2 transition-all"
            >
              <BookOpen className="h-4 w-4" />
              <span>View All {currentSubject.name} Books</span>
            </Link>
          </div>

          {/* Quick Subject Switcher Ribbon */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-t border-slate-100 pt-4">
            {subjects.map((sub) => {
              const isSelected = sub.id === currentSubject.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => {
                    setSelectedSubjectId(sub.id);
                    setSearchParams({ subject: sub.id });
                  }}
                  className={`library-curriculum-subject flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#009d83] text-white shadow-xs'
                      : 'bg-slate-50 text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {getSubjectIcon(sub.iconName, 'h-4 w-4')}
                  <span>{sub.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                    {sub.code}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION 1: OFFICIAL SUBJECT TEXTBOOKS & CURRICULUM BOOKS */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#009d83]">
                Official REB Publications
              </div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                {currentSubject.name} Textbooks & Activity Guides ({subjectBooks.length})
              </h2>
            </div>

            {/* Grade Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(['all', 'Senior 1', 'Senior 2', 'Senior 3', 'Senior 4', 'Senior 5', 'Senior 6', 'Primary 1', 'Primary 2', 'Primary 3'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setSelectedLevel(lvl as any)}
                  className={`library-curriculum-grade px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    selectedLevel === lvl
                      ? 'bg-[#009d83] text-white shadow-2xs'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {lvl === 'all' ? 'All Grades' : lvl.replace('Senior ', 'S').replace('Primary ', 'P')}
                </button>
              ))}
            </div>
          </div>

          {subjectBooks.length === 0 ? (
            <div className="p-10 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
              <BookOpen className="h-10 w-10 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-900">No books found for this grade filter</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try selecting "All Grades" to view all available curriculum publications for {currentSubject.name}.
              </p>
              <Button
                size="sm"
                onClick={() => setSelectedLevel('all')}
                className="bg-[#009d83] hover:bg-[#008972] text-white text-xs font-bold"
              >
                Show All Grades
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {subjectBooks.map((resource) => (
                <div
                  key={resource.id}
                  className="library-curriculum-card rounded-2xl transition-all flex flex-col justify-between overflow-hidden group"
                >
                  <div className="library-curriculum-card-head">
                    <span className="font-library-mono text-[9px] font-bold tracking-[0.16em]">OFFICIAL CBC RESOURCE</span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-[var(--library-amber)] px-2 py-1 text-[9px] font-bold text-[var(--library-base)]"><BookOpen className="h-3 w-3" /> {resource.resourceType.replace('_', ' ')}</span>
                  </div>
                  {/* Top Card Details */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge className="bg-[#009d83] text-white text-[10px] font-bold border-none">
                        {resource.subject}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs font-bold text-slate-700">
                        <Star className="h-3 w-3 fill-[#009d83] text-[#009d83]" />
                        <span>{resource.rating.toFixed(1)}</span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-snug group-hover:text-[#009d83] transition-colors line-clamp-2">
                        {resource.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-1 truncate">
                        {resource.authors.join(', ')} • {resource.year}
                      </p>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {resource.summary}
                    </p>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {resource.levels.map((l) => (
                        <span key={l} className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-medium text-slate-700">
                          {l}
                        </span>
                      ))}
                      <span className="px-1.5 py-0.5 rounded bg-[#009d83]/15 text-[10px] font-semibold text-[#009d83]">
                        {resource.combinations.join('/')}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-slate-500 pt-1">
                      <MapPin className="h-3 w-3 text-[#009d83] shrink-0" />
                      <span className="truncate">{resource.physicalLocation}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="p-4 pt-0 space-y-2 border-t border-slate-100 mt-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2">
                      <span className="text-[#009d83] font-semibold">{resource.availableCopies} available</span>
                      <span>{resource.pages} pages</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        size="sm"
                        onClick={() => setReaderResource(resource)}
                        className="w-full bg-[#009d83] hover:bg-[#008972] text-white font-bold text-xs py-1.5 rounded-xl flex items-center justify-center gap-1"
                      >
                        <BookOpen className="h-3 w-3" />
                        <span>Read</span>
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setReservationResource(resource)}
                        className="w-full border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs py-1.5 rounded-xl flex items-center justify-center gap-1"
                      >
                        <MapPin className="h-3 w-3" />
                        <span>Reserve</span>
                      </Button>
                    </div>

                    {resource.downloadUrl && (
                      <a
                        href={resource.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="library-curriculum-download w-full py-1.5 rounded-xl font-semibold text-[11px] flex items-center justify-center gap-1 transition-colors block text-center"
                      >
                        <Download className="h-3 w-3 text-[#009d83]" />
                        <span>Download Official PDF (REB)</span>
                      </a>
                    )}

                    <Link
                      to={`/library/books/${resource.id}`}
                      className="block text-center text-[11px] font-bold text-slate-500 hover:text-[#009d83] pt-1"
                    >
                      View Full Details & Chapters →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 2: CBC SYLLABUS TOPICS ROADMAP */}
        {filteredTopics.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#009d83]">
                  Curriculum Competencies
                </div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  {currentSubject.name} Syllabus Units ({filteredTopics.length})
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {filteredTopics.map((topic) => (
                <div
                  key={topic.id}
                  className="p-6 rounded-3xl bg-white border border-slate-200 shadow-2xs space-y-4 hover:border-[#009d83]/40 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-slate-900 text-white text-[10px] font-bold">
                          {topic.level}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] font-semibold text-slate-700">
                          {topic.term}
                        </Badge>
                        {topic.examWeight && (
                          <span className="text-[10px] font-semibold text-[#009d83] bg-[#009d83]/10 px-2 py-0.5 rounded border border-[#009d83]/20">
                            Exam Weight: {topic.examWeight}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900">{topic.title}</h3>
                      <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">{topic.summary}</p>
                    </div>
                  </div>

                  {/* Core Concepts Badges */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Core Syllabus Competencies:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {topic.coreConcepts.map((concept, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800"
                        >
                          ✓ {concept}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* National Exam Questions Available */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs gap-3">
                    <div className="flex items-center gap-4">
                      <span className="text-slate-600">
                        Past NESA Exam Questions: <strong className="text-slate-900">{topic.pastPaperQuestionCount}</strong>
                      </span>
                      {topic.labExperimentCount > 0 && (
                        <span className="text-slate-600">
                          Practical Lab Experiments: <strong className="text-slate-900">{topic.labExperimentCount}</strong>
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/library/books?subject=${encodeURIComponent(currentSubject.name)}`}
                      className="text-xs font-bold text-[#009d83] hover:underline flex items-center gap-1"
                    >
                      <span>Read {currentSubject.name} Textbook</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {readerResource && (
        <BookReaderModal
          isOpen={!!readerResource}
          onClose={() => setReaderResource(null)}
          resource={readerResource}
        />
      )}

      {reservationResource && (
        <BookReservationModal
          isOpen={!!reservationResource}
          onClose={() => setReservationResource(null)}
          resource={reservationResource}
        />
      )}
    </LibraryLayout>
  );
};

export default LibraryCurriculum;
