import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import PublicAiAssistant from '@/components/PublicAiAssistant';
import AdminRoute from './components/AdminRoute';
import { PermissionGate } from '@/loginpage/components/PermissionGate';
import { RoleGate } from '@/loginpage/components/RoleGate';
import { initAnalytics, trackPageView } from '@/lib/analytics';
import { PageSkeleton } from '@/components/ui/skeleton';
import AnalyticsConsentBanner from '@/components/AnalyticsConsentBanner';
import { Analytics } from '@vercel/analytics/react';

// Initialise analytics once at module scope (safe no-op if unconfigured)
initAnalytics();

const Index = lazy(() => import('./pages/Index'));
const Library = lazy(() => import('./pages/Library'));
const LibraryBooks = lazy(() => import('./pages/LibraryBooks'));
const LibraryBookDetail = lazy(() => import('./pages/LibraryBookDetail'));
const LibraryMyReading = lazy(() => import('./pages/LibraryMyReading'));
const LibraryCurriculum = lazy(() => import('./pages/LibraryCurriculum'));
const LibraryProfile = lazy(() => import('./pages/LibraryProfile'));
const LibraryAccessGate = lazy(() => import('@/components/library/LibraryAccessGate'));
const Enrollment = lazy(() => import('./pages/Enrollment'));
const Events = lazy(() => import('./pages/Events'));
const Blog = lazy(() => import('./pages/Blog'));
const DonationComplete = lazy(() => import('./pages/DonationComplete'));
const BoardMembers = lazy(() => import('./pages/BoardMembers'));
const StudentPortal = lazy(() => import('./pages/StudentPortal'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const NotFound = lazy(() => import('./pages/NotFound'));
// New public pages
const TestimonialsPage = lazy(() => import('./pages/Testimonials'));
const FeedbackPage = lazy(() => import('./pages/Feedback'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPassword'));
const DeveloperPage = lazy(() => import('./pages/DeveloperPage'));
const PrivacyPage = lazy(() => import('./pages/Privacy'));
const AboutPage = lazy(() => import('./pages/About'));
const AdmissionsPage = lazy(() => import('./pages/Admissions'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
// System pages
const SystemLayout = lazy(() => import('@/loginpage/components/SystemLayout').then((module) => ({ default: module.SystemLayout })));
const SystemIndexPage = lazy(() => import('@/loginpage/pages'));
const ApplicationsPage = lazy(() => import('@/loginpage/pages/applications'));
const UsersPage = lazy(() => import('@/loginpage/pages/users'));
const RolesPage = lazy(() => import('@/loginpage/pages/roles'));
const AcademicsPage = lazy(() => import('@/loginpage/pages/academics'));
const ClassOperationsPage = lazy(() => import('@/loginpage/pages/class-operations'));
const TimetablePage = lazy(() => import('@/loginpage/pages/timetable'));
const ContentPage = lazy(() => import('@/loginpage/pages/content'));
const DisciplinePage = lazy(() => import('@/loginpage/pages/discipline'));
const FinancePage = lazy(() => import('@/loginpage/pages/finance'));
const InvitePage = lazy(() => import('@/loginpage/pages/invite'));
const InviteSignupPage = lazy(() => import('@/loginpage/pages/invite-signup'));
const StudentDashboardPage = lazy(() => import('@/loginpage/pages/student-dashboard'));
const ControlCenterPage = lazy(() => import('@/loginpage/pages/control-center'));
const AiHubPage = lazy(() => import('@/loginpage/pages/ai-hub'));
const GilbertPage = lazy(() => import('@/loginpage/pages/gilbert'));
const ProfilePage = lazy(() => import('@/loginpage/pages/profile'));
const CampusMapManager = lazy(() => import('@/loginpage/components/CampusMapManager'));
// New admin moderation pages
const TestimonialsAdminPage = lazy(() => import('@/loginpage/pages/testimonials-admin'));
const FeedbackAdminPage = lazy(() => import('@/loginpage/pages/feedback-admin'));
const AnalyticsDashboard = lazy(() => import('@/loginpage/pages/analytics'));

const queryClient = new QueryClient();

const ScrollManager = () => {
  const location = useLocation()

  useEffect(() => {
    // Track SPA page views (no PII sent)
    trackPageView(location.pathname + location.search)

    if (location.hash) {
      const targetId = location.hash.startsWith('#facility=')
        ? 'campus-map'
        : location.hash.replace('#', '')
      window.setTimeout(() => {
        const target = document.getElementById(targetId)
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 60)
      return
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [location.pathname, location.search, location.hash])

  return null
}

const LegacyApplicantPortalRedirect = () => {
  const location = useLocation()
  return <Navigate to={`/applicant-portal${location.search}`} replace />
}

const LegacyAdminRedirect = () => <Navigate to="/system/control-center" replace />

const LegacyBoardManagementRedirect = () => <Navigate to="/system/content" replace />

const RouteLoader = () => <PageSkeleton label="Loading NSS page" />

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <ScrollManager />
          <PublicAiAssistant />
          <AnalyticsConsentBanner />
          <Analytics />
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/library" element={<LibraryAccessGate><Library /></LibraryAccessGate>} />
              <Route path="/library/books" element={<LibraryAccessGate><LibraryBooks /></LibraryAccessGate>} />
              <Route path="/library/books/:id" element={<LibraryAccessGate><LibraryBookDetail /></LibraryAccessGate>} />
              <Route path="/library/my-reading" element={<LibraryAccessGate><LibraryMyReading /></LibraryAccessGate>} />
              <Route path="/library/curriculum" element={<LibraryAccessGate><LibraryCurriculum /></LibraryAccessGate>} />
              <Route path="/library/profile" element={<LibraryAccessGate><LibraryProfile /></LibraryAccessGate>} />
              <Route path="/enroll" element={<Enrollment />} />
              <Route path="/enrollment" element={<Enrollment />} />
              <Route path="/events" element={<Events />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/admissions" element={<AdmissionsPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/board-members" element={<BoardMembers />} />
              <Route path="/applicant-portal" element={<StudentPortal />} />
              <Route path="/student-portal" element={<LegacyApplicantPortalRedirect />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/donation-complete" element={<DonationComplete />} />
              <Route path="/invite-signup/:token" element={<InviteSignupPage />} />
              {/* New public pages */}
              <Route path="/testimonials" element={<TestimonialsPage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/about-the-developer" element={<DeveloperPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              {/* Admin system */}
              <Route path="/system" element={<AdminRoute><SystemLayout /></AdminRoute>}>
                <Route index element={<SystemIndexPage />} />
                <Route path="applications" element={<RoleGate roles={['SuperAdmin', 'Headmaster', 'AdmissionsOfficer', 'DOS', 'HOD']}><ApplicationsPage /></RoleGate>} />
                <Route path="student-dashboard" element={<PermissionGate permission="view_marks"><StudentDashboardPage /></PermissionGate>} />
                <Route path="control-center" element={<PermissionGate permission="view_reports"><ControlCenterPage /></PermissionGate>} />
                <Route path="ai-hub" element={<PermissionGate permission="view_reports"><AiHubPage /></PermissionGate>} />
                <Route path="gilbert" element={<PermissionGate permission="view_reports"><GilbertPage /></PermissionGate>} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="users" element={<PermissionGate permission="manage_users"><UsersPage /></PermissionGate>} />
                <Route path="roles" element={<PermissionGate permission="assign_roles"><RolesPage /></PermissionGate>} />
                <Route path="academics" element={<PermissionGate permission="view_marks"><AcademicsPage /></PermissionGate>} />
                <Route path="class-operations" element={<RoleGate roles={['SuperAdmin', 'Headmaster', 'DOS', 'HOD', 'DOD']}><ClassOperationsPage /></RoleGate>} />
                <Route path="timetable" element={<RoleGate roles={['SuperAdmin', 'Headmaster', 'DOS', 'HOD', 'DOD']}><TimetablePage /></RoleGate>} />
                <Route path="content" element={<RoleGate roles={['SuperAdmin', 'Headmaster', 'ContentManager', 'DOS', 'DOD', 'HOD']}><ContentPage /></RoleGate>} />
                <Route path="campus-map" element={<RoleGate roles={['SuperAdmin', 'Headmaster', 'ContentManager']}><CampusMapManager /></RoleGate>} />
                <Route path="discipline" element={<PermissionGate permission="manage_discipline"><DisciplinePage /></PermissionGate>} />
                <Route path="finance" element={<PermissionGate permission="manage_finance"><FinancePage /></PermissionGate>} />
                <Route path="invite" element={<RoleGate roles={['SuperAdmin', 'Headmaster', 'AdmissionsOfficer', 'DOS', 'DOD', 'Bursar', 'HOD', 'Teacher', 'Student', 'StudentLeader', 'Animator', 'Animatress', 'ParentLeader', 'ContentManager']}><InvitePage /></RoleGate>} />
                {/* Moderation pages */}
                <Route path="testimonials" element={<RoleGate roles={['SuperAdmin', 'Headmaster', 'ContentManager', 'DOS']}><TestimonialsAdminPage /></RoleGate>} />
                <Route path="feedback" element={<RoleGate roles={['SuperAdmin', 'Headmaster', 'ContentManager', 'DOS']}><FeedbackAdminPage /></RoleGate>} />
                {/* Analytics */}
                <Route path="analytics" element={<RoleGate roles={['SuperAdmin', 'Headmaster', 'DOS', 'ContentManager']}><AnalyticsDashboard /></RoleGate>} />
              </Route>
              <Route path="/admin" element={<LegacyAdminRedirect />} />
              <Route path="/admin/campus" element={<Navigate to="/system/campus-map" replace />} />
              <Route path="/admin/board-management" element={<LegacyBoardManagementRedirect />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
