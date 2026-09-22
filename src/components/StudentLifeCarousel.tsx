import { useState } from 'react';
import { ChevronLeft, ChevronRight, HeartHandshake, Mic, Palette, Sparkles, Trophy, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollReveal, ScrollRevealContainer } from './ScrollReveal';

interface ClubActivity {
  id: string;
  title: string;
  category: string;
  description: string;
  schedule: string;
  achievements: string;
  image: string;
  icon: typeof Trophy;
}

const activities: ClubActivity[] = [
  {
    id: 'sports',
    title: 'Football & Athletics Teams',
    category: 'Sports & Athletics',
    description:
      'Inter-school football, volleyball, and track athletics fostering team discipline, physical stamina, and school pride across Rwanda.',
    schedule: 'Tuesday & Thursday afternoons',
    achievements: 'Eastern Province Secondary School Championship Finalists',
    image: '/images/team.jpg',
    icon: Trophy,
  },
  {
    id: 'debate',
    title: 'Debate & Public Speaking Society',
    category: 'Communication',
    description:
      'Training students in parliamentary debate, argumentation, critical inquiry, and competitive oratory in English and French.',
    schedule: 'Wednesday evenings',
    achievements: 'National Inter-School Debate Tournament Quarter-Finalists',
    image: '/images/debate.jpeg',
    icon: Mic,
  },
  {
    id: 'robotics',
    title: 'NSS Robotics & Tech Innovators',
    category: 'STEM Innovation',
    description:
      'Designing embedded electronics, automated school utilities, and software prototypes for regional science exhibitions.',
    schedule: 'Friday afternoons & Saturdays',
    achievements: 'Creators of the Automated School Bell & Weather Station',
    image: '/images/ffl.jpeg',
    icon: Sparkles,
  },
  {
    id: 'community',
    title: 'Umuganda & Community Outreach',
    category: 'Civic Service',
    description:
      'Active student participation in community service, environmental tree planting, and peer tutoring for local primary schools in Nyagatare.',
    schedule: 'Monthly community action weekends',
    achievements: 'Planted over 1,500 trees in the Nyagatare district green belt',
    image: '/images/umuganda.jpeg',
    icon: HeartHandshake,
  },
  {
    id: 'culture',
    title: 'Traditional Dance & Arts Troupe',
    category: 'Arts & Heritage',
    description:
      'Celebrating Rwandan cultural heritage, traditional music, poetry, and creative arts during national celebrations and festivals.',
    schedule: 'Weekend rehearsals',
    achievements: 'Featured performances at regional cultural festivals',
    image: '/images/dance.jpg',
    icon: Palette,
  },
];

export function StudentLifeCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? activities.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === activities.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="py-24 bg-[#f1f5f9]/70 border-b border-slate-200/70 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal animation="fade-up" className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-emerald-800 shadow-2xs">
              <Users className="h-3.5 w-3.5 text-emerald-600" />
              Student Life & Clubs
            </div>
            <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900">
              Beyond the classroom
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              NSS offers a vibrant co-curricular experience designed to build physical wellness, creativity, character, and lifelong leadership.
            </p>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={prevSlide}
              className="rounded-full border-slate-300 h-11 w-11 hover:bg-slate-100"
              aria-label="Previous club"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={nextSlide}
              className="rounded-full border-slate-300 h-11 w-11 hover:bg-slate-100"
              aria-label="Next club"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </ScrollReveal>

        {/* Carousel Viewport with Staggered ScrollReveal */}
        <ScrollRevealContainer animation="fade-up" stagger={120} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activities.map((item, idx) => {
            const Icon = item.icon;
            const isHighlighted = idx === currentIndex;
            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-3xl border transition-all duration-300 overflow-hidden ${
                  isHighlighted
                    ? 'border-emerald-500 bg-white shadow-xl ring-2 ring-emerald-500/20'
                    : 'border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-md'
                }`}
              >
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.src = '/images/slider1.jpg';
                    }}
                  />
                  <div className="absolute top-4 left-4">
                    <span className="rounded-full bg-slate-950/80 backdrop-blur-md px-3 py-1 text-xs font-bold text-white">
                      {item.category}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-emerald-700 mb-2">
                      <Icon className="h-4 w-4" />
                      <span className="text-xs font-semibold">{item.schedule}</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed mb-4">{item.description}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">Distinction: </span>
                    {item.achievements}
                  </div>
                </div>
              </div>
            );
          })}
        </ScrollRevealContainer>
      </div>
    </section>
  );
}

export default StudentLifeCarousel;
