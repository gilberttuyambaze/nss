import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, MapPin, Clock, Users, ArrowLeft, Sparkles, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Seo from '@/components/Seo'
import ContentMediaCarousel from '@/components/ContentMediaCarousel'
import { ScrollReveal } from '@/components/ScrollReveal'
import { createNewsletterSubscriber, getEvents } from '@/services/firestoreService'
import { sendNewsletterWelcomeEmail } from '@/lib/communityEmail'
import { ContentMediaItem, Event } from '@/types/database'

const getEventMedia = (event: Event): ContentMediaItem[] => {
  if (event.media_gallery?.length) return event.media_gallery
  if (!event.image_url) return []

  return [
    {
      id: `${event.id}-featured`,
      type: 'image',
      source: 'link',
      url: event.image_url,
      preview_url: event.image_url,
      title: event.title,
    },
  ]
}

const getEventCardImage = (event: Event) => {
  const firstImage = getEventMedia(event).find((item) => item.type === 'image')
  return firstImage?.preview_url || firstImage?.url || event.image_url || '/images/STEMFair.jpg'
}

const Events = () => {
  const [filter, setFilter] = useState('all')
  const [subscriberEmail, setSubscriberEmail] = useState('')
  const [subscriberMessage, setSubscriberMessage] = useState('')
  const [subscribing, setSubscribing] = useState(false)
  const [events, setEvents] = useState<Event[]>([])
  const [activeEventId, setActiveEventId] = useState('')

  useEffect(() => {
    getEvents().then((entries) => {
      setEvents(entries)
      if (entries[0]) setActiveEventId(entries[0].id)
    })
  }, [])

  const categories = [
    { id: 'all', name: 'All Events' },
    { id: 'academic', name: 'Academic & STEM' },
    { id: 'sports', name: 'Sports & Games' },
    { id: 'meeting', name: 'Parent & Staff Meetings' },
    { id: 'ceremony', name: 'Ceremonies' },
    { id: 'cultural', name: 'Cultural & Arts' },
  ]

  const filteredEvents = useMemo(
    () => (filter === 'all' ? events : events.filter((event) => event.category === filter)),
    [events, filter]
  )

  useEffect(() => {
    if (!filteredEvents.find((event) => event.id === activeEventId) && filteredEvents[0]) {
      setActiveEventId(filteredEvents[0].id)
    }
  }, [activeEventId, filteredEvents])

  const activeEvent = filteredEvents.find((event) => event.id === activeEventId) || filteredEvents[0] || null

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'academic':
        return 'bg-blue-50 text-nss-blue border border-blue-200'
      case 'sports':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200'
      case 'meeting':
        return 'bg-amber-50 text-amber-800 border border-amber-200'
      case 'ceremony':
        return 'bg-purple-50 text-purple-700 border border-purple-200'
      case 'cultural':
        return 'bg-rose-50 text-rose-700 border border-rose-200'
      default:
        return 'bg-slate-100 text-slate-700 border border-slate-200'
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const handleSubscribe = async () => {
    setSubscribing(true)
    setSubscriberMessage('')

    try {
      const result = await createNewsletterSubscriber({ email: subscriberEmail, source: 'events' })
      if (result.shouldSendWelcome) void sendNewsletterWelcomeEmail(result.subscriber.email)
      setSubscriberMessage(
        result.duplicate
          ? 'This email is already subscribed. We refreshed your Events Page updates.'
          : 'You are now subscribed to event and school updates from Nyagatare Secondary School.'
      )
      setSubscriberEmail('')
    } catch (error) {
      setSubscriberMessage(error instanceof Error ? error.message : 'Failed to subscribe right now.')
    } finally {
      setSubscribing(false)
    }
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#fffdf7_100%)]">
      <Seo
        title="School Events & Calendar | Nyagatare Secondary School"
        description="Explore academic events, science fairs, parent meetings, sports, and cultural activities at Nyagatare Secondary School."
        path="/events"
        keywords={[
          'Nyagatare Secondary School events',
          'school events in Rwanda',
          'Nyagatare District school calendar',
          'Rwanda secondary school events',
        ]}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Nyagatare Secondary School Events',
          url: 'https://nyagatare-secondary-school.vercel.app/events',
          about: {
            '@type': 'School',
            name: 'Nyagatare Secondary School',
          },
        }}
      />
      <Header />

      <main id="main-content" className="pb-20 pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
                Campus Life & Activities
              </div>
              <h1 className="text-4xl font-extrabold text-slate-900 md:text-5xl tracking-tight">
                School Events & Calendar
              </h1>
              <p className="mx-auto mt-4 max-w-3xl text-base text-slate-600 md:text-lg leading-relaxed">
                Stay updated with the latest academic competitions, sports meets, parent conferences, and cultural celebrations at Nyagatare Secondary School.
              </p>
            </div>
          </ScrollReveal>

          {/* Filter Tabs */}
          <ScrollReveal animation="fade-up" delay={50}>
            <div className="mb-10 flex flex-wrap justify-center gap-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setFilter(category.id)}
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                    filter === category.id
                      ? 'bg-nss-navy text-white shadow-md'
                      : 'border border-slate-200/80 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </ScrollReveal>

          {/* Featured Active Event Showcase */}
          {activeEvent ? (
            <ScrollReveal animation="fade-up" delay={80}>
              <div className="mb-12 overflow-hidden rounded-[2.5rem] border border-slate-200/80 bg-white shadow-xl">
                {getEventMedia(activeEvent).length ? (
                  <ContentMediaCarousel items={getEventMedia(activeEvent)} title={activeEvent.title} />
                ) : null}
                <div className="p-6 md:p-10">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Badge className={getCategoryBadgeClass(activeEvent.category)}>{activeEvent.category}</Badge>
                    <Badge className={activeEvent.status === 'upcoming' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-800'}>
                      {activeEvent.status}
                    </Badge>
                  </div>
                  <h2 className="mt-4 text-2xl font-extrabold text-slate-900 md:text-4xl">{activeEvent.title}</h2>
                  <p className="mt-3 text-base text-slate-600 md:text-lg leading-relaxed">
                    {activeEvent.description || 'Event details and schedules from the NSS official calendar.'}
                  </p>
                  <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                      <div className="flex items-center text-xs font-bold uppercase tracking-wider text-slate-500">
                        <Calendar className="mr-2 h-4 w-4 text-nss-blue" />
                        Date
                      </div>
                      <p className="mt-2 text-sm font-bold text-slate-900">{formatDate(activeEvent.event_date)}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                      <div className="flex items-center text-xs font-bold uppercase tracking-wider text-slate-500">
                        <Clock className="mr-2 h-4 w-4 text-nss-blue" />
                        Time
                      </div>
                      <p className="mt-2 text-sm font-bold text-slate-900">
                        {[activeEvent.start_time, activeEvent.end_time].filter(Boolean).join(' - ') || 'Time to be confirmed'}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                      <div className="flex items-center text-xs font-bold uppercase tracking-wider text-slate-500">
                        <MapPin className="mr-2 h-4 w-4 text-nss-blue" />
                        Venue
                      </div>
                      <p className="mt-2 text-sm font-bold text-slate-900">{activeEvent.location || 'Campus venue to be confirmed'}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                      <div className="flex items-center text-xs font-bold uppercase tracking-wider text-slate-500">
                        <Users className="mr-2 h-4 w-4 text-nss-blue" />
                        Attendance
                      </div>
                      <p className="mt-2 text-sm font-bold text-slate-900">{activeEvent.current_attendees} registered participants</p>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ) : null}

          {/* Events Grid */}
          <ScrollReveal.Container className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <ScrollReveal.Item key={event.id} animation="fade-up">
                <Card
                  className={`group overflow-hidden rounded-[2rem] border bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                    activeEvent?.id === event.id ? 'border-nss-blue ring-2 ring-nss-blue/20 shadow-lg' : 'border-slate-200/80'
                  }`}
                >
                  {/* Event Image */}
                  <div className="relative h-48 overflow-hidden bg-slate-100">
                    <img
                      src={getEventCardImage(event)}
                      alt={event.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                    <div className="absolute left-4 top-4">
                      <Badge className={getCategoryBadgeClass(event.category)}>
                        {event.category}
                      </Badge>
                    </div>
                    <div className="absolute right-4 top-4">
                      <Badge className={event.status === 'upcoming' ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-white'}>
                        {event.status}
                      </Badge>
                    </div>
                  </div>

                  <CardHeader className="pb-3">
                    <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-nss-blue transition-colors">
                      {event.title}
                    </CardTitle>
                    <p className="text-sm text-slate-600 line-clamp-2">{event.description}</p>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="space-y-2 rounded-xl bg-slate-50/70 p-3.5 text-xs text-slate-600">
                      <div className="flex items-center">
                        <Calendar className="mr-2 h-4 w-4 text-nss-blue shrink-0" />
                        <span className="font-medium text-slate-800">{formatDate(event.event_date)}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="mr-2 h-4 w-4 text-nss-blue shrink-0" />
                        <span>{[event.start_time, event.end_time].filter(Boolean).join(' - ') || 'TBD'}</span>
                      </div>
                      <div className="flex items-center">
                        <MapPin className="mr-2 h-4 w-4 text-nss-blue shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    </div>

                    <Button
                      className={`w-full font-medium transition-all ${
                        activeEvent?.id === event.id
                          ? 'bg-nss-navy text-white hover:bg-nss-navy/90'
                          : 'bg-slate-100 text-slate-800 hover:bg-nss-blue hover:text-white'
                      }`}
                      onClick={() => setActiveEventId(event.id)}
                    >
                      {activeEvent?.id === event.id ? 'Viewing Event' : 'View Event Details'}
                    </Button>
                  </CardContent>
                </Card>
              </ScrollReveal.Item>
            ))}
          </ScrollReveal.Container>

          {filteredEvents.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-lg font-semibold text-slate-900">No events found in this category.</p>
              <p className="mt-1 text-sm text-slate-500">Try selecting a different filter above.</p>
            </div>
          )}

          {/* Newsletter Subscribe Section */}
          <ScrollReveal animation="fade-up" delay={100}>
            <div className="mt-16 rounded-[2.5rem] border border-slate-200/80 bg-white p-8 text-center shadow-lg sm:p-12">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-nss-blue">
                <Sparkles className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 md:text-3xl">Stay Connected with NSS Events</h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 md:text-base">
                Subscribe to our official school circular to receive timely notifications about upcoming events, academic milestones, and term dates.
              </p>
              <div className="mx-auto mt-6 max-w-md">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <label htmlFor="events-newsletter-email" className="sr-only">
                    Email address for event updates
                  </label>
                  <input
                    id="events-newsletter-email"
                    name="eventsNewsletterEmail"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email address"
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:border-nss-blue focus:outline-none focus:ring-2 focus:ring-nss-blue/20"
                    value={subscriberEmail}
                    onChange={(event) => setSubscriberEmail(event.target.value)}
                  />
                  <Button
                    className="bg-nss-navy hover:bg-nss-blue text-white font-semibold shadow-md px-6 py-3 rounded-xl transition-all"
                    onClick={handleSubscribe}
                    disabled={subscribing}
                  >
                    {subscribing ? 'Subscribing...' : 'Subscribe'}
                  </Button>
                </div>
                {subscriberMessage ? (
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 py-2 px-3 rounded-lg border border-emerald-200">
                    <CheckCircle2 className="h-4 w-4" />
                    {subscriberMessage}
                  </p>
                ) : null}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default Events
