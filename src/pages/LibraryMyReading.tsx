import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookOpen,
  Edit3,
  Clock,
  MapPin,
  Flame,
  Search,
  Trash2,
  XCircle,
  ExternalLink,
} from 'lucide-react';
import LibraryLayout from '@/components/library/LibraryLayout';
import BookReaderModal from '@/components/library/BookReaderModal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ReadingProgressItem,
  LibraryBookmark,
  StudentPrivateNote,
  BookReservation,
  StudyGoal,
  LibraryResource,
} from '@/types/library';
import {
  getReadingProgress,
  getBookmarks,
  getStudentNotes,
  getReservations,
  getStudyGoals,
  useLibraryResources,
} from '@/services/libraryService';
import {
  getUserReadingProgressFirestore,
  getUserLibraryBookmarksFirestore,
  deleteLibraryBookmarkFirestore,
  getUserLibraryNotesFirestore,
  deleteLibraryNoteFirestore,
  getLibraryReservationsFirestore,
  updateBookReservationStatusFirestore,
} from '@/services/firestoreService';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export const LibraryMyReading: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'progress' | 'bookmarks' | 'notes' | 'reservations'>('progress');
  const [readingList, setReadingList] = useState<ReadingProgressItem[]>([]);
  const [bookmarksList, setBookmarksList] = useState<LibraryBookmark[]>([]);
  const [notesList, setNotesList] = useState<StudentPrivateNote[]>([]);
  const [reservationsList, setReservationsList] = useState<BookReservation[]>([]);
  const [studyGoals, setStudyGoals] = useState<StudyGoal>(getStudyGoals());
  const [notesSearch, setNotesSearch] = useState('');

  // Reader modal state
  const [readerResource, setReaderResource] = useState<LibraryResource | null>(null);
  const [readerInitialPage, setReaderInitialPage] = useState<number>(1);

  const { resources: allResources } = useLibraryResources();

  const loadData = async () => {
    // 1. Initial immediate load from local storage
    const localReading = getReadingProgress();
    const localBm = getBookmarks();
    const localNotes = getStudentNotes();
    const localRes = getReservations();

    setReadingList(localReading);
    setBookmarksList(localBm);
    setNotesList(localNotes);
    setReservationsList(localRes);
    setStudyGoals(getStudyGoals());

    // 2. Sync with real Firestore collections if user authenticated
    if (user?.uid) {
      try {
        const [cloudReading, cloudBm, cloudNotes, cloudRes] = await Promise.all([
          getUserReadingProgressFirestore(user.uid),
          getUserLibraryBookmarksFirestore(user.uid),
          getUserLibraryNotesFirestore(user.uid),
          getLibraryReservationsFirestore(user.uid),
        ]);

        if (cloudReading && cloudReading.length > 0) {
          setReadingList(cloudReading as unknown as ReadingProgressItem[]);
        }
        if (cloudBm && cloudBm.length > 0) {
          setBookmarksList(cloudBm as unknown as LibraryBookmark[]);
        }
        if (cloudNotes && cloudNotes.length > 0) {
          setNotesList(cloudNotes as unknown as StudentPrivateNote[]);
        }
        if (cloudRes && cloudRes.length > 0) {
          setReservationsList(cloudRes as unknown as BookReservation[]);
        }
      } catch (e) {
        console.warn('Notice syncing user library records with Firestore:', e);
      }
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleOpenReader = (resourceId: string, page: number = 1) => {
    const book = allResources.find((r) => r.id === resourceId);
    if (book) {
      setReaderResource(book);
      setReaderInitialPage(page);
    } else {
      toast.error('Unable to locate digital edition for this book.');
    }
  };

  const handleDeleteBookmark = async (bmId: string) => {
    try {
      await deleteLibraryBookmarkFirestore(bmId);
      setBookmarksList((prev) => prev.filter((b) => b.id !== bmId));
      toast.success('Bookmark removed.');
    } catch {
      setBookmarksList((prev) => prev.filter((b) => b.id !== bmId));
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      await deleteLibraryNoteFirestore(noteId);
      setNotesList((prev) => prev.filter((n) => n.id !== noteId));
      toast.success('Study note deleted.');
    } catch {
      setNotesList((prev) => prev.filter((n) => n.id !== noteId));
    }
  };

  const handleCancelReservation = async (resId: string) => {
    try {
      await updateBookReservationStatusFirestore(resId, 'cancelled');
      setReservationsList((prev) =>
        prev.map((r) => (r.id === resId ? { ...r, status: 'cancelled' } : r))
      );
      toast.success('Reservation cancelled.');
    } catch {
      toast.error('Failed to cancel reservation.');
    }
  };

  const filteredNotes = notesSearch.trim()
    ? notesList.filter(
        (n) =>
          n.content.toLowerCase().includes(notesSearch.toLowerCase()) ||
          n.resourceTitle.toLowerCase().includes(notesSearch.toLowerCase()) ||
          n.chapter.toLowerCase().includes(notesSearch.toLowerCase())
      )
    : notesList;

  const completedBooksCount = readingList.filter((r) => r.progressPercent >= 100).length;

  return (
    <LibraryLayout>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        
        {/* Top Header Banner */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-[#009d83] flex items-center gap-1.5">
                <Bookmark className="h-3.5 w-3.5 text-[#009d83]" />
                <span>Student Academic Portfolio</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                My Reading & Study Notebook
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                Track your active textbook reading progress, private annotations, and physical library reservations in real-time.
              </p>
            </div>

            <Link
              to="/library/books"
              className="self-start md:self-center px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2"
            >
              <BookOpen className="h-4 w-4 text-[#009d83]" />
              <span>Browse Digital Catalogue</span>
            </Link>
          </div>

          {/* Metrics Row (Real collected user statistics) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {/* Metric 1: Books In Progress */}
            <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Readings</span>
                <Flame className="h-5 w-5 text-[#009d83] fill-[#009d83]" />
              </div>
              <div className="text-2xl font-black text-slate-900">{readingList.length} Books</div>
              <p className="text-[11px] text-[#009d83] font-semibold">Active digital textbooks on your shelf</p>
            </div>

            {/* Metric 2: Completed Books */}
            <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completed Books</span>
                <BookOpen className="h-5 w-5 text-[#009d83]" />
              </div>
              <div className="text-2xl font-black text-slate-900">{completedBooksCount} Books</div>
              <p className="text-[11px] text-slate-500 font-medium">100% syllabus units read</p>
            </div>

            {/* Metric 3: Saved Bookmarks */}
            <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Saved Bookmarks</span>
                <Bookmark className="h-5 w-5 text-[#009d83]" />
              </div>
              <div className="text-2xl font-black text-slate-900">{bookmarksList.length} Bookmarks</div>
              <p className="text-[11px] text-slate-500 font-medium">Pinned key chapters & equations</p>
            </div>

            {/* Metric 4: Private Notes */}
            <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Private Study Notes</span>
                <Edit3 className="h-5 w-5 text-[#009d83]" />
              </div>
              <div className="text-2xl font-black text-slate-900">{notesList.length} Notes</div>
              <p className="text-[11px] text-slate-600 font-semibold">{reservationsList.length} Reservations</p>
            </div>
          </div>
        </div>

        {/* Multi-Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: 'progress', label: 'Reading Progress', count: readingList.length, icon: BookOpen },
            { id: 'bookmarks', label: 'Bookmarks', count: bookmarksList.length, icon: Bookmark },
            { id: 'notes', label: 'My Study Notes', count: notesList.length, icon: Edit3 },
            { id: 'reservations', label: 'Physical Reservations', count: reservationsList.length, icon: MapPin },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
                  active
                    ? 'border-[#009d83] text-[#009d83]'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-[#009d83]' : 'text-slate-400'}`} />
                <span>{t.label}</span>
                <span className="text-[10px] px-2 py-0.2 rounded-full bg-slate-100 text-slate-600 font-bold">
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Reading Progress */}
        {activeTab === 'progress' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Current Reading Shelf</h2>
              <Link to="/library/books" className="text-xs font-bold text-[#009d83] hover:underline">
                Browse More Books →
              </Link>
            </div>

            {readingList.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
                <BookOpen className="h-10 w-10 text-slate-300 mx-auto" />
                <h3 className="text-sm font-bold text-slate-700">Your Reading Shelf is Empty</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  When you read digital curriculum textbooks in the reader, your progress is automatically tracked here in real-time.
                </p>
                <Button asChild size="sm" className="bg-[#009d83] hover:bg-[#008972] text-white text-xs font-bold rounded-xl px-4 mt-2">
                  <Link to="/library/books">Explore CBC Textbooks</Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {readingList.map((item) => (
                  <div
                    key={item.resourceId}
                    className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <Badge className="bg-slate-900 text-white text-[10px] font-bold">
                          {item.subject}
                        </Badge>
                        <span className="text-slate-400 text-[11px]">{item.lastReadDate}</span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                        {item.title}
                      </h3>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-slate-600">
                        <span>Page {item.currentPage} of {item.totalPages}</span>
                        <span className="font-bold text-[#009d83]">{item.progressPercent}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-[#009d83] h-full rounded-full transition-all"
                          style={{ width: `${item.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <Button
                        size="sm"
                        onClick={() => handleOpenReader(item.resourceId, item.currentPage)}
                        className="w-full bg-[#009d83] hover:bg-[#008972] text-white font-bold text-xs py-1.5 rounded-xl flex items-center justify-center gap-1.5"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Resume Reading</span>
                      </Button>

                      <Link
                        to={`/library/books/${item.resourceId}`}
                        className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Bookmarks */}
        {activeTab === 'bookmarks' && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Saved Bookmarks & Important Pages</h2>

            {bookmarksList.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-2">
                <Bookmark className="h-10 w-10 text-slate-300 mx-auto" />
                <h3 className="text-sm font-bold text-slate-700">No Bookmarks Saved Yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Click the bookmark button while reading to pin formulas, theorems, and exam review chapters.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bookmarksList.map((bm) => (
                  <div
                    key={bm.id}
                    className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-bold text-[#009d83]">Page {bm.page}</span>
                        <span>{bm.createdAt}</span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">{bm.resourceTitle}</h4>
                      <p className="text-xs font-medium text-slate-600">{bm.chapter}</p>
                      {bm.note && (
                        <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200 italic">
                          "{bm.note}"
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <button
                        onClick={() => handleDeleteBookmark(bm.id)}
                        className="text-slate-400 hover:text-rose-600 text-xs flex items-center gap-1 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>

                      <Button
                        size="sm"
                        onClick={() => handleOpenReader(bm.resourceId, bm.page)}
                        className="bg-[#009d83] hover:bg-[#008972] text-white text-xs font-semibold px-3 py-1 rounded-xl"
                      >
                        Jump to Page {bm.page} →
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: My Notes */}
        {activeTab === 'notes' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-900">My Private Study Notes ({notesList.length})</h2>
              
              <div className="relative w-full sm:w-64">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={notesSearch}
                  onChange={(e) => setNotesSearch(e.target.value)}
                  placeholder="Search in your notes..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#009d83]"
                />
              </div>
            </div>

            {filteredNotes.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-2">
                <Edit3 className="h-10 w-10 text-slate-300 mx-auto" />
                <h3 className="text-sm font-bold text-slate-700">No Study Notes Found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Take personal notes while studying textbooks or reviewing past examination solutions.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredNotes.map((note) => (
                  <div
                    key={note.id}
                    className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-bold text-slate-700">{note.resourceTitle}</span>
                        <span>{note.createdAt}</span>
                      </div>
                      <div className="text-xs font-semibold text-[#009d83]">
                        {note.chapter} • Page {note.page}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-sans whitespace-pre-wrap bg-slate-50 p-3 rounded-xl border border-slate-200">
                        {note.content}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                      <button
                        onClick={() => handleDeleteNote(note.id)}
                        className="text-slate-400 hover:text-rose-600 text-xs flex items-center gap-1 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete Note</span>
                      </button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleOpenReader(note.resourceId, note.page)}
                        className="text-[#009d83] hover:underline text-xs font-semibold p-0 h-auto"
                      >
                        Open Book at Page {note.page} →
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Physical Reservations */}
        {activeTab === 'reservations' && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Physical Library Reservations & Pickup Status</h2>

            {reservationsList.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-2">
                <MapPin className="h-10 w-10 text-slate-300 mx-auto" />
                <h3 className="text-sm font-bold text-slate-700">No Physical Reservations</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Click "Reserve Physical Copy" on any book in the catalog to reserve a physical copy for pickup at the campus library.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {reservationsList.map((res) => (
                  <div
                    key={res.id}
                    className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        {res.status === 'ready_for_pickup' && (
                          <Badge className="bg-[#009d83]/15 text-[#009d83] border-[#009d83]/30 text-xs font-bold">
                            Ready for Pickup
                          </Badge>
                        )}
                        {res.status === 'borrowed' && (
                          <Badge className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                            Issued / On Loan
                          </Badge>
                        )}
                        {res.status === 'returned' && (
                          <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                            Returned
                          </Badge>
                        )}
                        {res.status === 'cancelled' && (
                          <Badge className="bg-slate-100 text-slate-500 border border-slate-200 text-xs font-bold">
                            Cancelled
                          </Badge>
                        )}
                        <span className="text-xs font-mono text-slate-400">Token: {res.id}</span>
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-slate-900">{res.resourceTitle}</h3>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span className="flex items-center gap-1 font-semibold text-[#009d83]">
                          <MapPin className="h-3.5 w-3.5" />
                          {res.shelfLocation}
                        </span>
                        <span>•</span>
                        <span>Borrower: {res.studentName} ({res.combination})</span>
                        <span>•</span>
                        <span className="font-medium text-slate-800">Date: {res.reservedAt}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                      {res.status === 'ready_for_pickup' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCancelReservation(res.id)}
                          className="text-xs border-slate-200 text-rose-600 hover:bg-rose-50"
                        >
                          <XCircle className="h-3.5 w-3.5 mr-1" />
                          <span>Cancel Reservation</span>
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toast.info('Show this screen at the NSS Library Circulation Desk.')}
                        className="text-xs border-slate-200 text-slate-700 hover:text-[#009d83]"
                      >
                        Show Pickup Slip
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {readerResource && (
        <BookReaderModal
          isOpen={!!readerResource}
          onClose={() => {
            setReaderResource(null);
            loadData();
          }}
          resource={readerResource}
          initialPage={readerInitialPage}
        />
      )}
    </LibraryLayout>
  );
};

export default LibraryMyReading;
