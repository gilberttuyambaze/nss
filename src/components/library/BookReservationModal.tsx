import React, { useState } from 'react';
import {
  X,
  MapPin,
  CheckCircle2,
  BookOpen,
  ShieldCheck,
  Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LibraryResource, BookReservation } from '@/types/library';
import { createReservation } from '@/services/libraryService';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface BookReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  resource: LibraryResource;
}

export const BookReservationModal: React.FC<BookReservationModalProps> = ({
  isOpen,
  onClose,
  resource,
}) => {
  const { user, accessProfile } = useAuth();
  const [studentName, setStudentName] = useState(() => {
    return accessProfile?.displayName || user?.displayName || '';
  });
  const [studentId, setStudentId] = useState(() => {
    return user?.uid || accessProfile?.email?.split('@')[0] || '';
  });
  const [combination, setCombination] = useState(resource?.combinations?.[0] || 'Senior 4');
  const [pickupDay, setPickupDay] = useState('Tomorrow (After 4:00 PM)');
  const [completedReservation, setCompletedReservation] = useState<BookReservation | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentId.trim()) {
      toast.error('Please enter your full name and student/reader ID.');
      return;
    }

    const res = createReservation(
      {
        resourceId: resource.id,
        resourceTitle: resource.title,
        shelfLocation: resource.physicalLocation,
        studentName,
        studentId,
        combination,
        pickupDeadline: `${pickupDay} · Main Library Circulation Desk`,
      },
      user?.uid
    );

    setCompletedReservation(res);
    toast.success(`Reservation confirmed for ${resource.title}!`);
  };

  const handleResetAndClose = () => {
    setCompletedReservation(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-900">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#009d83]/20 text-[#009d83]">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <div className="font-bold text-sm sm:text-base">Reserve Physical Library Copy</div>
              <div className="text-[11px] text-slate-300">NSS Campus Circulation Desk Pickup</div>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 sm:p-6 space-y-5 bg-[#f8fafc]">
          
          {/* Target Resource Summary */}
          <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2">
            <div className="text-xs font-bold text-slate-900 line-clamp-1">{resource.title}</div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="flex items-center gap-1 text-[#009d83] font-semibold">
                <MapPin className="h-3.5 w-3.5" />
                {resource.physicalLocation}
              </span>
              <span>•</span>
              <Badge variant="outline" className="bg-[#009d83]/10 text-[#009d83] border-[#009d83]/20 text-[10px]">
                {resource.availableCopies} of {resource.totalCopies} Available
              </Badge>
            </div>
          </div>

          {!completedReservation ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Student Full Name</label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#009d83] text-slate-900"
                  placeholder="e.g. Gilbert Tuyambaze"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Student Registration No.</label>
                  <input
                    type="text"
                    required
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#009d83] text-slate-900"
                    placeholder="e.g. NSS/2026/0412"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Class & Combination</label>
                  <input
                    type="text"
                    value={combination}
                    onChange={(e) => setCombination(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#009d83] text-slate-900"
                    placeholder="e.g. PCM (Senior 5)"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Preferred Pickup Time</label>
                <select
                  value={pickupDay}
                  onChange={(e) => setPickupDay(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#009d83] text-slate-900"
                >
                  <option value="Today (Prep Period 4:30 PM - 6:00 PM)">Today (Evening Prep 4:30 PM - 6:00 PM)</option>
                  <option value="Tomorrow Morning (7:30 AM - 8:00 AM)">Tomorrow Morning (7:30 AM - 8:00 AM)</option>
                  <option value="Tomorrow (After 4:00 PM)">Tomorrow Afternoon (4:00 PM - 6:00 PM)</option>
                  <option value="Saturday Study Hours (9:00 AM - 1:00 PM)">Saturday Study Hours (9:00 AM - 1:00 PM)</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-800 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#009d83]" />
                  <span>NSS Library Borrowing Policy:</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Physical books are reserved for 48 hours for pickup. Standard loan duration is 14 days with option
                  to renew online. Please present your student ID badge at the circulation counter.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={handleResetAndClose} className="text-xs">
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#009d83] hover:bg-[#008972] text-white font-semibold text-xs px-5">
                  Confirm Reservation
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 py-2 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#009d83]/15 text-[#009d83] mx-auto">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">Reservation Confirmed!</h3>
                <p className="text-xs text-slate-500">
                  Your book has been set aside at the Nyagatare Secondary School circulation desk.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200 text-left text-xs space-y-2 font-mono">
                <div className="flex justify-between border-b pb-1.5 border-slate-100">
                  <span className="text-slate-500 font-sans">Reservation ID:</span>
                  <span className="font-bold text-slate-900">{completedReservation.id}</span>
                </div>
                <div className="flex justify-between border-b pb-1.5 border-slate-100">
                  <span className="text-slate-500 font-sans">Borrower:</span>
                  <span className="font-bold text-slate-900">{completedReservation.studentName} ({completedReservation.studentId})</span>
                </div>
                <div className="flex justify-between border-b pb-1.5 border-slate-100">
                  <span className="text-slate-500 font-sans">Physical Shelf:</span>
                  <span className="font-bold text-[#009d83]">{completedReservation.shelfLocation}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">Pickup Schedule:</span>
                  <span className="font-bold text-slate-900">{completedReservation.pickupDeadline}</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 pt-2">
                <Button
                  onClick={() => {
                    toast.success('Reservation slip downloaded');
                    handleResetAndClose();
                  }}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs flex items-center gap-1.5"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Done & Close</span>
                </Button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default BookReservationModal;
