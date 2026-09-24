import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  BookOpen,
  Facebook,
  Instagram,
  LogIn,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Twitter,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createNewsletterSubscriber } from '@/services/firestoreService';
import { sendNewsletterWelcomeEmail } from '@/lib/communityEmail';
import { ScrollReveal } from './ScrollReveal';

interface FooterProps {
  variant?: 'default' | 'system';
}

export function Footer({ variant = 'default' }: FooterProps) {
  const [subscriberEmail, setSubscriberEmail] = useState('');
  const [subscriberMessage, setSubscriberMessage] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async () => {
    if (!subscriberEmail || !subscriberEmail.includes('@')) {
      setSubscriberMessage('Please enter a valid email address.');
      return;
    }

    setSubscribing(true);
    setSubscriberMessage('');

    try {
      const result = await createNewsletterSubscriber({ email: subscriberEmail, source: 'footer' });
      if (result.shouldSendWelcome) void sendNewsletterWelcomeEmail(result.subscriber.email);
      setSubscriberMessage(
        result.duplicate
          ? 'You are already subscribed for school notifications.'
          : 'Thank you! You are now subscribed to NSS official updates.'
      );
      setSubscriberEmail('');
    } catch (error) {
      setSubscriberMessage(error instanceof Error ? error.message : 'Failed to subscribe right now.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer id="contact" className="bg-slate-50 text-slate-900 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <ScrollReveal animation="fade-up">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 mb-16">
            {/* Col 1: Identity & Motto */}
            <div className="lg:col-span-4">
              <Link to="/" className="flex items-center space-x-3 mb-6 group">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white border border-slate-200 p-1 shadow-sm transition-transform group-hover:scale-105">
                  <img
                    src="/images/nss-logo.jpg"
                    alt="Nyagatare Secondary School logo"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600">
                    Republic of Rwanda
                  </div>
                  <div className="text-lg font-extrabold text-slate-900 tracking-tight leading-snug">
                    NYAGATARE SECONDARY SCHOOL
                  </div>
                </div>
              </Link>

              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                A premier Rwandan secondary institution dedicated to academic rigor, practical STEM innovation, student discipline, and digital school excellence in Eastern Province.
              </p>

              <div className="inline-flex items-center gap-2 rounded-xl bg-blue-50 border border-blue-200/80 px-3.5 py-2 text-xs font-bold text-blue-700 mb-6 shadow-xs">
                <Sparkles className="h-4 w-4 text-blue-600" />
                Motto: Excellence • Discipline • Service
              </div>

              <div className="flex space-x-3">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="NSS Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-white hover:bg-blue-600 hover:border-blue-600 shadow-xs transition-colors"
                >
                  <Facebook size={16} />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="NSS Twitter"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-white hover:bg-sky-500 hover:border-sky-500 shadow-xs transition-colors"
                >
                  <Twitter size={16} />
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="NSS Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-white hover:bg-pink-600 hover:border-pink-600 shadow-xs transition-colors"
                >
                  <Instagram size={16} />
                </a>
              </div>
            </div>

            {/* Col 2: Academic & School Links */}
            <div className="lg:col-span-2 sm:col-span-1">
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-4">
                Academic Wings
              </h4>
              <ul className="space-y-2.5 text-sm font-medium text-slate-600">
                <li>
                  <a href="/#academics" className="hover:text-blue-600 transition-colors">
                    Science & Math
                  </a>
                </li>
                <li>
                  <a href="/#stem-innovation" className="hover:text-blue-600 transition-colors">
                    STEM & Robotics Lab
                  </a>
                </li>
                <li>
                  <a href="/#campus-map" className="hover:text-blue-600 transition-colors">
                    Campus Blueprint
                  </a>
                </li>
                <li>
                  <Link to="/library" className="text-[#009d83] hover:underline font-bold flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>NSS Digital Library</span>
                  </Link>
                </li>
                <li>
                  <Link to="/events" className="hover:text-blue-600 transition-colors">
                    School Calendar
                  </Link>
                </li>
                <li>
                  <Link to="/board-members" className="hover:text-blue-600 transition-colors">
                    School Governance
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Admissions & Digital Systems */}
            <div className="lg:col-span-3 sm:col-span-1">
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-4">
                Admissions & Portal
              </h4>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li>
                  <Link to="/enroll" className="text-blue-600 hover:underline font-bold flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    Online Application Form
                  </Link>
                </li>
                <li>
                  <Link to="/applicant-portal" className="font-medium hover:text-blue-600 transition-colors">
                    Applicant Tracking Portal
                  </Link>
                </li>
                <li>
                  <Link to="/testimonials" className="font-medium hover:text-blue-600 transition-colors">
                    Student Testimonials
                  </Link>
                </li>
                <li>
                  <Link to="/feedback" className="font-medium hover:text-blue-600 transition-colors">
                    Share Feedback
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="font-medium hover:text-blue-600 transition-colors flex items-center gap-1.5">
                    <LogIn className="h-3.5 w-3.5" />
                    NSS Digital System Login
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="font-medium hover:text-blue-600 transition-colors">
                    News &amp; Announcements
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 4: Location & Contacts */}
            <div className="lg:col-span-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-4">
                Contact & Location
              </h4>
              <div className="space-y-3 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                  <span>Nyagatare District, Eastern Province, Rwanda</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-emerald-600 shrink-0" />
                  <a href="tel:+250785972954" className="hover:text-slate-900 font-medium transition-colors">
                    +250 785 972 954
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-blue-600 shrink-0" />
                  <a href="mailto:nshekschool@yahoo.com" className="hover:text-slate-900 font-medium transition-colors">
                    nshekschool@yahoo.com
                  </a>
                </div>
              </div>

              <div className="mt-6">
                <Button asChild size="sm" className="w-full bg-[#009d83] hover:bg-[#008972] text-white font-bold rounded-xl shadow-sm transition-all">
                  <Link to="/library">
                    <BookOpen className="mr-2 h-4 w-4" />
                    Library Sign In / Register
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline" className="mt-2 w-full border-slate-200 bg-white text-slate-700 hover:border-nss-blue hover:text-nss-blue font-bold rounded-xl shadow-sm transition-all">
                  <Link to="/login">
                    <LogIn className="mr-2 h-4 w-4" />
                    Access Staff / Student ERP
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Newsletter Subscription Banner */}
        <ScrollReveal animation="fade-up" delay={150}>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm mb-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <h4 className="text-lg font-bold text-slate-900">Subscribe to NSS Official Updates</h4>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Receive announcements on admissions deadlines, term examination dates, and science fairs.
                </p>
              </div>
              <div className="w-full lg:max-w-md">
                <div className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="Enter email address..."
                    value={subscriberEmail}
                    onChange={(e) => setSubscriberEmail(e.target.value)}
                    className="bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 rounded-xl text-xs h-10 focus:bg-white"
                  />
                  <Button
                    onClick={handleSubscribe}
                    disabled={subscribing}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shrink-0 rounded-xl px-4 shadow-sm"
                  >
                    {subscribing ? 'Subscribing...' : 'Subscribe'}
                  </Button>
                </div>
                {subscriberMessage && (
                  <p className="mt-2 text-xs font-semibold text-blue-700">{subscriberMessage}</p>
                )}
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Bottom Sub-Footer & Credits */}
        <div className="pt-8 border-t border-slate-200 flex flex-col lg:flex-row items-center justify-between gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>© 2026 Nyagatare Secondary School. All rights reserved.</span>
            <span aria-hidden="true">•</span>
            <Link to="/privacy" className="font-semibold text-slate-600 hover:text-emerald-700 hover:underline">Privacy & analytics</Link>
          </div>

          {/* Developer card — tasteful, integrated with footer style */}
          <Link
            to="/about-the-developer"
            aria-label="About the developer — Gilbert TUYAMBAZE"
            className="group inline-flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all"
          >
           <div
  className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#18114a] text-white font-black text-2xl mx-auto mb-5"
  aria-label="Gilbert Tuyambaze initials"
>
  <img
    src="https://tuyambaze-gilbert.vercel.app/images/gilbert-tuyambaze-dark.jpeg"
    alt="Gilbert Tuyambaze"
    className="h-full w-full object-cover"
  />
</div>
            <div className="text-left">
              <p className="text-[11px] font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">Designed &amp; Developed by Gilbert TUYAMBAZE</p>
              <p className="text-[10px] text-slate-400 mt-0.5">NSS Alumnus · About the platform →</p>
            </div>
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
