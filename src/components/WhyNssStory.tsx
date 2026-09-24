import { useState, useRef, useEffect } from 'react';
import {
  CheckCircle2,
  Cpu,
  GraduationCap,
  Shield,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Maximize2,
  ExternalLink,
  Video,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { ScrollReveal } from './ScrollReveal';

interface StoryPillar {
  id: string;
  title: string;
  tagline: string;
  description: string;
  points: string[];
  mediaType: 'video' | 'image';
  videoUrl?: string;
  image?: string;
  imageAlt: string;
  metric: { value: string; label: string };
  badge: string;
  icon: typeof GraduationCap;
  spotlightTag: string;
  spotlightTitle: string;
  spotlightDescription: string;
  partnerLink?: {
    name: string;
    url: string;
  };
}

const pillars: StoryPillar[] = [
  {
    id: 'academic',
    title: 'Academic Rigor & Mastery',
    tagline: 'Cultivating analytical minds ready for higher education',
    description:
      'Our curriculum bridges foundational theory with deep practical understanding. Through structured mentoring, interactive roundtables, diagnostic assessments, and dedicated science tutoring, every learner reaches their potential.',
    points: [
      'Comprehensive preparation for national examinations',
      'Advanced Mathematics, Physics, Chemistry & Biology combinations',
      'Daily supervised revision, iRead literacy roundtables, and academic diagnostic clinics',
    ],
    mediaType: 'video',
    videoUrl:
      '/video/My%20roundtable%20inspired%20me%20to%20make%20a%20choice%20of%20being%20confident%20so%20I%20can%20try%20the%20abilities%20I%20have.mp4',
    image: '/images/slider1.jpg',
    imageAlt: 'NSS student sharing his iRead roundtable experience on school grounds',
    metric: { value: '100%', label: 'National Exam Success' },
    badge: 'National Distinction',
    icon: GraduationCap,
    spotlightTag: 'Campus Spotlight • iRead Partner',
    spotlightTitle: '“My roundtable inspired me to make a choice of being confident so I can try the abilities I have.”',
    spotlightDescription:
      'Nyagatare Secondary School student interviewed on our school grounds sharing his transformative journey through the iRead program.',
    partnerLink: {
      name: 'iRead Education (iread.education)',
      url: 'https://iread.education/',
    },
  },
  {
    id: 'stem',
    title: 'STEM & Digital Mindset',
    tagline: 'Practical laboratory experiments and digital innovation',
    description:
      'We empower learners with hands-on exposure to science equipment, coding, and technology. Students do not just read about science—they construct, experiment, and solve real-world problems.',
    points: [
      'Equipped Physics, Chemistry, and Biology laboratories',
      'Computer laboratory for digital literacy, programming, and research',
      'Student innovation projects, robotics, and regional science exhibitions',
    ],
    mediaType: 'video',
    videoUrl: '/video/awarding.mp4',
    image: '/images/Lab.jpg',
    imageAlt: 'NSS Science Laboratory and STEM practical experiment facilities',
    metric: { value: '4+', label: 'Equipped Science Labs' },
    badge: 'Innovation Focused',
    icon: Cpu,
    spotlightTag: 'Science & Innovation',
    spotlightTitle: 'Hands-on Experimental Laboratories',
    spotlightDescription: 'Modern laboratory facilities fostering practical STEM exploration.',
  },
  {
    id: 'character',
    title: 'Discipline & Character Formation',
    tagline: 'Forming responsible, ethical, and self-driven young citizens',
    description:
      'Character is the foundation of scholarship. Through school values, structured student guidance, and ethical mentorship, NSS fosters punctuality, integrity, and mutual respect.',
    points: [
      'Structured daily routine balancing study, recreation, and reflection',
      'Dedicated guidance counselors, Animators, and student welfare leaders',
      'Zero-tolerance policy on indiscipline paired with restorative mentorship',
    ],
    mediaType: 'image',
    image: '/images/student.webp',
    imageAlt: 'Nyagatare Secondary School community demonstrating discipline and teamwork on campus',
    metric: { value: '100%', label: 'Values-Led Environment' },
    badge: 'Integrity First',
    icon: Shield,
    spotlightTag: 'Student Mentorship',
    spotlightTitle: 'Values-Led Academic Community',
    spotlightDescription: 'Structured guidance, integrity, and ethical leadership in every classroom.',
  },
  {
    id: 'leadership',
    title: 'Leadership & Community Service',
    tagline: 'Nurturing the future leaders of Rwanda and the region',
    description:
      'Leadership is learned through action. Students take active roles in school governance, peer mentorship, debate societies, community outreach, and regional civic initiatives.',
    points: [
      'Democratic student leadership council and prefectural governance',
      'Active Debate, Environment, Rotary Interact, and Cultural clubs',
      'Community service initiatives across Nyagatare District',
    ],
    mediaType: 'image',
    image: '/images/leader.png',
    imageAlt: 'Student leadership assembly and community activities at NSS',
    metric: { value: '12+', label: 'Active Student Clubs' },
    badge: 'Civic Excellence',
    icon: Users,
    spotlightTag: 'Leadership & Service',
    spotlightTitle: 'Empowering Future Leaders',
    spotlightDescription: 'Democratic student councils, active clubs, and regional community outreach.',
  },
];

export function WhyNssStory() {
  const [activeTab, setActiveTab] = useState<string>('academic');
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);

  const activePillar = pillars.find((p) => p.id === activeTab) || pillars[0];
  const IconComponent = activePillar.icon;

  useEffect(() => {
    if (activePillar.mediaType === 'video' && videoRef.current) {
      videoRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        // Autoplay policy fallback
      });
    }
  }, [activeTab]);

  const toggleMute = () => {
    if (videoRef.current) {
      const nextMuted = !isMuted;
      videoRef.current.muted = nextMuted;
      setIsMuted(nextMuted);
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const toggleFullscreen = () => {
    if (videoContainerRef.current) {
      if (!document.fullscreenElement) {
        videoContainerRef.current.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    }
  };

  return (
    <section id="about" className="py-24 bg-[#f8fafc] border-b border-slate-200/60 relative overflow-hidden">
      {/* Subtle background ambient soft lighting */}
      <div className="absolute top-0 right-1/3 w-96 h-96 bg-emerald-50/60 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header with ScrollReveal */}
        <ScrollReveal animation="fade-up" className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#059669] shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
            The NSS Distinction
          </div>
          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900">
            Academic strength with a <span className="text-[#059669]">technology</span> & <span className="text-[#F59E0B]">innovation</span> mindset
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Explore the four foundational pillars that define the Nyagatare Secondary School experience for every student.
          </p>
        </ScrollReveal>

        {/* Interactive Pillar Selector Tabs */}
        <ScrollReveal animation="fade-up" delay={150}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-12">
            {pillars.map((pillar) => {
              const PillarIcon = pillar.icon;
              const isSelected = pillar.id === activeTab;
              return (
                <button
                  key={pillar.id}
                  onClick={() => setActiveTab(pillar.id)}
                  className={`flex flex-col items-center sm:items-start p-4 md:p-5 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? 'border-[#059669] bg-white shadow-md ring-2 ring-[#059669]/20 translate-y-[-2px]'
                      : 'border-slate-200/80 bg-white/70 hover:bg-white hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl mb-3 ${
                      isSelected ? 'bg-[#059669] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <PillarIcon className="h-5 w-5" />
                  </div>
                  <div className="font-bold text-slate-900 text-sm md:text-base flex items-center gap-1.5">
                    {pillar.title.split('&')[0]}
                    {pillar.mediaType === 'video' && (
                      <span className="inline-flex items-center rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        <Video className="mr-0.5 h-3 w-3" /> Video
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 line-clamp-1">{pillar.tagline}</div>
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Dynamic Storytelling Display Card */}
        <ScrollReveal animation="zoom-in" delay={250}>
          <div className="rounded-3xl border border-slate-200/90 bg-white shadow-xl overflow-hidden ring-1 ring-slate-900/5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
              {/* Story Content Left */}
              <div className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200/60 px-3 py-1 text-xs font-semibold text-[#059669] mb-4">
                    <IconComponent className="h-4 w-4 text-[#F59E0B]" />
                    {activePillar.badge}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    {activePillar.title}
                  </h3>
                  <p className="mt-2 text-base font-bold text-[#059669]">{activePillar.tagline}</p>
                  <p className="mt-4 text-slate-600 leading-relaxed text-sm sm:text-base">{activePillar.description}</p>

                  <div className="mt-6 space-y-3">
                    {activePillar.points.map((point, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-[#059669] shrink-0 mt-0.5" />
                        <span className="text-sm font-medium text-slate-700">{point}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-3xl font-black text-[#059669] font-mono tracking-tight">
                      {activePillar.metric.value}
                    </div>
                    <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{activePillar.metric.label}</div>
                  </div>
                  <div className="flex gap-3">
                    <Button asChild className="bg-[#00E575] hover:bg-[#00c966] text-slate-950 font-bold rounded-full px-6 shadow-sm">
                      <Link to="/enroll">Apply to NSS</Link>
                    </Button>
                    <Button asChild variant="outline" className="border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold rounded-full">
                      <a href="#academics">Explore Programs</a>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Visual Preview Right (Video / Image with audio control & iRead Spotlight) */}
              <div
                ref={videoContainerRef}
                className="lg:col-span-5 relative min-h-[360px] sm:min-h-[420px] lg:min-h-[490px] bg-slate-950 overflow-hidden flex flex-col justify-between group"
              >
                {activePillar.mediaType === 'video' ? (
                  <>
                    <video
                      key={activePillar.videoUrl}
                      ref={videoRef}
                      autoPlay
                      loop
                      muted={isMuted}
                      playsInline
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      className="absolute inset-0 w-full h-full object-cover"
                    >
                      <source
                        src={activePillar.videoUrl}
                        type="video/mp4"
                      />
                      <source
                        src="/video/iread-student-spotlight.mp4"
                        type="video/mp4"
                      />
                      Your browser does not support HTML5 video.
                    </video>

                    {/* Top Floating Controls Bar */}
                    <div className="relative z-20 flex items-center justify-between p-4">
                      {/* Play/Pause Button */}
                      <button
                        type="button"
                        onClick={togglePlay}
                        title={isPlaying ? 'Pause video' : 'Play video'}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/80 text-white backdrop-blur-md border border-white/20 shadow-md hover:bg-slate-900 hover:scale-105 transition-all cursor-pointer"
                      >
                        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                      </button>

                      {/* Right Controls: Sound Toggle & Fullscreen */}
                      <div className="flex items-center gap-2">
                        {/* Audio On/Off Toggle Button */}
                        <button
                          type="button"
                          onClick={toggleMute}
                          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur-md border transition-all cursor-pointer ${
                            isMuted
                              ? 'bg-slate-900/85 border-amber-400/40 hover:bg-slate-900 hover:border-amber-400 text-amber-200'
                              : 'bg-emerald-600/90 border-emerald-400/60 hover:bg-emerald-600 text-white shadow-emerald-950/40'
                          }`}
                        >
                          {isMuted ? (
                            <>
                              <VolumeX className="h-4 w-4 text-amber-300 animate-pulse" />
                              <span>Sound Off (Click to turn sound on)</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-4 w-4 text-emerald-200" />
                              <span>Sound On</span>
                            </>
                          )}
                        </button>

                        {/* Fullscreen Button */}
                        <button
                          type="button"
                          onClick={toggleFullscreen}
                          title="Fullscreen"
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/80 text-white backdrop-blur-md border border-white/20 shadow-md hover:bg-slate-900 hover:scale-105 transition-all cursor-pointer"
                        >
                          <Maximize2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <img
                      src={activePillar.image}
                      alt={activePillar.imageAlt}
                      className="absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = '/images/slider1.jpg';
                      }}
                    />
                    <div className="relative z-10 p-4" />
                  </>
                )}

                {/* Dark Gradient Overlay for Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/40 to-transparent pointer-events-none" />

                {/* Bottom Story & iRead Partner Information Overlay */}
                <div className="relative z-20 p-6 text-white space-y-2">
                  <div className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/20 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-300 border border-emerald-400/30 backdrop-blur-md">
                    <Sparkles className="h-3 w-3 text-amber-400" />
                    {activePillar.spotlightTag}
                  </div>

                  <div className="text-sm sm:text-base font-bold text-white leading-snug drop-shadow-sm">
                    {activePillar.spotlightTitle}
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-3">
                    {activePillar.spotlightDescription}
                  </p>

                  {activePillar.partnerLink && (
                    <div className="pt-1 flex items-center gap-3">
                      <a
                        href={activePillar.partnerLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors underline decoration-emerald-500/40 underline-offset-2"
                      >
                        Visit {activePillar.partnerLink.name}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

export default WhyNssStory;
