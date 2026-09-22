import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  Clock,
  MapPin,
  Timer,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { getEvents } from '@/services/firestoreService';
import { ScrollReveal, ScrollRevealContainer } from './ScrollReveal';

interface DisplayEvent {
  id: string;
  title: string;
  category: string;
  date: string;
  day: string;
  month: string;
  time: string;
  location: string;
  description: string;
  featured?: boolean;
}

const fallbackEvents: DisplayEvent[] = [
  {
    id: 'science-fair',
    title: 'Annual STEM & Innovation Fair 2026',
    category: 'Flagship Event',
    date: '2026-10-15',
    day: '15',
    month: 'OCT',
    time: '09:00 AM - 04:00 PM',
    location: 'Main Science Complex & ICT Hub',
    description:
      'Inter-school exhibition featuring student robotics, automated hardware prototypes, chemical experiments, and national guest speakers.',
    featured: true,
  },
  {
    id: 'open-house',
    title: 'Parent & Prospective Student Open Day',
    category: 'Admissions',
    date: '2026-10-22',
    day: '22',
    month: 'OCT',
    time: '02:00 PM - 05:30 PM',
    location: 'School Main Hall & Campus Grounds',
    description:
      'Guided facility tour, headmaster briefing, and admissions consultation for 2026/2027 prospective families.',
  },
  {
    id: 'debate-cup',
    title: 'Eastern Province Secondary School Debate Cup',
    category: 'Competition',
    date: '2026-11-05',
    day: '05',
    month: 'NOV',
    time: '10:00 AM - 03:00 PM',
    location: 'NSS Auditorium',
    description:
      'Championship debate tournament covering economics, sustainability, and technological transformation.',
  },
];

export function Events() {
  const [events, setEvents] = useState<DisplayEvent[]>(fallbackEvents);
  const [timeLeft, setTimeLeft] = useState({ days: 26, hours: 14, minutes: 30, seconds: 0 });

  useEffect(() => {
    getEvents()
      .then((items) => {
        if (items && items.length > 0) {
          const mapped: DisplayEvent[] = items.slice(0, 3).map((item) => {
            const dateObj = new Date(item.date);
            const monthStr = isNaN(dateObj.getTime())
              ? 'OCT'
              : dateObj.toLocaleString('en-US', { month: 'short' }).toUpperCase();
            const dayStr = isNaN(dateObj.getTime()) ? '15' : String(dateObj.getDate());
            return {
              id: item.id,
              title: item.title,
              category: item.category || 'School Event',
              date: item.date,
              day: dayStr,
              month: monthStr,
              time: item.time || '09:00 AM',
              location: item.location || 'NSS Campus',
              description: item.description,
              featured: item.featured,
            };
          });
          setEvents(mapped);
        }
      })
      .catch(() => {});
  }, []);

  // Live countdown ticker
  useEffect(() => {
    const targetDate = new Date('2026-10-15T09:00:00');
    const timer = setInterval(() => {
      const now = new Date();
      const diff = Math.max(0, targetDate.getTime() - now.getTime());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleAddToCalendar = (event: DisplayEvent) => {
    const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      `NSS Event: ${event.title}`
    )}&details=${encodeURIComponent(event.description)}&location=${encodeURIComponent(
      event.location
    )}&dates=20261015T090000Z/20261015T160000Z`;
    window.open(calendarUrl, '_blank');
  };

  return (
    <section id="events" className="py-24 bg-[#f1f5f9]/70 border-b border-slate-200/70 text-slate-900 relative overflow-hidden">
      {/* Background Subtle Gradient */}
      <div className="absolute -top-40 right-0 w-96 h-96 bg-emerald-50/60 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <ScrollReveal animation="fade-up" className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#059669] shadow-2xs">
              <Calendar className="h-3.5 w-3.5 text-[#F59E0B]" />
              School Calendar
            </div>
            <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900">
              Upcoming School <span className="text-[#059669]">Events</span> & <span className="text-[#F59E0B]">Activities</span>
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Join science exhibitions, academic seminars, and community celebrations that bring our school community together.
            </p>
          </div>

          <Button asChild variant="outline" className="border-slate-300 bg-white text-slate-800 hover:bg-slate-50 font-bold shadow-2xs w-fit rounded-full">
            <Link to="/events">
              View Full Calendar
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </ScrollReveal>

        {/* Featured Event Countdown Hero Banner */}
        <ScrollReveal animation="zoom-in" delay={150}>
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-md ring-1 ring-slate-900/5 mb-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#059669] mb-2">
                  <Timer className="h-4 w-4 text-[#F59E0B]" />
                  Next Major Campus Event
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
                  Annual STEM & Innovation Fair 2026
                </h3>
                <p className="text-sm font-medium text-slate-600 max-w-xl">
                  Oct 15, 2026 • Main Science Complex & ICT Hub • 9:00 AM – 4:00 PM
                </p>
              </div>

              {/* Live Countdown Clock */}
              <div className="flex items-center gap-3 sm:gap-4 text-center">
                <div className="flex flex-col items-center justify-center rounded-2xl bg-white border border-slate-200/80 h-16 w-16 sm:h-20 sm:w-20 shadow-xs">
                  <span className="text-xl sm:text-2xl font-extrabold text-[#059669] font-mono">
                    {timeLeft.days}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-slate-500">Days</span>
                </div>
                <div className="flex flex-col items-center justify-center rounded-2xl bg-white border border-slate-200/80 h-16 w-16 sm:h-20 sm:w-20 shadow-xs">
                  <span className="text-xl sm:text-2xl font-extrabold text-[#059669] font-mono">
                    {timeLeft.hours}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-slate-500">Hours</span>
                </div>
                <div className="flex flex-col items-center justify-center rounded-2xl bg-white border border-slate-200/80 h-16 w-16 sm:h-20 sm:w-20 shadow-xs">
                  <span className="text-xl sm:text-2xl font-extrabold text-[#059669] font-mono">
                    {timeLeft.minutes}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-slate-500">Mins</span>
                </div>
                <div className="flex flex-col items-center justify-center rounded-2xl bg-white border border-slate-200/80 h-16 w-16 sm:h-20 sm:w-20 shadow-xs">
                  <span className="text-xl sm:text-2xl font-extrabold text-[#F59E0B] font-mono">
                    {timeLeft.seconds}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-slate-500">Secs</span>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Event Cards Grid with Staggered ScrollReveal */}
        <ScrollRevealContainer animation="fade-up" stagger={120} className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {events.map((event) => (
            <Card
              key={event.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white text-slate-900 shadow-sm transition-all duration-300 hover:border-emerald-400 hover:shadow-md"
            >
              <CardHeader className="p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  {/* Date Badge */}
                  <div className="flex flex-col items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-center shrink-0">
                    <span className="text-xs font-extrabold text-[#059669]">{event.month}</span>
                    <span className="text-2xl font-extrabold text-slate-900 leading-tight">
                      {event.day}
                    </span>
                  </div>

                  <span className="rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700">
                    {event.category}
                  </span>
                </div>

                <CardTitle className="text-xl font-bold text-slate-900 line-clamp-2">
                  {event.title}
                </CardTitle>
              </CardHeader>

              <CardContent className="p-6 pt-0 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2 text-xs font-medium text-slate-600">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{event.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-rose-500 shrink-0" />
                    <span>{event.location}</span>
                  </div>
                  <p className="text-slate-600 text-sm mt-3 line-clamp-3 leading-relaxed">
                    {event.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleAddToCalendar(event)}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 p-0 flex items-center gap-1.5 cursor-pointer"
                  >
                    <CalendarPlus className="h-4 w-4" />
                    Add to Calendar
                  </Button>

                  <Button asChild size="sm" variant="outline" className="text-xs font-semibold border-slate-200 text-slate-700 hover:bg-slate-50 rounded-full">
                    <Link to="/events">Details</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </ScrollRevealContainer>
      </div>
    </section>
  );
}

export default Events;
