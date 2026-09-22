import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calendar, Clock, Newspaper } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { getContentPosts } from '@/services/firestoreService';
import { ScrollReveal, ScrollRevealContainer } from './ScrollReveal';

interface DisplayArticle {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  date: string;
  readTime: string;
  image: string;
}

const fallbackArticles: DisplayArticle[] = [
  {
    id: 'science-fair-2026',
    title: 'NSS Students Showcase Solar & Robotics Projects at Eastern Province Exhibition',
    category: 'Innovation',
    excerpt:
      'Learners from the NSS Tech Club presented practical automated school bell circuits and solar irrigation prototypes to district education leaders.',
    date: 'Sep 15, 2026',
    readTime: '3 min read',
    image: '/images/ffl.jpeg',
  },
  {
    id: 'admissions-announcement',
    title: '2026/2027 Academic Year Admissions Now Open on NSS Digital Portal',
    category: 'Admissions',
    excerpt:
      'Prospective students for Senior 1 and Senior 4 Science combinations can now submit applications online and track status via the applicant portal.',
    date: 'Sep 10, 2026',
    readTime: '2 min read',
    image: '/images/slider1.jpg',
  },
  {
    id: 'sports-victory',
    title: 'Nyagatare Secondary School Claims national Volleyball',
    category: 'Sports',
    excerpt:
      'Our school teams delivered stellar athletic performances across the inter-school tournament, securing qualification for the national finals.',
    date: 'Sep 02, 2026',
    readTime: '4 min read',
    image: '/images/winn.jpeg',
  },
];

export function NewsSection() {
  const [articles, setArticles] = useState<DisplayArticle[]>(fallbackArticles);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    getContentPosts()
      .then((posts) => {
        if (!posts || posts.length === 0) {
          return;
        }

        const formatted: DisplayArticle[] = posts
          .filter((post) => post.status === 'published')
          .slice(0, 3)
          .map((post) => {
            const media = post.media_gallery?.find((item) => item.type === 'image')
            const rawCategory = post.type === 'announcement' ? 'Announcements' : post.type === 'blog' ? 'School Blog' : 'School News'
            const bodyText = post.body?.replace(/\s+/g, ' ').trim() || post.excerpt || ''

            return {
              id: post.id,
              title: post.title,
              category: rawCategory,
              excerpt: post.excerpt || (bodyText ? `${bodyText.slice(0, 140)}${bodyText.length > 140 ? '…' : ''}` : 'Read the latest update from NSS.'),
              date: post.published_at ? new Date(post.published_at).toLocaleDateString() : 'Recent',
              readTime: '3 min read',
              image: media?.preview_url || media?.url || post.featured_image || '/images/slider1.jpg',
            }
          })

        if (formatted.length > 0) {
          setArticles(formatted)
        }
      })
      .catch(() => {
        // Keep the fallback content when the live feed is unavailable.
      });
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(articles.map((article) => article.category)))],
    [articles]
  );
  const filtered = selectedCategory === 'All' ? articles : articles.filter((article) => article.category === selectedCategory);

  return (
    <section className="py-24 bg-[#f8fafc] border-b border-slate-200/60 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal animation="fade-up" className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#059669] shadow-2xs">
              <Newspaper className="h-3.5 w-3.5 text-[#F59E0B]" />
              Latest Updates
            </div>
            <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900">
              News & School <span className="text-[#059669]">Announcements</span>
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Stay informed about academic milestones, campus events, and learner achievements at NSS.
            </p>
          </div>

          <Button asChild variant="outline" className="border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold w-fit rounded-full">
            <Link to="/blog">
              View All News Articles
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </ScrollReveal>

        {/* Category Pills */}
        <ScrollReveal animation="fade-up" delay={100} className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#059669] text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </ScrollReveal>

        {/* Articles Grid with Staggered ScrollReveal */}
        <ScrollRevealContainer animation="fade-up" stagger={120} className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-sm transition-all duration-300 hover:shadow-md hover:border-emerald-500/40 hover:-translate-y-1"
            >
              <div className="relative h-52 overflow-hidden bg-slate-100">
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
                  <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {item.readTime}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 mb-3 leading-snug line-clamp-2 hover:text-[#059669] transition-colors">
                    <Link to="/blog">{item.title}</Link>
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed line-clamp-3 mb-6">
                    {item.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    to="/blog"
                    className="text-xs font-bold text-[#059669] hover:text-[#047857] flex items-center gap-1"
                  >
                    Read Full Story
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </ScrollRevealContainer>
      </div>
    </section>
  );
}

export default NewsSection;
