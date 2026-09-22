import Header from '@/components/Header';
import Hero from '@/components/Hero';
import WhyNssStory from '@/components/WhyNssStory';
import AcademicExplorer from '@/components/AcademicExplorer';
import StemBentoGrid from '@/components/StemBentoGrid';
import CampusMapExperience from '@/components/CampusMapExperience';
import StudentLifeCarousel from '@/components/StudentLifeCarousel';
import NewsSection from '@/components/NewsSection';
import Events from '@/components/Events';
import AdmissionsJourney from '@/components/AdmissionsJourney';
import Testimonials from '@/components/Testimonials';
import FaqSection from '@/components/FaqSection';
import Footer from '@/components/Footer';
import Seo from '@/components/Seo';
import SkipNavigation from '@/components/SkipNavigation';
import ScrollProgress from '@/components/ScrollProgress';
import GsapScrollSection from '@/components/GsapScrollSection';
import { AnalyticsSectionTracker } from '@/components/AnalyticsSectionTracker';

export default function Index() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-emerald-600 selection:text-white">
      <ScrollProgress />
      <AnalyticsSectionTracker ids={['hero', 'about', 'academics', 'stem-innovation', 'campus-map', 'events', 'admissions', 'testimonials', 'contact']} />
      <SkipNavigation />
      <Seo
        title="Nyagatare Secondary School | Academic Excellence & STEM Leadership in Rwanda"
        description="Nyagatare Secondary School is a premier Rwandan secondary school with academic rigor, practical STEM laboratories, digital school systems, and an interactive satellite campus map in Nyagatare."
        path="/"
        keywords={[
          'Nyagatare Secondary School Rwanda',
          'Nyagatare SS',
          'Nyagatare S.S.',
          'secondary school in Nyagatare District',
          'best high school in Nyagatare',
          'best STEM schools in Rwanda',
          'Nyagatare school admissions',
          'how can a student get placed at Nyagatare Secondary School',
          'Rwanda secondary school science combination',
          'school at Nyagatare',
          'school where they send my kid during national examination',
          'Nyagatare Secondary School phone number',
          'headteacher of Nyagatare Secondary School',
          'NSS campus map',
          'Nyagatare Secondary School satellite map',
          'nsheke school',
          'musheke school',
        ]}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'EducationalOrganization',
          name: 'Nyagatare Secondary School',
          alternateName: 'NSS Rwanda',
          url: 'https://nyagatare-secondary-school.vercel.app/',
          logo: 'https://nyagatare-secondary-school.vercel.app/images/nss-logo.jpg',
          description:
            'Nyagatare Secondary School provides high-caliber secondary education, science and mathematics combinations, modern laboratory experiments, student character formation, and digital student portal access.',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Nyagatare District',
            addressRegion: 'Eastern Province',
            addressCountry: 'RW',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: -1.271361,
            longitude: 30.3424606,
          },
          telephone: '+250785972954',
          email: 'nshekschool@yahoo.com',
          areaServed: ['Nyagatare District', 'Eastern Province', 'Rwanda'],
        }}
      />
      <Header />
      <main id="main-content" className="pt-0">
        {/* 1. Hero Section (full viewport with seamless top overlay header) */}
        <div id="hero"><Hero /></div>

        {/* 2. Why NSS Interactive Storytelling */}
        <WhyNssStory />

        {/* 4. Academic Explorer & Curriculum Deep-Dive (Blueprint § 17) */}
        <GsapScrollSection>
          <AcademicExplorer />
        </GsapScrollSection>

        {/* 5. Signature STEM & Student Innovation Bento Grid (Blueprint §§ 18, 19, 54) */}
        <GsapScrollSection variant="scale">
          <StemBentoGrid />
        </GsapScrollSection>

        {/* 6. Campus Experience & Interactive Blueprint Map (Blueprint §§ 20, 21) */}
        <GsapScrollSection>
          <CampusMapExperience />
        </GsapScrollSection>

        {/* 7. Student Life & Co-Curricular Clubs (Blueprint § 22) */}
        <StudentLifeCarousel />

        {/* 8. News & School Announcements (Blueprint § 24) */}
        <NewsSection />

        {/* 9. Upcoming Events with Live Countdown & Add-to-Calendar (Blueprint § 23) */}
        <Events />

        {/* 10. 5-Step Admissions Conversion Funnel (Blueprint §§ 25, 26) */}
        <GsapScrollSection variant="scale">
          <AdmissionsJourney />
        </GsapScrollSection>

        {/* 11. Student & Alumni Testimonials (Blueprint § 51) */}
        <Testimonials />

        {/* 12. Parent Q&A to capture high-intent school search queries */}
        <FaqSection compact />
      </main>

      {/* 12. Institutional 4-Column Footer (Blueprint § 50) */}
      <Footer />
    </div>
  );
}
