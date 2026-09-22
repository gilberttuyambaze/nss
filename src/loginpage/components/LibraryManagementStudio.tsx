import React, { useState, useMemo } from 'react'
import {
  BookOpen,
  CheckCircle2,
  Download,
  Edit,
  ExternalLink,
  Eye,
  Filter,
  GraduationCap,
  Layers,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
  FileText,
  AlertTriangle,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useLibraryResources } from '@/services/libraryService'
import {
  createLibraryBook,
  updateLibraryBook,
  deleteLibraryBook,
  syncRebBooksToFirestore,
} from '@/services/firestoreService'
import { LibraryBookItem } from '@/types/database'
import { LibraryResource } from '@/types/library'
import BookReaderModal from '@/components/library/BookReaderModal'
import { useAuth } from '@/contexts/AuthContext'

export function LibraryManagementStudio() {
  const { accessProfile } = useAuth()
  const isSuperAdmin = accessProfile.role === 'SuperAdmin'

  const { resources, loading: loadingResources } = useLibraryResources()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGrade, setSelectedGrade] = useState('all')
  const [selectedSubject, setSelectedSubject] = useState('all')
  const [selectedLevel, setSelectedLevel] = useState('all')

  // Modals state
  const [readerResource, setReaderResource] = useState<LibraryResource | null>(null)
  const [editingBook, setEditingBook] = useState<Partial<LibraryBookItem> | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [actionMessage, setActionMessage] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  // Sync state
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncProgress, setSyncProgress] = useState<{ synced: number; total: number } | null>(null)

  // Filtering
  const filteredBooks = useMemo(() => {
    return resources.filter((book) => {
      const matchSearch =
        !searchTerm.trim() ||
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.grade.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (book.code && book.code.toLowerCase().includes(searchTerm.toLowerCase()))

      const matchGrade = selectedGrade === 'all' || book.grade.toLowerCase() === selectedGrade.toLowerCase()
      const matchSubject = selectedSubject === 'all' || book.subject.toLowerCase() === selectedSubject.toLowerCase()
      const matchLevel =
        selectedLevel === 'all' ||
        (selectedLevel === 'o_level' && (book.grade.includes('1') || book.grade.includes('2') || book.grade.includes('3'))) ||
        (selectedLevel === 'a_level' && (book.grade.includes('4') || book.grade.includes('5') || book.grade.includes('6'))) ||
        (selectedLevel === 'guide' && (book.category === 'syllabus' || book.category === 'curriculum_guide' || book.type === 'Teacher Guide'))

      return matchSearch && matchGrade && matchSubject && matchLevel
    })
  }, [resources, searchTerm, selectedGrade, selectedSubject, selectedLevel])

  const subjectsList = useMemo(() => {
    const set = new Set(resources.map((r) => r.subject).filter(Boolean))
    return Array.from(set).sort()
  }, [resources])

  // Handle Create Book
  const handleSaveCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingBook?.title || !editingBook?.downloadUrl) {
      setActionMessage('Title and PDF Download URL are required.')
      return
    }

    setActionLoading(true)
    setActionMessage('')
    try {
      await createLibraryBook({
        title: editingBook.title,
        grade: editingBook.grade || 'Senior 1',
        level: editingBook.level || 'Ordinary Level',
        subject: editingBook.subject || 'General',
        category: editingBook.category || 'student_textbook',
        type: editingBook.type || 'Student Book',
        author: editingBook.author || 'National Curriculum Council',
        downloadUrl: editingBook.downloadUrl,
        coverImage: editingBook.coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80',
        description: editingBook.description || '',
        isbn: editingBook.isbn || '',
        code: editingBook.code || '',
        is_active: true,
      })
      setActionMessage('Book created successfully in Firestore library database!')
      setIsCreating(false)
      setEditingBook(null)
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Failed to create book.')
    } finally {
      setActionLoading(false)
    }
  }

  // Handle Update Book
  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingBook?.id || !editingBook.title) {
      setActionMessage('Invalid book selection.')
      return
    }

    setActionLoading(true)
    setActionMessage('')
    try {
      await updateLibraryBook(editingBook.id, {
        title: editingBook.title,
        grade: editingBook.grade,
        level: editingBook.level,
        subject: editingBook.subject,
        category: editingBook.category,
        type: editingBook.type,
        author: editingBook.author,
        downloadUrl: editingBook.downloadUrl,
        coverImage: editingBook.coverImage,
        description: editingBook.description,
        isbn: editingBook.isbn,
        code: editingBook.code,
      })
      setActionMessage('Book details updated successfully!')
      setEditingBook(null)
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Failed to update book.')
    } finally {
      setActionLoading(false)
    }
  }

  // Handle Delete Book
  const handleDeleteBook = async (id: string) => {
    setActionLoading(true)
    setActionMessage('')
    try {
      await deleteLibraryBook(id)
      setActionMessage(`Book deleted successfully.`)
      setDeleteConfirmId(null)
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Failed to delete book.')
    } finally {
      setActionLoading(false)
    }
  }

  // Handle Sync REB
  const handleSyncAll = async () => {
    setIsSyncing(true)
    setActionMessage('')
    setSyncProgress({ synced: 0, total: 479 })
    try {
      const res = await syncRebBooksToFirestore((synced, total) => setSyncProgress({ synced, total }))
      setActionMessage(`Successfully synced ${res.total} curriculum books to Firestore!`)
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Sync failed.')
    } finally {
      setIsSyncing(false)
      setSyncProgress(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Banner Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Books in Catalog</span>
            <div className="w-8 h-8 rounded-full bg-lime-400 text-slate-950 flex items-center justify-center font-bold">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white mt-2">{resources.length}</div>
          <div className="text-xs text-slate-400 mt-1">National Curriculum Archive</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">O-Level (S1–S3)</span>
            <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white mt-2">
            {resources.filter((b) => ['Senior 1', 'Senior 2', 'Senior 3'].includes(b.grade)).length}
          </div>
          <div className="text-xs text-slate-400 mt-1">Core foundational textbooks</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">A-Level (S4–S6)</span>
            <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white mt-2">
            {resources.filter((b) => ['Senior 4', 'Senior 5', 'Senior 6'].includes(b.grade)).length}
          </div>
          <div className="text-xs text-slate-400 mt-1">Specialized science & arts combinations</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Teacher Guides & Syllabus</span>
            <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white mt-2">
            {resources.filter((b) => b.category === 'syllabus' || b.category === 'curriculum_guide' || b.type === 'Teacher Guide').length}
          </div>
          <div className="text-xs text-slate-400 mt-1">Official curriculum frameworks</div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search books, subject, code, or grade..."
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          {/* Level Filter */}
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-3.5 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="all">All Levels</option>
            <option value="o_level">O-Level (S1–S3)</option>
            <option value="a_level">A-Level (S4–S6)</option>
            <option value="guide">Teacher Guides & Syllabus</option>
          </select>

          {/* Grade Filter */}
          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-3.5 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="all">All Grades</option>
            <option value="Senior 1">Senior 1</option>
            <option value="Senior 2">Senior 2</option>
            <option value="Senior 3">Senior 3</option>
            <option value="Senior 4">Senior 4</option>
            <option value="Senior 5">Senior 5</option>
            <option value="Senior 6">Senior 6</option>
          </select>

          {/* Subject Filter */}
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-3.5 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none max-w-[160px]"
          >
            <option value="all">All Subjects</option>
            {subjectsList.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        {/* SuperAdmin Quick Action Buttons */}
        <div className="flex items-center gap-2.5">
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => {
                setEditingBook({
                  title: '',
                  grade: 'Senior 1',
                  level: 'Ordinary Level',
                  subject: 'Mathematics',
                  category: 'student_textbook',
                  type: 'Student Book',
                  author: 'Rwanda Basic Education Board',
                  downloadUrl: '',
                  description: '',
                })
                setIsCreating(true)
              }}
              className="px-4 py-2 rounded-full bg-slate-950 text-white dark:bg-lime-400 dark:text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm hover:scale-105 transition-transform"
            >
              <Plus className="w-4 h-4" />
              <span>Add Book</span>
            </button>
          )}

          {isSuperAdmin && (
            <button
              type="button"
              onClick={handleSyncAll}
              disabled={isSyncing}
              className="px-4 py-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-xs flex items-center gap-1.5 hover:bg-slate-200 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync 479 to Firestore'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Action feedback / alert */}
      {actionMessage && (
        <div className="rounded-2xl p-4 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-200 text-xs font-semibold flex items-center justify-between">
          <span>{actionMessage}</span>
          <button onClick={() => setActionMessage('')} className="p-1 hover:bg-sky-100 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sync progress indicator */}
      {syncProgress && (
        <div className="bg-slate-950 text-white rounded-2xl p-4 space-y-2 text-xs">
          <div className="flex justify-between">
            <span>Syncing Official Curriculum Publications into Firestore Cloud...</span>
            <span className="font-bold text-lime-400">
              {syncProgress.synced} / {syncProgress.total} ({Math.round((syncProgress.synced / syncProgress.total) * 100)}%)
            </span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className="bg-lime-400 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(syncProgress.synced / syncProgress.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Books Table / Grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Curriculum Books Directory ({filteredBooks.length} items)
            </h3>
            <p className="text-xs text-slate-400">Showing verified CBC secondary school curriculum publications</p>
          </div>
          <span className="text-xs text-slate-500">
            {isSuperAdmin ? 'Full SuperAdmin CRUD enabled' : 'Read-only view'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
                <th className="pb-3 font-semibold">Cover & Title</th>
                <th className="pb-3 font-semibold">Grade & Level</th>
                <th className="pb-3 font-semibold">Subject</th>
                <th className="pb-3 font-semibold">Category</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredBooks.slice(0, 100).map((book) => (
                <tr key={book.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  {/* Cover & Title */}
                  <td className="py-3.5 pr-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={book.coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100&q=80'}
                        alt={book.title}
                        className="w-10 h-14 object-cover rounded-lg border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100&q=80'
                        }}
                      />
                      <div className="max-w-[280px]">
                        <p className="font-bold text-slate-900 dark:text-white line-clamp-1">{book.title}</p>
                        <p className="text-[11px] text-slate-400 line-clamp-1">{book.author || 'National Curriculum'}</p>
                        {book.code && (
                          <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                            {book.code}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Grade & Level */}
                  <td className="py-3.5 pr-3">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{book.grade}</span>
                    <p className="text-[11px] text-slate-400">{book.level || 'Secondary'}</p>
                  </td>

                  {/* Subject */}
                  <td className="py-3.5 pr-3">
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                      {book.subject}
                    </span>
                  </td>

                  {/* Category */}
                  <td className="py-3.5 pr-3">
                    <span className="text-slate-600 dark:text-slate-300 font-medium">
                      {book.category === 'student_textbook' ? 'Student Textbook' : book.category}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* Read in Digital Reader */}
                      <button
                        type="button"
                        onClick={() => setReaderResource(book)}
                        className="p-1.5 rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300 hover:bg-sky-100 transition-colors"
                        title="Open in Digital Reader"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Super Admin Edit */}
                      {isSuperAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBook(book as unknown as LibraryBookItem)
                            setIsCreating(false)
                          }}
                          className="p-1.5 rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 hover:bg-amber-100 transition-colors"
                          title="Edit Book Details"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      )}

                      {/* Super Admin Delete */}
                      {isSuperAdmin && (
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(book.id)}
                          className="p-1.5 rounded-lg bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 hover:bg-rose-100 transition-colors"
                          title="Delete Book"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reader Modal */}
      {readerResource && (
        <BookReaderModal
          resource={readerResource}
          isOpen={Boolean(readerResource)}
          onClose={() => setReaderResource(null)}
        />
      )}

      {/* Create / Edit Modal */}
      {editingBook && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isCreating ? 'Add New Curriculum Book' : `Edit Book: ${editingBook.title}`}
              </h3>
              <button
                onClick={() => setEditingBook(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={isCreating ? handleSaveCreate : handleSaveUpdate} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Book Title *</label>
                <input
                  type="text"
                  required
                  value={editingBook.title || ''}
                  onChange={(e) => setEditingBook({ ...editingBook, title: e.target.value })}
                  placeholder="e.g. Mathematics Senior 1 Student Book"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Grade</label>
                  <select
                    value={editingBook.grade || 'Senior 1'}
                    onChange={(e) => setEditingBook({ ...editingBook, grade: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="Senior 1">Senior 1</option>
                    <option value="Senior 2">Senior 2</option>
                    <option value="Senior 3">Senior 3</option>
                    <option value="Senior 4">Senior 4</option>
                    <option value="Senior 5">Senior 5</option>
                    <option value="Senior 6">Senior 6</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={editingBook.subject || ''}
                    onChange={(e) => setEditingBook({ ...editingBook, subject: e.target.value })}
                    placeholder="e.g. Physics, Biology, History"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Level</label>
                  <select
                    value={editingBook.level || 'Ordinary Level'}
                    onChange={(e) => setEditingBook({ ...editingBook, level: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="Ordinary Level">Ordinary Level (S1–S3)</option>
                    <option value="Advanced Level">Advanced Level (S4–S6)</option>
                    <option value="General">General / All Levels</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Category</label>
                  <select
                    value={editingBook.category || 'student_textbook'}
                    onChange={(e) => setEditingBook({ ...editingBook, category: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="student_textbook">Student Textbook</option>
                    <option value="curriculum_guide">Curriculum Guide / Syllabus</option>
                    <option value="teacher_guide">Teacher Guide</option>
                    <option value="supplementary">Supplementary Reader</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Official PDF Download URL *</label>
                <input
                  type="url"
                  required
                  value={editingBook.downloadUrl || ''}
                  onChange={(e) => setEditingBook({ ...editingBook, downloadUrl: e.target.value })}
                  placeholder="https://... (PDF document URL)"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Cover Image URL</label>
                <input
                  type="url"
                  value={editingBook.coverImage || ''}
                  onChange={(e) => setEditingBook({ ...editingBook, coverImage: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Description / Notes</label>
                <textarea
                  rows={3}
                  value={editingBook.description || ''}
                  onChange={(e) => setEditingBook({ ...editingBook, description: e.target.value })}
                  placeholder="Official Rwandan Competency-Based Curriculum textbook..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-full bg-slate-950 text-white dark:bg-lime-400 dark:text-slate-950 font-bold"
                >
                  {actionLoading ? 'Saving...' : isCreating ? 'Create Book' : 'Update Book'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Delete Library Book?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to delete this book record ({deleteConfirmId})? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteBook(deleteConfirmId)}
                disabled={actionLoading}
                className="px-5 py-2 rounded-full bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
              >
                {actionLoading ? 'Deleting...' : 'Delete Forever'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LibraryManagementStudio

