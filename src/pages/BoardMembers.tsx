import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Mail, Phone, GraduationCap, Clock, Sparkles, ShieldCheck, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getBoardMembers } from '@/services/firestoreService'
import { BoardMember } from '@/types/database'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Seo from '@/components/Seo'
import { ScrollReveal } from '@/components/ScrollReveal'
import { Skeleton } from '@/components/ui/skeleton'

const BoardMembers: React.FC = () => {
  const [boardMembers, setBoardMembers] = useState<BoardMember[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBoardMembers = async () => {
      try {
        const members = await getBoardMembers()
        setBoardMembers(members)
      } catch (error) {
        console.error('Error fetching board members:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchBoardMembers()
  }, [])

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'teacher':
        return <Badge className="bg-blue-50 text-nss-blue border border-blue-200">Teaching Staff Representative</Badge>
      case 'leader':
        return <Badge className="bg-nss-navy/10 text-nss-navy border border-nss-navy/20">Executive Leadership</Badge>
      case 'parent':
        return <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200">Parent Association Board</Badge>
      default:
        return <Badge className="bg-slate-100 text-slate-700 border border-slate-200">Governance Member</Badge>
    }
  }

  const getCategoryTitle = (category: string) => {
    switch (category) {
      case 'teacher':
        return 'Academic & Teaching Staff'
      case 'leader':
        return 'School Executive Leadership'
      case 'parent':
        return 'Parent-Teacher Association (PTA) Board'
      default:
        return 'Board Members'
    }
  }

  const groupedMembers = boardMembers.reduce((acc, member) => {
    if (!acc[member.category]) {
      acc[member.category] = []
    }
    acc[member.category].push(member)
    return acc
  }, {} as Record<string, BoardMember[]>)

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#fffdf7_100%)] pb-20 pt-32">
          <div className="container mx-auto max-w-7xl px-4" role="status" aria-label="Loading governance directory">
            <span className="sr-only">Loading governance directory</span>
            <Skeleton className="mx-auto h-8 w-56" />
            <Skeleton className="mx-auto mt-4 h-4 w-full max-w-xl" />
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[0, 1, 2].map((item) => <div key={item} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><Skeleton className="h-16 w-16 rounded-full" /><Skeleton className="mt-5 h-5 w-2/3" /><Skeleton className="mt-3 h-4 w-full" /><Skeleton className="mt-2 h-4 w-4/5" /></div>)}
            </div>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Seo
        title="Governance and Board Members | Nyagatare Secondary School"
        description="Meet the leadership, teaching representatives, and parent board members who support governance at Nyagatare Secondary School."
        path="/board-members"
        keywords={[
          'Nyagatare Secondary School board members',
          'Nyagatare school leadership',
          'school governance Rwanda',
          'secondary school board Rwanda',
        ]}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          name: 'Nyagatare Secondary School Governance and Board Members',
          url: 'https://nyagatare-secondary-school.vercel.app/board-members',
          about: {
            '@type': 'School',
            name: 'Nyagatare Secondary School',
          },
        }}
      />
      <Header />
      <main id="main-content" className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#fffdf7_100%)] pb-20 pt-32">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
                <ShieldCheck className="h-3.5 w-3.5 text-nss-blue" />
                Institutional Governance
              </div>
              <h1 className="text-4xl font-extrabold text-slate-900 md:text-5xl tracking-tight">
                Our School Board & Leadership
              </h1>
              <p className="mx-auto mt-4 max-w-3xl text-base text-slate-600 md:text-lg leading-relaxed">
                Meet the dedicated educators, community trustees, and parent representatives guiding the mission, academic integrity, and future vision of Nyagatare Secondary School.
              </p>
            </div>
          </ScrollReveal>

          {/* Board Members by Category */}
          <div className="space-y-16">
            {Object.entries(groupedMembers).map(([category, members]) => (
              <div key={category}>
                <ScrollReveal animation="fade-up">
                  <div className="mb-8 flex items-center gap-4">
                    <div className="h-8 w-1 rounded-full bg-nss-navy" />
                    <div>
                      <h2 className="text-2xl font-extrabold text-slate-900 md:text-3xl">
                        {getCategoryTitle(category)}
                      </h2>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {members.length} {members.length === 1 ? 'Member' : 'Members'} in this committee
                      </p>
                    </div>
                  </div>
                </ScrollReveal>

                <ScrollReveal.Container className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {members.map((member) => (
                    <ScrollReveal.Item key={member.id} animation="fade-up">
                      <Card className="group overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                        <CardHeader className="text-center pb-4 pt-8">
                          <div className="mx-auto mb-4 flex justify-center">
                            <Avatar className="h-28 w-28 ring-4 ring-slate-100 shadow-sm transition-transform duration-300 group-hover:scale-105">
                              <AvatarImage
                                src={member.profile_image || ''}
                                alt={member.full_name}
                                className="object-cover"
                              />
                              <AvatarFallback className="bg-nss-navy text-xl font-bold text-white">
                                {member.full_name
                                  .split(' ')
                                  .map((n) => n[0])
                                  .join('')}
                              </AvatarFallback>
                            </Avatar>
                          </div>
                          <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-nss-blue transition-colors">
                            {member.full_name}
                          </CardTitle>
                          <CardDescription className="text-sm font-semibold text-nss-navy">
                            {member.position}
                          </CardDescription>
                          <div className="mt-2 flex justify-center">{getCategoryBadge(member.category)}</div>
                        </CardHeader>

                        <CardContent className="space-y-4 p-6 pt-0">
                          {member.bio && (
                            <p className="text-xs leading-relaxed text-slate-600 line-clamp-3">
                              {member.bio}
                            </p>
                          )}

                          <div className="space-y-2 rounded-2xl bg-slate-50/70 p-3.5 text-xs text-slate-700">
                            {member.email && (
                              <div className="flex items-center truncate">
                                <Mail className="mr-2 h-3.5 w-3.5 text-nss-blue shrink-0" />
                                <a
                                  href={`mailto:${member.email}`}
                                  className="truncate hover:text-nss-blue transition-colors"
                                >
                                  {member.email}
                                </a>
                              </div>
                            )}

                            {member.phone && (
                              <div className="flex items-center">
                                <Phone className="mr-2 h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                <a
                                  href={`tel:${member.phone}`}
                                  className="hover:text-emerald-700 transition-colors"
                                >
                                  {member.phone}
                                </a>
                              </div>
                            )}

                            {member.qualifications && (
                              <div className="flex items-start">
                                <GraduationCap className="mr-2 h-3.5 w-3.5 text-nss-navy shrink-0 mt-0.5" />
                                <span className="line-clamp-1">{member.qualifications}</span>
                              </div>
                            )}

                            {member.experience_years && (
                              <div className="flex items-center">
                                <Clock className="mr-2 h-3.5 w-3.5 text-nss-warm shrink-0" />
                                <span>{member.experience_years} years in education & leadership</span>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </ScrollReveal.Item>
                  ))}
                </ScrollReveal.Container>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default BoardMembers
