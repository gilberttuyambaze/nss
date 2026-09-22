import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  GraduationCap,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Search,
  Shield,
  Sparkles,
  UserCog,
  UserPlus,
  Users,
  Layers,
  FileText,
  Map,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import {
  getAccessProfiles,
  getActivityLogs,
  getApplications,
  getClasses,
  getClassStudents,
  getClassTeacherAssignments,
  getContentPosts,
  getDonations,
  getEvents,
  getInvites,
  getLearningResources,
  getStudentMarks,
  getStudents,
  getTimetableEntries,
} from '@/services/firestoreService'
import {
  ActivityLog,
  Application,
  ClassTeacherAssignment,
  ContentPost,
  Donation,
  Event,
  LearningResource,
  Student,
  StudentMark,
  TimetableEntry,
} from '@/types/database'
import { Card } from '../components/Card'
import { SuperAdminAlerts } from '../components/SuperAdminAlerts'
import { SuperAdminFutureModules } from '../components/SuperAdminFutureModules'
import { SuperAdminQuickActions } from '../components/SuperAdminQuickActions'
import { SuperAdminRecentActivity } from '../components/SuperAdminRecentActivity'
import { RoleWorkspaceActions } from '../components/RoleWorkspaceActions'
import { RoleWorkspaceList } from '../components/RoleWorkspaceList'
import { RoleWorkspaceStats } from '../components/RoleWorkspaceStats'
import { roleDefinitions } from '../lib/rbac'
import { getAccessibleSystemNav } from '../lib/systemNavigation'
import { Classroom, Invite, SystemUser } from '../types'
import {
  FluidMetricCard,
  ActionDashedCard,
  ActivityWaveChart,
  ProgressStatsCard,
  ModernNotesTable,
  FloatingBottomDock,
  LiveWeatherClockWidget,
} from '../components/DashboardVisualReference'
import LibraryManagementStudio from '../components/LibraryManagementStudio'
import LibraryUsersDesk from '../components/LibraryUsersDesk'
import CampusMapManager from '../components/CampusMapManager'

export default function SystemIndexPage() {
  const { accessProfile } = useAuth()
  const accessibleModules = getAccessibleSystemNav(accessProfile).filter((item) => item.to !== '/system')
  const isSuperAdmin = accessProfile.role === 'SuperAdmin'
  const isHeadmaster = accessProfile.role === 'Headmaster'
  const isDos = accessProfile.role === 'DOS'
  const isHod = accessProfile.role === 'HOD'
  const isTeacher = accessProfile.role === 'Teacher'
  const isStudent = accessProfile.role === 'Student'
  const needsRoleAwareOverview = isSuperAdmin || isHeadmaster || isDos || isHod || isTeacher || isStudent

  // Active Tab for fluid dashboard navigation
  const [activeTab, setActiveTab] = useState<string>('overview')

  const [users, setUsers] = useState<SystemUser[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [donations, setDonations] = useState<Donation[]>([])
  const [classes, setClasses] = useState<Classroom[]>([])
  const [contentPosts, setContentPosts] = useState<ContentPost[]>([])
  const [invites, setInvites] = useState<Invite[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [classStudents, setClassStudents] = useState<Array<{ id: string; class_id: string; student_id: string }>>([])
  const [assignments, setAssignments] = useState<ClassTeacherAssignment[]>([])
  const [resources, setResources] = useState<LearningResource[]>([])
  const [marks, setMarks] = useState<StudentMark[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [timetableEntries, setTimetableEntries] = useState<TimetableEntry[]>([])

  useEffect(() => {
    if (!needsRoleAwareOverview) return

    const loadOverview = async () => {
      try {
        const [
          userData,
          applicationData,
          eventData,
          donationData,
          classData,
          contentData,
          inviteData,
          studentData,
          classStudentData,
          assignmentData,
          resourceData,
          markData,
          activityData,
          timetableData,
        ] = await Promise.all([
          getAccessProfiles(),
          getApplications(),
          getEvents(),
          getDonations(),
          getClasses(),
          getContentPosts(),
          getInvites(),
          getStudents(),
          getClassStudents(),
          getClassTeacherAssignments(),
          getLearningResources(),
          getStudentMarks(),
          getActivityLogs(),
          getTimetableEntries(),
        ])

        setUsers(userData)
        setApplications(applicationData)
        setEvents(eventData)
        setDonations(donationData)
        setClasses(classData)
        setContentPosts(contentData)
        setInvites(inviteData)
        setStudents(studentData)
        setClassStudents(classStudentData)
        setAssignments(assignmentData)
        setResources(resourceData)
        setMarks(markData)
        setActivityLogs(activityData)
        setTimetableEntries(timetableData)
      } catch (error) {
        console.error('Failed to load role-aware overview:', error)
      }
    }

    loadOverview()
  }, [needsRoleAwareOverview])

  const totalStudents = users.filter((user) => user.role === 'Student').length || students.length
  const totalTeachers = users.filter((user) => user.role === 'Teacher' || user.role === 'HOD').length
  const pendingAdmissions = applications.filter(
    (application) => application.status === 'pending' || application.status === 'review'
  ).length
  const totalRevenue = donations
    .filter((donation) => donation.payment_status === 'completed')
    .reduce((sum, donation) => sum + donation.amount, 0)
  const activeClasses = classes.length

  const recentActivity = useMemo(() => {
    const applicationItems = applications.slice(0, 4).map((application) => ({
      id: `application-${application.id}`,
      label: `Application submitted`,
      note: `${application.first_name} ${application.last_name} for ${application.applying_grade}`,
      at: application.created_at,
      to: '/system/applications',
    }))

    const inviteItems = invites.slice(0, 4).map((invite) => ({
      id: `invite-${invite.id}`,
      label: `Invitation ${invite.status}`,
      note: `${invite.email} invited as ${invite.role}`,
      at: invite.createdAt || invite.expiresAt,
      to: '/system/invite',
    }))

    const contentItems = contentPosts.slice(0, 4).map((post) => ({
      id: `content-${post.id}`,
      label: `Content ${post.status}`,
      note: `${post.title} in ${post.type}`,
      at: post.updated_at,
      to: '/system/content',
    }))

    const eventItems = events.slice(0, 3).map((event) => ({
      id: `event-${event.id}`,
      label: `Event updated`,
      note: `${event.title} scheduled for ${new Date(event.event_date).toLocaleDateString()}`,
      at: event.updated_at,
      to: '/system/content',
    }))

    return [...applicationItems, ...inviteItems, ...contentItems, ...eventItems]
      .sort((left, right) => new Date(right.at).getTime() - new Date(left.at).getTime())
      .slice(0, 10)
  }, [applications, contentPosts, events, invites])

  const alerts = useMemo(() => {
    const upcomingEvents = events.filter((event) => event.status === 'upcoming').length
    const pendingInvites = invites.filter((invite) => invite.status === 'pending').length
    const reviewContent = contentPosts.filter((post) => post.status === 'review').length

    return [
      pendingAdmissions > 0
        ? {
            id: 'admissions',
            text: `${pendingAdmissions} admissions still need review or final decision.`,
            to: '/system/applications',
          }
        : null,
      reviewContent > 0
        ? {
            id: 'content',
            text: `${reviewContent} content items are waiting in review before publishing.`,
            to: '/system/content',
          }
        : null,
      pendingInvites > 0
        ? {
            id: 'invites',
            text: `${pendingInvites} invitation links are still pending acceptance.`,
            to: '/system/invite',
          }
        : null,
      upcomingEvents > 0
        ? {
            id: 'events',
            text: `${upcomingEvents} upcoming events are already on the calendar.`,
            to: '/system/content',
          }
        : null,
    ].filter(Boolean) as Array<{ id: string; text: string; to: string }>
  }, [contentPosts, events, invites, pendingAdmissions])

  const quickActions = [
    { label: 'Add User', to: '/system/users', icon: UserPlus, detail: 'Create or manage staff, parent, and learner accounts.' },
    { label: 'Manage Books (CRUD)', to: '#', icon: BookOpen, detail: 'Open SuperAdmin library management studio.', onClick: () => setActiveTab('library_studio') },
    { label: 'Library Readers (Brevo)', to: '#', icon: Users, detail: 'Track reader verification & Brevo email delivery.', onClick: () => setActiveTab('library_readers') },
    { label: 'Campus Map', to: '#', icon: Map, detail: 'Manage public campus places and real GPS boundaries.', onClick: () => setActiveTab('campus_map') },
    { label: 'Review Admissions', to: '/system/applications', icon: AlertTriangle, detail: 'Handle applicant decisions and notes.' },
    { label: 'Publish News', to: '/system/content', icon: Mail, detail: 'Create or publish news, blog, and announcement content.' },
    { label: 'Open Class Operations', to: '/system/class-operations', icon: Layers, detail: 'Track classroom and teacher deployments.' },
  ]

  // Dock Tabs
  const dockTabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    ...(isSuperAdmin || isHeadmaster || isDos || accessProfile.role === 'ContentManager'
      ? [
          { id: 'library_studio', label: 'Books Studio (CRUD)', icon: BookOpen, badge: 'SuperAdmin' },
          { id: 'library_readers', label: 'Readers Desk (Brevo)', icon: Users },
          { id: 'campus_map', label: 'Campus Map', icon: Map },
        ]
      : []),
    { id: 'operations', label: 'School Operations', icon: Layers },
  ]

  // Sample modern operations table items
  const modernNotesItems = [
    {
      id: 'op-1',
      category: 'REB Textbooks',
      title: 'Senior 1 to Senior 6 Digital CBC Textbooks Catalog',
      date: 'Today, 10:30 AM',
      status: 'Live & Synced',
      percentage: 100,
      duration: '479 Books',
      tone: 'lime' as const,
    },
    {
      id: 'op-2',
      category: 'Brevo Delivery',
      title: 'Student Library Registration OTP & Welcome Email Workflow',
      date: 'Today, 09:15 AM',
      status: 'Operational',
      percentage: 99,
      duration: '6-digit OTP',
      tone: 'peach' as const,
    },
    {
      id: 'op-3',
      category: 'Admissions',
      title: `Intake Review (${pendingAdmissions} Pending Decision)`,
      date: 'Yesterday, 16:40',
      status: 'Reviewing',
      percentage: 84,
      duration: 'Academic Year 2026',
      tone: 'purple' as const,
    },
    {
      id: 'op-4',
      category: 'Timetable',
      title: 'Class Period Grid & Faculty Deployment Schedule',
      date: '18 Sep, 14:00',
      status: 'Published',
      percentage: 95,
      duration: 'All Streams S1–S6',
      tone: 'cyan' as const,
    },
  ]

  return (
    <div className="space-y-8 pb-20">
      {/* 1. Sleek Top Bar (Hi Greeting + Live Clock & Weather Widget + Search Pill) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Hi, {accessProfile.displayName || 'Administrator'} 👋
            </h1>
            <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20 font-bold text-xs">
              {accessProfile.role}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Nyagatare Secondary School Administrative Workspace & CBC Library
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-3">
          {/* Live Weather & Real-time Clock */}
          <LiveWeatherClockWidget />

          {/* Quick Search Pill */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search books, students, classes..."
              className="pl-9 pr-4 py-1.5 rounded-full text-xs bg-slate-100 dark:bg-slate-800 border-none text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#009d83] w-48 sm:w-64 transition-all"
            />
          </div>

          <Link
            to="/library"
            target="_blank"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#009d83] hover:bg-[#008972] text-white text-xs font-bold shadow-xs hover:shadow-md transition-all"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Open Public Library</span>
          </Link>
        </div>
      </div>

      {/* 2. TAB CONTENT: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Fluid Pastel Metric Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <FluidMetricCard
              tone="lime"
              title="Curriculum Books"
              value="479"
              subtitle="O-Level S1–S3 & A-Level S4–S6"
              badgeText="CBC 2026"
              icon={BookOpen}
              onClick={() => setActiveTab('library_studio')}
            />

            <FluidMetricCard
              tone="peach"
              title="Active Students"
              value={totalStudents}
              subtitle="Registered across all streams"
              badgeText="Learners"
              icon={GraduationCap}
              onClick={() => setActiveTab('library_readers')}
            />

            <FluidMetricCard
              tone="purple"
              title="Teaching Faculty"
              value={totalTeachers}
              subtitle="Academic & Department Staff"
              badgeText="Staff"
              icon={Users}
            />

            <FluidMetricCard
              tone="cyan"
              title="Admissions Queue"
              value={pendingAdmissions}
              subtitle="Applications pending review"
              badgeText="Admissions"
              icon={AlertTriangle}
            />
          </div>

          {/* Wave Chart + High Impact Progress Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ActivityWaveChart
                title="Weekly Curriculum & Reader Activity"
                subtitle="Daily digital textbook reads and reader engagement metrics"
              />
            </div>
            <div className="lg:col-span-1">
              <ProgressStatsCard
                title="CBC Curriculum Coverage"
                bars={[
                  { label: 'O-Level (S1–S3) Core Textbooks', percentage: 98, note: '184 Textbooks' },
                  { label: 'A-Level (S4–S6) Science & Humanities', percentage: 94, note: '232 Textbooks' },
                  { label: 'Teacher Guides & Syllabus', percentage: 100, note: '63 Guides' },
                ]}
                onViewMore={() => setActiveTab('library_studio')}
              />
            </div>
          </div>

          {/* Quick Action Dashed Grid + Recent Operations Table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-4">
              <ActionDashedCard
                title="Manage Library Textbooks"
                subtitle="Add, edit, delete or preview books"
                onClick={() => setActiveTab('library_studio')}
              />
              <ActionDashedCard
                title="Brevo Readers & OTP Accounts"
                subtitle="Inspect readers and send welcome emails"
                onClick={() => setActiveTab('library_readers')}
              />
            </div>

            <div className="lg:col-span-2">
              <ModernNotesTable
                items={modernNotesItems}
                onItemClick={(id) => {
                  if (id === 'op-1') setActiveTab('library_studio')
                  if (id === 'op-2') setActiveTab('library_readers')
                }}
              />
            </div>
          </div>

          {/* SuperAdmin Specific Alerts & Activity */}
          {isSuperAdmin && (
            <div className="grid gap-6 2xl:grid-cols-[0.95fr_1.05fr]">
              <SuperAdminQuickActions
                actions={quickActions.map((action) => ({
                  ...action,
                  onClick: action.onClick,
                }))}
              />
              <SuperAdminRecentActivity items={recentActivity} />
            </div>
          )}

          {isSuperAdmin && <SuperAdminAlerts alerts={alerts} />}

          {isSuperAdmin && <SuperAdminFutureModules />}
        </div>
      )}

      {/* 3. TAB CONTENT: LIBRARY BOOKS STUDIO (SuperAdmin CRUD) */}
      {activeTab === 'library_studio' && (
        <div className="space-y-6">
          <LibraryManagementStudio />
        </div>
      )}

      {/* 4. TAB CONTENT: LIBRARY READERS & BREVO VERIFICATION DESK */}
      {activeTab === 'library_readers' && (
        <div className="space-y-6">
          <LibraryUsersDesk />
        </div>
      )}

      {activeTab === 'campus_map' && (
        <div className="space-y-6">
          <CampusMapManager />
        </div>
      )}

      {/* 5. TAB CONTENT: SCHOOL & CLASSROOM OPERATIONS */}
      {activeTab === 'operations' && (
        <div className="space-y-6">
          <Card
            title="Whole-School Operations Center"
            description="Comprehensive access to classroom deployments, user permissions, finance, and system modules."
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-bold text-slate-500 uppercase">Active Classes</span>
                <div className="text-2xl font-black text-slate-900 mt-1">{activeClasses}</div>
                <Link to="/system/class-operations" className="text-[11px] text-blue-600 font-bold hover:underline mt-1 block">
                  Open Class Operations →
                </Link>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-bold text-slate-500 uppercase">Admissions Live</span>
                <div className="text-2xl font-black text-amber-600 mt-1">{pendingAdmissions}</div>
                <Link to="/system/applications" className="text-[11px] text-amber-700 font-bold hover:underline mt-1 block">
                  Review Applications →
                </Link>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-bold text-slate-500 uppercase">Recorded Revenue</span>
                <div className="text-2xl font-black text-emerald-600 mt-1">RWF {totalRevenue.toLocaleString()}</div>
                <Link to="/system/finance" className="text-[11px] text-emerald-700 font-bold hover:underline mt-1 block">
                  Open Finance Center →
                </Link>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-bold text-slate-500 uppercase">User Accounts</span>
                <div className="text-2xl font-black text-slate-900 mt-1">{users.length}</div>
                <Link to="/system/users" className="text-[11px] text-blue-600 font-bold hover:underline mt-1 block">
                  Manage Directory →
                </Link>
              </div>
            </div>
          </Card>

          <Card title="System Modules" description="Direct entry points into your authorized workspaces.">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {accessibleModules.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-slate-900 transition-all hover:border-[#009d83] hover:bg-white hover:shadow-md"
                >
                  <p className="text-sm font-bold text-slate-900 group-hover:text-[#009d83] transition-colors">
                    {item.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.detail}</p>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* 6. Floating Bottom Dock (Fluid Segmented Switcher) */}
      <FloatingBottomDock
        activeTab={activeTab}
        onSelectTab={(tabId) => setActiveTab(tabId)}
        tabs={dockTabs}
      />
    </div>
  )
}
