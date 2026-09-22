import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, BookOpenText, CalendarDays, Sparkles, Newspaper } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Seo from '@/components/Seo'
import ContentMediaCarousel from '@/components/ContentMediaCarousel'
import { ScrollReveal } from '@/components/ScrollReveal'
import { getContentPosts } from '@/services/firestoreService'
import { ContentMediaItem, ContentPost } from '@/types/database'

const getPostMedia = (post: ContentPost): ContentMediaItem[] => {
  if (post.media_gallery?.length) return post.media_gallery
  if (!post.featured_image) return []

  return [
    {
      id: `${post.id}-featured`,
      type: 'image',
      source: 'link',
      url: post.featured_image,
      preview_url: post.featured_image,
      title: post.title,
    },
  ]
}

const getCardMedia = (post: ContentPost) => {
  const firstImage = getPostMedia(post).find((item) => item.type === 'image')
  return firstImage?.preview_url || firstImage?.url || post.featured_image || ''
}

export default function Blog() {
  const [posts, setPosts] = useState<ContentPost[]>([])
  const [search, setSearch] = useState('')
  const [type, setType] = useState<'all' | ContentPost['type']>('all')
  const [activePostId, setActivePostId] = useState('')
  const articleRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    getContentPosts().then((entries) => {
      const publishedEntries = entries.filter((entry) => entry.status === 'published')
      setPosts(publishedEntries)
      if (publishedEntries[0]) {
        const firstNews = publishedEntries.find((entry) => entry.type === 'news')
        setActivePostId((firstNews || publishedEntries[0]).id)
      }
    })
  }, [])

  const filteredPosts = useMemo(() => {
    const term = search.trim().toLowerCase()
    const matchingPosts = posts.filter((post) => {
      const matchesSearch =
        !term ||
        post.title.toLowerCase().includes(term) ||
        (post.excerpt || '').toLowerCase().includes(term) ||
        post.body.toLowerCase().includes(term)
      const matchesType = type === 'all' || post.type === type
      return matchesSearch && matchesType
    })

    return [...matchingPosts].sort((left, right) => {
      const order = { news: 0, blog: 1, announcement: 2 }
      const typeDifference = order[left.type] - order[right.type]
      if (typeDifference !== 0) return typeDifference
      return new Date(right.published_at || right.updated_at).getTime() - new Date(left.published_at || left.updated_at).getTime()
    })
  }, [posts, search, type])

  const newsPosts = filteredPosts.filter((post) => post.type === 'news')
  const blogPosts = filteredPosts.filter((post) => post.type === 'blog')
  const otherPosts = filteredPosts.filter((post) => post.type === 'announcement')
  const activePost = filteredPosts.find((post) => post.id === activePostId) || filteredPosts[0] || null

  useEffect(() => {
    if (!filteredPosts.find((post) => post.id === activePostId) && filteredPosts[0]) {
      setActivePostId(filteredPosts[0].id)
    }
  }, [activePostId, filteredPosts])

  const openPost = (postId: string) => {
    setActivePostId(postId)
    requestAnimationFrame(() => {
      articleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const renderCards = (entries: ContentPost[], label: string) => (
    <ScrollReveal.Container className="grid gap-8 lg:grid-cols-2">
      {entries.map((post) => (
        <ScrollReveal.Item key={post.id} animation="fade-up">
          <article
            className={`group overflow-hidden rounded-[2rem] border bg-white text-left shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
              activePost?.id === post.id ? 'border-nss-blue ring-2 ring-nss-blue/20 shadow-lg' : 'border-slate-200/80'
            }`}
          >
            <button
              type="button"
              onClick={() => openPost(post.id)}
              className="block w-full text-left"
              aria-label={`Open ${post.type} article: ${post.title}`}
            >
              {getCardMedia(post) ? (
                <div className="h-56 overflow-hidden bg-slate-100">
                  <img
                    src={getCardMedia(post)}
                    alt={post.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              ) : (
                <div
                  className={`flex h-56 items-center justify-center text-white ${
                    label === 'Blog'
                      ? 'bg-[linear-gradient(135deg,#082B63_0%,#0969E8_100%)]'
                      : 'bg-[linear-gradient(135deg,#0F172A_0%,#1E293B_100%)]'
                  }`}
                >
                  <BookOpenText className="h-14 w-14 text-white/80" />
                </div>
              )}
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-nss-navy/10 text-nss-navy font-semibold uppercase tracking-wider text-[11px] border border-nss-navy/15">
                    {post.type}
                  </Badge>
                  <div className="flex items-center text-xs text-slate-500 font-medium">
                    <CalendarDays className="mr-1 h-3.5 w-3.5 text-nss-blue" />
                    {new Date(post.published_at || post.updated_at).toLocaleDateString()}
                  </div>
                </div>
                <h3 className="mt-3 text-xl font-bold text-slate-900 group-hover:text-nss-blue transition-colors">
                  {post.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 line-clamp-3 leading-relaxed">
                  {post.excerpt || post.body.slice(0, 180)}
                </p>
              </div>
            </button>
            <div className="px-6 pb-6">
              <Button
                type="button"
                variant="outline"
                className="border-slate-200 text-nss-navy hover:border-nss-blue hover:bg-blue-50 font-medium transition-all"
                onClick={() => openPost(post.id)}
              >
                {label === 'News' ? 'Read full news story' : label === 'Blog' ? 'Read blog article' : 'Open announcement'}
              </Button>
            </div>
          </article>
        </ScrollReveal.Item>
      ))}
    </ScrollReveal.Container>
  )

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#fffdf7_100%)]">
      <Seo
        title="School Newsroom & Official Blog | Nyagatare Secondary School"
        description="Read school news, STEM innovation stories, student achievements, and official announcements from Nyagatare Secondary School."
        path="/blog"
        keywords={[
          'Nyagatare Secondary School news',
          'Nyagatare Secondary School blog',
          'Rwanda school news',
          'secondary school news Rwanda',
          'Nyagatare District education news',
        ]}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'Nyagatare Secondary School Newsroom',
          url: 'https://nyagatare-secondary-school.vercel.app/blog',
          publisher: {
            '@type': 'School',
            name: 'Nyagatare Secondary School',
          },
        }}
      />
      <Header />
      <main id="main-content" className="pb-20 pt-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Header Banner */}
          <ScrollReveal animation="fade-up">
            <div className="mb-12 rounded-[2.5rem] border border-slate-200/80 bg-white/95 px-6 py-10 text-center shadow-lg sm:px-10">
              <div className="mb-4 flex items-center justify-center">
                <Link to="/" className="inline-flex items-center text-sm font-semibold text-nss-navy hover:text-nss-blue transition-colors">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to NSS Home
                </Link>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-nss-navy/15 bg-nss-navy/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-nss-navy mb-4">
                <Sparkles className="h-3.5 w-3.5 text-nss-warm" />
                Editorial & Newsroom
              </div>
              <h1 className="text-4xl font-extrabold text-slate-900 md:text-5xl tracking-tight">
                NSS News & Stories
              </h1>
              <p className="mx-auto mt-4 max-w-3xl text-base text-slate-600 md:text-lg leading-relaxed">
                Follow school achievements, student innovations, academic leadership updates, and official announcements from Nyagatare Secondary School.
              </p>
            </div>
          </ScrollReveal>

          {/* Search and Filters */}
          <ScrollReveal animation="fade-up" delay={50}>
            <div className="mb-10 flex flex-col gap-3 rounded-[2rem] border border-slate-200/80 bg-white p-5 shadow-md md:flex-row md:items-center md:justify-between">
              <Input
                id="blog-search"
                name="blogSearch"
                autoComplete="off"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search articles, stories, or announcements..."
                className="rounded-xl border-slate-200 focus-visible:ring-nss-blue md:max-w-xl"
              />
              <div className="flex flex-wrap gap-2">
                {(['all', 'news', 'blog', 'announcement'] as const).map((value) => (
                  <Button
                    key={value}
                    type="button"
                    variant="outline"
                    className={`rounded-full px-4 text-xs font-semibold transition-all ${
                      type === value
                        ? 'border-nss-navy bg-nss-navy text-white shadow-sm hover:bg-nss-navy/90'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                    onClick={() => setType(value)}
                  >
                    {value === 'all' ? 'All Stories' : value.charAt(0).toUpperCase() + value.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Active Story Reader */}
          {activePost ? (
            <ScrollReveal animation="fade-up" delay={80}>
              <article ref={articleRef} className="mx-auto mb-12 max-w-4xl overflow-hidden rounded-[2.5rem] border border-slate-200/80 bg-white shadow-xl">
                {getPostMedia(activePost).length ? <ContentMediaCarousel items={getPostMedia(activePost)} title={activePost.title} /> : null}
                <div className="p-6 md:p-10">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Badge className="bg-nss-navy/10 text-nss-navy font-semibold uppercase tracking-wider text-xs border border-nss-navy/15">
                      {activePost.type}
                    </Badge>
                    <div className="flex items-center text-xs font-medium text-slate-500">
                      <CalendarDays className="mr-1 h-4 w-4 text-nss-blue" />
                      {new Date(activePost.published_at || activePost.updated_at).toLocaleDateString()}
                    </div>
                  </div>
                  <h2 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-3xl">{activePost.title}</h2>
                  <p className="mt-3 text-base text-slate-600 md:text-lg leading-relaxed font-medium">{activePost.excerpt || 'Full report from the NSS newsroom.'}</p>
                  <div className="mt-6 whitespace-pre-line text-base leading-relaxed text-slate-700 border-t border-slate-100 pt-6">
                    {activePost.body}
                  </div>
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Author: {activePost.author_name || 'NSS Editorial Desk'}</span>
                    <span className="font-mono text-xs text-nss-blue">/{activePost.slug}</span>
                  </div>
                </div>
              </article>
            </ScrollReveal>
          ) : null}

          {/* Categorized Feeds */}
          <div className="space-y-14">
            {newsPosts.length ? (
              <section>
                <div className="mb-6 flex items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-1 rounded-full bg-nss-blue" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-nss-blue">School Reports</p>
                      <h2 className="text-2xl font-extrabold text-slate-900">Latest News</h2>
                    </div>
                  </div>
                  <Badge className="bg-nss-navy text-white font-bold">{newsPosts.length}</Badge>
                </div>
                {renderCards(newsPosts, 'News')}
              </section>
            ) : null}

            {blogPosts.length ? (
              <section>
                <div className="mb-6 flex items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-1 rounded-full bg-emerald-600" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">Thought Leadership</p>
                      <h2 className="text-2xl font-extrabold text-slate-900">Student & Faculty Blog</h2>
                    </div>
                  </div>
                  <Badge className="bg-nss-navy text-white font-bold">{blogPosts.length}</Badge>
                </div>
                {renderCards(blogPosts, 'Blog')}
              </section>
            ) : null}

            {otherPosts.length ? (
              <section>
                <div className="mb-6 flex items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-1 rounded-full bg-nss-warm" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-nss-warm">Official Notices</p>
                      <h2 className="text-2xl font-extrabold text-slate-900">Announcements</h2>
                    </div>
                  </div>
                  <Badge className="bg-nss-navy text-white font-bold">{otherPosts.length}</Badge>
                </div>
                {renderCards(otherPosts, 'Announcement')}
              </section>
            ) : null}
          </div>

          {!filteredPosts.length ? (
            <div className="rounded-[2rem] border border-slate-200/80 bg-white p-12 text-center shadow-sm">
              <p className="text-xl font-bold text-slate-900">No published posts match your query.</p>
              <p className="mt-2 text-sm text-slate-600">Try changing your search terms or selecting 'All Stories'.</p>
            </div>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  )
}
