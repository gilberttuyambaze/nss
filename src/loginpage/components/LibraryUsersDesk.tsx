import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  CheckCircle2,
  Mail,
  Send,
  BookOpen,
  Clock,
  Bookmark,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  GraduationCap,
  Download,
  AlertCircle,
  MapPin,
  Check,
  RotateCcw,
  XCircle,
  School,
  BookMarked,
  Filter,
  UserCheck,
  UserX,
  Layers,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  getLibraryReaders,
  sendBrevoLibraryEmail,
  getLibraryReservationsFirestore,
  updateBookReservationStatusFirestore,
} from '@/services/firestoreService';
import { LibraryReaderProfile } from '@/types/database';
import { BookReservation } from '@/types/library';

export const LibraryUsersDesk: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'readers' | 'reservations'>('readers');
  const [readers, setReaders] = useState<LibraryReaderProfile[]>([]);
  const [reservations, setReservations] = useState<BookReservation[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Search and Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [accountTypeFilter, setAccountTypeFilter] = useState<'all' | 'system_user' | 'library_reader'>('all');
  const [activityFilter, setActivityFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [reservationStatusFilter, setReservationStatusFilter] = useState('all');
  
  // Action states
  const [sendingEmailId, setSendingEmailId] = useState<string | null>(null);
  const [updatingReservationId, setUpdatingReservationId] = useState<string | null>(null);
  const [toastNotification, setToastNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [readersData, resData] = await Promise.all([
        getLibraryReaders(),
        getLibraryReservationsFirestore(),
      ]);
      setReaders(readersData || []);
      setReservations(resData || []);
    } catch (err) {
      console.warn('Could not fetch real-time library data from Firestore:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSendWelcomeEmail = async (reader: LibraryReaderProfile) => {
    try {
      setSendingEmailId(reader.id);
      setToastNotification(null);
      const res = await sendBrevoLibraryEmail({
        type: 'welcome',
        email: reader.email,
        name: reader.fullName,
      });

      if (res.ok || res.simulated) {
        setToastNotification({
          type: 'success',
          message: `Official NSS Welcome email dispatched via Brevo to ${reader.fullName} (${reader.email}).`,
        });
      } else {
        setToastNotification({
          type: 'error',
          message: `Brevo dispatch notice: ${res.message || 'Check API key configuration'}`,
        });
      }
    } catch (err: unknown) {
      const errorObj = err as Error;
      setToastNotification({
        type: 'error',
        message: errorObj.message || 'Failed to trigger welcome email.',
      });
    } finally {
      setSendingEmailId(null);
      setTimeout(() => setToastNotification(null), 5000);
    }
  };

  const handleUpdateReservationStatus = async (resId: string, newStatus: BookReservation['status']) => {
    try {
      setUpdatingReservationId(resId);
      await updateBookReservationStatusFirestore(resId, newStatus);
      setReservations((prev) =>
        prev.map((r) => (r.id === resId ? { ...r, status: newStatus } : r))
      );
      setToastNotification({
        type: 'success',
        message: `Reservation status updated to "${newStatus.replace(/_/g, ' ')}".`,
      });
    } catch (err) {
      setToastNotification({
        type: 'error',
        message: 'Failed to update reservation status.',
      });
    } finally {
      setUpdatingReservationId(null);
      setTimeout(() => setToastNotification(null), 4000);
    }
  };

  // Filter readers
  const filteredReaders = readers.filter((r) => {
    const matchesSearch =
      r.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.role && r.role.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (r.grade && r.grade.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (r.lastReadBookTitle && r.lastReadBookTitle.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (r.id && r.id.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesAccountType =
      accountTypeFilter === 'all' || r.accountType === accountTypeFilter;

    const matchesActivity =
      activityFilter === 'all' ||
      (activityFilter === 'active' && r.isLibraryActive) ||
      (activityFilter === 'inactive' && !r.isLibraryActive);

    const matchesGrade =
      selectedGrade === 'all' ||
      (r.grade && r.grade.toLowerCase().includes(selectedGrade.toLowerCase())) ||
      (r.role && r.role.toLowerCase().includes(selectedGrade.toLowerCase()));

    return matchesSearch && matchesAccountType && matchesActivity && matchesGrade;
  });

  // Filter reservations
  const filteredReservations = reservations.filter((res) => {
    const matchesSearch =
      res.resourceTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.studentId.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      reservationStatusFilter === 'all' || res.status === reservationStatusFilter;

    return matchesSearch && matchesStatus;
  });

  // Real summary metrics
  const totalAccounts = readers.length;
  const systemAccounts = readers.filter((r) => r.accountType === 'system_user').length;
  const libraryOnlyAccounts = readers.filter((r) => r.accountType === 'library_reader').length;
  const activeReadersCount = readers.filter((r) => r.isLibraryActive).length;
  const inactiveLibraryCount = readers.filter((r) => !r.isLibraryActive).length;
  const verifiedReaders = readers.filter((r) => r.verified).length;
  const activeReservations = reservations.filter(
    (r) => r.status !== 'cancelled' && r.status !== 'returned'
  ).length;
  const totalBorrowed = reservations.filter((r) => r.status === 'borrowed').length;

  return (
    <div className="space-y-6">
      {/* Top Banner Alert / Toast */}
      {toastNotification && (
        <div
          className={`p-4 rounded-2xl flex items-start gap-3 border animate-in fade-in ${
            toastNotification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}
        >
          {toastNotification.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div className="text-xs font-semibold">{toastNotification.message}</div>
        </div>
      )}

      {/* Header Info & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-2xl bg-[#009d83]/10 text-[#009d83] flex items-center justify-center font-bold">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Library User Directory & Reader Circulation
              </h2>
              <p className="text-xs text-slate-500">
                Live differentiation of School System accounts vs Digital Library Readers with real-time reading metrics
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Desk Switcher Tabs */}
          <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200">
            <button
              onClick={() => setActiveTab('readers')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'readers'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              All User Accounts ({readers.length})
            </button>
            <button
              onClick={() => setActiveTab('reservations')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'reservations'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Reservations Desk ({reservations.length})
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchData}
            disabled={loading}
            className="rounded-xl border-slate-200 text-xs font-bold gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync Live</span>
          </Button>
        </div>
      </div>

      {/* Metric Cards (Real Collected Data) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Accounts */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Total Accounts
            </span>
            <Users className="h-4 w-4 text-slate-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalAccounts}</div>
          <p className="text-[11px] text-slate-400">All registered users in system</p>
        </div>

        {/* School System Users */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              School System
            </span>
            <School className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-indigo-700">{systemAccounts}</div>
          <p className="text-[11px] text-slate-400">Applicants, Students, Staff</p>
        </div>

        {/* Digital Library Readers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Library Guests
            </span>
            <BookMarked className="h-4 w-4 text-[#009d83]" />
          </div>
          <div className="text-2xl font-black text-[#009d83]">{libraryOnlyAccounts}</div>
          <p className="text-[11px] text-slate-400">External verified scholars</p>
        </div>

        {/* Active Readers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Active Readers
            </span>
            <UserCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600">{activeReadersCount}</div>
          <p className="text-[11px] text-slate-400">Have read books in digital reader</p>
        </div>

        {/* Inactive on Library */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              0 Books Read
            </span>
            <UserX className="h-4 w-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-500">{inactiveLibraryCount}</div>
          <p className="text-[11px] text-slate-400">Never opened digital library</p>
        </div>
      </div>

      {/* TAB 1: READERS & SYSTEM USERS DIRECTORY */}
      {activeTab === 'readers' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          {/* Controls Bar */}
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-50/50">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search by user name, email, role, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-white rounded-xl border-slate-200 text-xs h-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Account Category Filter */}
              <div className="flex items-center bg-white border border-slate-200 rounded-xl p-0.5">
                <button
                  onClick={() => setAccountTypeFilter('all')}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                    accountTypeFilter === 'all'
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All Accounts ({readers.length})
                </button>
                <button
                  onClick={() => setAccountTypeFilter('system_user')}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                    accountTypeFilter === 'system_user'
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-indigo-600'
                  }`}
                >
                  School System ({systemAccounts})
                </button>
                <button
                  onClick={() => setAccountTypeFilter('library_reader')}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                    accountTypeFilter === 'library_reader'
                      ? 'bg-[#009d83] text-white shadow-2xs'
                      : 'text-slate-600 hover:text-[#009d83]'
                  }`}
                >
                  Library Readers ({libraryOnlyAccounts})
                </button>
              </div>

              {/* Activity Filter */}
              <select
                value={activityFilter}
                onChange={(e) => setActivityFilter(e.target.value as any)}
                className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-1.5 font-semibold text-slate-700 outline-none"
              >
                <option value="all">All Activity Status</option>
                <option value="active">Active Readers (&gt;0 min)</option>
                <option value="inactive">Library Inactive (0 Books Read)</option>
              </select>

              {/* Academic Level / Role Filter */}
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-1.5 font-semibold text-slate-700 outline-none"
              >
                <option value="all">All Roles & Classes</option>
                <option value="Applicant">Applicant</option>
                <option value="Student">Student</option>
                <option value="Senior 1">Senior 1</option>
                <option value="Senior 2">Senior 2</option>
                <option value="Senior 3">Senior 3</option>
                <option value="Senior 4">Senior 4</option>
                <option value="Senior 5">Senior 5</option>
                <option value="Senior 6">Senior 6</option>
                <option value="Teacher">Teacher / Faculty</option>
                <option value="Staff">Administrative Staff</option>
                <option value="Parent">Parent / Guardian</option>
                <option value="Guest">Guest Reader</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-black uppercase tracking-wider text-slate-500">
                  <th className="p-4">User & Account Identity</th>
                  <th className="p-4">Account Type & Role</th>
                  <th className="p-4">Digital Library Activity</th>
                  <th className="p-4">Date Joined</th>
                  <th className="p-4 text-right">Brevo Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReaders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-slate-400">
                      <Users className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                      <div className="font-bold text-sm text-slate-600">No Matching Users Found</div>
                      <p className="text-xs text-slate-400 mt-1">
                        Try adjusting your search criteria or account category filter.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredReaders.map((reader) => {
                    const isSystem = reader.accountType === 'system_user';
                    const hasRead = reader.isLibraryActive && (reader.totalBooksRead > 0 || reader.totalReadingMinutes > 0 || reader.activeBookmarks > 0);

                    return (
                      <tr key={reader.id} className="hover:bg-slate-50/60 transition-colors">
                        {/* 1. User Identity */}
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`h-9 w-9 rounded-xl flex items-center justify-center font-black text-xs shadow-2xs text-white ${
                                isSystem
                                  ? 'bg-gradient-to-tr from-indigo-600 to-indigo-800'
                                  : 'bg-gradient-to-tr from-[#009d83] to-teal-600'
                              }`}
                            >
                              {reader.fullName?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                <span>{reader.fullName}</span>
                                {reader.verified && (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500">{reader.email}</div>
                              <div className="text-[9px] text-slate-400 font-mono">ID: {reader.id}</div>
                            </div>
                          </div>
                        </td>

                        {/* 2. Account Category & Role */}
                        <td className="p-4">
                          <div className="space-y-1">
                            {isSystem ? (
                              <Badge className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold">
                                <School className="h-3 w-3 mr-1" />
                                <span>School System</span>
                              </Badge>
                            ) : (
                              <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                                <BookMarked className="h-3 w-3 mr-1" />
                                <span>Digital Library</span>
                              </Badge>
                            )}

                            <div>
                              <span className="text-[11px] font-semibold text-slate-700">
                                {reader.role === 'Guest' ? 'Guest Reader' : reader.role || reader.grade || 'User'}
                              </span>
                              {reader.grade && reader.grade !== reader.role && (
                                <span className="text-[10px] text-slate-400 ml-1">
                                  ({reader.grade})
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* 3. Digital Library Reading Metrics (0 if never used library) */}
                        <td className="p-4">
                          {hasRead ? (
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge className="bg-emerald-500/10 text-emerald-700 border-emerald-200 text-[9px] font-bold">
                                  ● Active Reader
                                </Badge>
                                <span className="text-[11px] font-bold text-slate-800">
                                  {reader.totalBooksRead} {reader.totalBooksRead === 1 ? 'Book' : 'Books'} Completed
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-500 flex items-center gap-2">
                                <span className="flex items-center gap-1 font-medium">
                                  <Clock className="h-3 w-3 text-slate-400" />
                                  {reader.totalReadingMinutes} mins read
                                </span>
                                {reader.activeBookmarks > 0 && (
                                  <span className="flex items-center gap-1 font-medium">
                                    <Bookmark className="h-3 w-3 text-amber-500" />
                                    {reader.activeBookmarks} saved
                                  </span>
                                )}
                              </div>
                              {reader.lastReadBookTitle && (
                                <div className="text-[10px] text-[#009d83] font-medium truncate max-w-[220px]">
                                  📖 {reader.lastReadBookTitle}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="space-y-0.5">
                              <Badge variant="outline" className="border-slate-200 bg-slate-50 text-slate-400 text-[10px] font-bold">
                                0 Books Read • 0 Mins
                              </Badge>
                              <div className="text-[10px] text-slate-400">
                                {isSystem ? 'School account (No library activity yet)' : 'Never opened digital reader'}
                              </div>
                            </div>
                          )}
                        </td>

                        {/* 4. Date Joined */}
                        <td className="p-4 text-slate-500 font-mono text-[11px]">
                          {reader.created_at ? new Date(reader.created_at).toLocaleDateString('en-GB') : 'Recent'}
                        </td>

                        {/* 5. Brevo Actions */}
                        <td className="p-4 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={sendingEmailId === reader.id}
                            onClick={() => handleSendWelcomeEmail(reader)}
                            className="border-slate-200 text-slate-700 hover:border-[#009d83] hover:text-[#009d83] text-[11px] font-bold rounded-xl h-8"
                          >
                            <Send className="h-3 w-3 mr-1" />
                            <span>Dispatch Welcome</span>
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: PHYSICAL RESERVATIONS DESK */}
      {activeTab === 'reservations' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search reservations by book, student, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-white rounded-xl border-slate-200 text-xs h-9"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={reservationStatusFilter}
                onChange={(e) => setReservationStatusFilter(e.target.value)}
                className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-1.5 font-semibold text-slate-700 outline-none"
              >
                <option value="all">All Reservation Statuses</option>
                <option value="ready_for_pickup">Ready for Pickup</option>
                <option value="borrowed">Borrowed / Loaned</option>
                <option value="returned">Returned</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-black uppercase tracking-wider text-slate-500">
                  <th className="p-4">Book Title & Location</th>
                  <th className="p-4">Student / Reader</th>
                  <th className="p-4">Reserved Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Circulation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReservations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-slate-400">
                      <BookOpen className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                      <div className="font-bold text-sm text-slate-600">No Physical Reservations Found</div>
                      <p className="text-xs text-slate-400 mt-1">
                        When students click "Reserve Physical Copy" on a book, their real reservation appears here.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredReservations.map((res) => (
                    <tr key={res.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-4">
                        <div>
                          <div className="font-bold text-slate-900">{res.resourceTitle}</div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="h-3 w-3 text-[#009d83]" />
                            <span>{res.shelfLocation || 'Main Campus Library'}</span>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <div>
                          <div className="font-bold text-slate-900">{res.studentName}</div>
                          <div className="text-[10px] text-slate-400">ID: {res.studentId} • {res.combination}</div>
                        </div>
                      </td>

                      <td className="p-4 text-slate-500 font-mono text-[11px]">
                        {res.reservedAt}
                      </td>

                      <td className="p-4">
                        {res.status === 'ready_for_pickup' && (
                          <Badge className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                            Ready for Pickup
                          </Badge>
                        )}
                        {res.status === 'borrowed' && (
                          <Badge className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                            Issued / On Loan
                          </Badge>
                        )}
                        {res.status === 'returned' && (
                          <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                            Returned
                          </Badge>
                        )}
                        {res.status === 'cancelled' && (
                          <Badge className="bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-bold">
                            Cancelled
                          </Badge>
                        )}
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {res.status === 'ready_for_pickup' && (
                            <Button
                              size="sm"
                              disabled={updatingReservationId === res.id}
                              onClick={() => handleUpdateReservationStatus(res.id, 'borrowed')}
                              className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl h-7 px-2.5"
                            >
                              <Check className="h-3 w-3 mr-1" />
                              <span>Issue Book</span>
                            </Button>
                          )}
                          {res.status === 'borrowed' && (
                            <Button
                              size="sm"
                              disabled={updatingReservationId === res.id}
                              onClick={() => handleUpdateReservationStatus(res.id, 'returned')}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-xl h-7 px-2.5"
                            >
                              <RotateCcw className="h-3 w-3 mr-1" />
                              <span>Mark Returned</span>
                            </Button>
                          )}
                          {res.status !== 'cancelled' && res.status !== 'returned' && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={updatingReservationId === res.id}
                              onClick={() => handleUpdateReservationStatus(res.id, 'cancelled')}
                              className="border-slate-200 text-rose-600 hover:bg-rose-50 text-[11px] font-bold rounded-xl h-7 px-2"
                            >
                              <XCircle className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default LibraryUsersDesk;
