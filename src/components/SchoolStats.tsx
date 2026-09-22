import { useEffect, useRef, useState } from 'react';
import { Award, BookOpen, GraduationCap, Users } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

interface StatItem {
  id: string;
  value: number;
  suffix: string;
  prefix?: string;
  label: string;
  subtext: string;
  icon: typeof GraduationCap;
}

const stats: StatItem[] = [
  {
    id: 'years',
    value: 25,
    suffix: '+',
    label: 'Years of Excellence',
    subtext: 'Serving Rwanda since establishment',
    icon: Award,
  },
  {
    id: 'students',
    value: 1200,
    suffix: '+',
    label: 'Enrolled Learners',
    subtext: 'Nurtured across sciences & arts',
    icon: Users,
  },
  {
    id: 'faculty',
    value: 48,
    suffix: '+',
    label: 'Dedicated Educators',
    subtext: 'Qualified teachers & lab instructors',
    icon: BookOpen,
  },
  {
    id: 'pass-rate',
    value: 100,
    suffix: '%',
    label: 'National Exam Pass Rate',
    subtext: 'Consistent high division achievements',
    icon: GraduationCap,
  },
];

export function SchoolStats() {
  const [hasAnimated, setHasAnimated] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [counts, setCounts] = useState<{ [key: string]: number }>({
    years: 0,
    students: 0,
    faculty: 0,
    'pass-rate': 0,
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);

          stats.forEach((stat) => {
            const duration = 1600; // ms
            const steps = 40;
            const stepTime = duration / steps;
            const increment = stat.value / steps;
            let current = 0;

            const timer = setInterval(() => {
              current += increment;
              if (current >= stat.value) {
                setCounts((prev) => ({ ...prev, [stat.id]: stat.value }));
                clearInterval(timer);
              } else {
                setCounts((prev) => ({ ...prev, [stat.id]: Math.floor(current) }));
              }
            }, stepTime);
          });
        }
      },
      { threshold: 0.2 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [hasAnimated]);

  return (
    <section className="relative z-20 -mt-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ScrollReveal animation="fade-up" delay={150}>
        <div
          ref={containerRef}
          className="rounded-3xl border border-slate-200/80 bg-white/95 p-6 md:p-8 shadow-xl backdrop-blur-xl transition-all duration-300 hover:shadow-2xl"
        >
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
            {stats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <div
                  key={stat.id}
                  className={`flex items-center gap-4 ${index > 0 ? 'pt-4 sm:pt-0 sm:pl-6' : ''}`}
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-transform duration-300 hover:scale-110">
                    <IconComponent className="h-7 w-7" />
                  </div>
                  <div>
                    <div className="flex items-baseline text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
                      {stat.prefix}
                      {hasAnimated ? counts[stat.id] : 0}
                      <span className="text-blue-600">{stat.suffix}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-800">{stat.label}</div>
                    <div className="text-xs text-slate-500">{stat.subtext}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

export default SchoolStats;
