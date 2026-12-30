import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as WorkspaceToaster } from '@/components/ui/sonner';
import { CookieConsent } from '@/components/CookieConsent';
import { InstallPrompt } from '@/components/PWA/InstallPrompt';
import { OfflineBanner } from '@/components/PWA/OfflineBanner';
import { AuthProvider } from '@/components/Auth/AuthProvider';
import { ThemeProvider } from '@/contexts/ThemeContext';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import PostLoginGate from '@/components/Auth/PostLoginGate';
import StudentFeatureGate from '@/components/Auth/StudentFeatureGate';
import WorkspaceRouteGate from '@/components/Auth/WorkspaceRouteGate';
import { MainLayout } from '@/components/Layout/MainLayout';
import { LogoLoader } from '@/components/UI/LogoLoader';
import ErrorBoundary from '@/components/ErrorBoundary';
import DemoBanner from '@/components/Auth/DemoBanner';
import RoleGuard from '@/components/Auth/RoleGuard';
import ScrollToTop from '@/components/ScrollToTop';
import AppBootstrap from '@/components/AppBootstrap';
import { FeatureFlagProvider } from '@/hooks/useFeatureFlags';
import { FocusModeProvider } from '@/hooks/useFocusMode';

// Stakeholders allowed to access ECZ content (K-12 only)
const ECZ_ROLES = ['student', 'teacher', 'guardian', 'institution', 'ministry'] as const;

// Core Pages (eagerly loaded)
import Index from '@/pages/Index';
import AuthPage from '@/pages/AuthPage';
import NotFound from '@/pages/NotFound';

// Lazy: public
const ChooseRolePage = React.lazy(() => import('@/pages/ChooseRolePage'));
const ParentAuthPage = React.lazy(() => import('@/pages/parents/ParentAuthPage'));
const ParentInvitePage = React.lazy(() => import('@/pages/parents/ParentInvitePage'));
const ParentChildProfilePage = React.lazy(() => import('@/pages/parents/ParentChildProfilePage'));
const PasswordResetPage = React.lazy(() => import('@/pages/PasswordResetPage'));
const About = React.lazy(() => import('@/pages/About'));
const Contact = React.lazy(() => import('@/pages/Contact'));
const Privacy = React.lazy(() => import('@/pages/Privacy'));
const Terms = React.lazy(() => import('@/pages/Terms'));
const AdminConsolePage = React.lazy(() => import('@/pages/AdminConsolePage'));
const OAuthConsent = React.lazy(() => import('@/pages/OAuthConsent'));

// Lazy: Hub pages
const Dashboard = React.lazy(() => import('@/pages/Dashboard'));
const AcademicResultsPage = React.lazy(() => import('@/pages/AcademicResultsPage'));
const LearnHub = React.lazy(() => import('@/pages/hubs/LearnHub'));
const CurriculumPage = React.lazy(() => import('@/pages/CurriculumPage'));
const AIHub = React.lazy(() => import('@/pages/hubs/AIHub'));
const PrepareHub = React.lazy(() => import('@/pages/hubs/PrepareHub'));
const SynapseAIHub = React.lazy(() => import('@/pages/hubs/SynapseAIHub'));
const PracticeHub = React.lazy(() => import('@/pages/hubs/PracticeHub'));

const ProgressHub = React.lazy(() => import('@/pages/hubs/ProgressHub'));
const ProfileHub = React.lazy(() => import('@/pages/hubs/ProfileHub'));
const ECZHub = React.lazy(() => import('@/pages/hubs/ECZHub'));
const TeachHub = React.lazy(() => import('@/pages/hubs/TeachHub'));
const MasteryEntryPage = React.lazy(() => import('@/pages/MasteryEntryPage'));
const SchoolSettingsPage = React.lazy(() => import('@/pages/SchoolSettingsPage'));
const TeacherDashboardV2 = React.lazy(() => import('@/pages/teacher/TeacherDashboardV2'));
const TeacherClassesPage = React.lazy(() => import('@/pages/teacher/TeacherClassesPage'));
const TeacherStudentsPage = React.lazy(() => import('@/pages/teacher/TeacherStudentsPage'));
const TeacherLessonsPage = React.lazy(() => import('@/pages/teacher/TeacherLessonsPage'));
const TeacherCopilotPage = React.lazy(() => import('@/pages/teacher/TeacherCopilotPage'));
const TeacherProfilePage = React.lazy(() => import('@/pages/teacher/TeacherProfilePage'));
const TeacherGradingQueuePage = React.lazy(() => import('@/pages/teacher/TeacherGradingQueuePage'));
const TeacherClassManagerPage = React.lazy(() => import('@/pages/teacher/TeacherClassManagerPage'));
const SharedLibraryPage = React.lazy(() => import('@/pages/SharedLibraryPage'));
const WorkspaceResourcesPage = React.lazy(() => import('@/pages/WorkspaceResourcesPage'));
const CommunityRepoPage = React.lazy(() => import('@/pages/community/CommunityRepoPage'));
const FamilyHub = React.lazy(() => import('@/pages/hubs/FamilyHub'));
const MinistryHub = React.lazy(() => import('@/pages/hubs/MinistryHub'));
const AdminHub = React.lazy(() => import('@/pages/hubs/AdminHub'));
const SetupSchedulePage = React.lazy(() => import('@/pages/SetupSchedulePage'));
const StudyGroupsHubPage = React.lazy(() => import('@/pages/StudyGroupsHubPage'));
const GroupChatPage = React.lazy(() => import('@/pages/GroupChatPage'));
const GroupFilesPage = React.lazy(() => import('@/pages/GroupFilesPage'));
const GroupVideoPage = React.lazy(() => import('@/pages/GroupVideoPage'));
const GroupWorkspacePage = React.lazy(() => import('@/pages/GroupWorkspacePage'));
const SchoolAnnouncementsPage = React.lazy(() => import('@/pages/SchoolAnnouncementsPage'));
const ToolsHub = React.lazy(() => import('@/pages/hubs/ToolsHub'));
const PilotControlPage = React.lazy(() => import('@/pages/PilotControlPage'));
const ResourceRepositoryPage = React.lazy(() => import('@/pages/ResourceRepositoryPage'));
const StudyHub = React.lazy(() => import('@/pages/hubs/StudyHub'));
const TeacherNotesRepoPage = React.lazy(() => import('@/pages/TeacherNotesRepoPage'));
const TeacherSpecializationPage = React.lazy(() => import('@/pages/TeacherSpecializationPage'));
const ResourceLibraryHubPage = React.lazy(() => import('@/pages/ResourceLibraryHubPage'));
const MyMaterialsPage = React.lazy(() => import('@/pages/MyMaterialsPage'));
const TeacherMyClassesPage = React.lazy(() => import('@/pages/TeacherMyClassesPage'));
const TeacherGradebookStandalone = React.lazy(() => import('@/pages/TeacherGradebookPage'));
const TeacherAttendanceStandalone = React.lazy(() => import('@/pages/TeacherAttendanceQRPage'));
const TeacherCommunicationPage = React.lazy(() => import('@/pages/TeacherCommunicationPage'));

const SchoolAdminTeachersPage = React.lazy(() => import('@/pages/SchoolAdminTeachersPage'));

// Lazy: Dynamic detail pages (keep standalone)
const CourseDetailPage = React.lazy(() => import('@/pages/CourseDetailPage'));
const AssignmentPage = React.lazy(() => import('@/pages/AssignmentPage'));
const AssessmentTakingPage = React.lazy(() => import('@/pages/AssessmentTakingPage'));
const AssessmentResultsPage = React.lazy(() => import('@/pages/AssessmentResultsPage'));
const CreateCoursePage = React.lazy(() => import('@/pages/CreateCoursePage'));
const StudyGroupChatPage = React.lazy(() => import('@/pages/StudyGroupChatPage'));
const PdfAnnotatorPage = React.lazy(() => import('@/pages/PdfAnnotatorPage'));
const DocumentScannerPage = React.lazy(() => import('@/pages/DocumentScannerPage'));
const StudyGroupRoomPage = React.lazy(() => import('@/pages/StudyGroupRoomPage'));
const DemoRolePicker = React.lazy(() => import('@/pages/DemoRolePicker'));
const SnapAndSolvePage = React.lazy(() => import('@/pages/SnapAndSolvePage'));
const TeacherTestGeneratorPage = React.lazy(() => import('@/pages/TeacherTestGeneratorPage'));

// New specialist pages
const StudentLearningHubPage = React.lazy(() => import('@/pages/StudentLearningHubPage'));
const StudyRoomPage = React.lazy(() => import('@/pages/StudyRoomPage'));
const StudyDashboardPage = React.lazy(() => import('@/pages/study/StudyDashboardPage'));
const StudyCoursePage = React.lazy(() => import('@/pages/study/StudyCoursePage'));
const StudyResourcePage = React.lazy(() => import('@/pages/study/StudyResourcePage'));
const KnowYourStuffPage = React.lazy(() => import('@/pages/study/KnowYourStuffPage'));
const PageProfilePage = React.lazy(() => import('@/pages/community/PageProfilePage'));

const StudentAnalyticsPage = React.lazy(() => import('@/pages/StudentAnalyticsPage'));
const StudentQuizzesPage = React.lazy(() => import('@/pages/StudentQuizzesPage'));
const AITeacherSuitePage = React.lazy(() => import('@/pages/AITeacherSuitePage'));
const TeacherCompletionsPage = React.lazy(() => import('@/pages/TeacherCompletionsPage'));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

const PG = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute><PostLoginGate><WorkspaceRouteGate><MainLayout><StudentFeatureGate>{children}</StudentFeatureGate></MainLayout></WorkspaceRouteGate></PostLoginGate></ProtectedRoute>
);

const SuspenseWrap = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><LogoLoader text="Loading..." /></div>}>
    {children}
  </Suspense>
);

function App() {
  return (
    <ErrorBoundary>
    <ThemeProvider>
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
       <FeatureFlagProvider>
        <FocusModeProvider>
        <Router>
          <ScrollToTop />
          <AppBootstrap />
          <DemoBanner />
          <SuspenseWrap>
            <Routes>
              {/* Public */}
              <Route path="/" element={<Index />} />
              <Route path="/index" element={<Navigate to="/dashboard" replace />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/login" element={<AuthPage />} />
              <Route path="/signup" element={<AuthPage />} />
              <Route path="/parents" element={<ParentAuthPage />} />
              <Route path="/parents/login" element={<ParentAuthPage />} />
              <Route path="/parents/join/:code" element={<ParentInvitePage />} />
              <Route path="/parents/dashboard" element={<Navigate to="/family" replace />} />
              <Route path="/family/child/:studentId" element={<PG><RoleGuard allow={['guardian']}><ParentChildProfilePage /></RoleGuard></PG>} />

              <Route path="/password-reset" element={<PasswordResetPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/demo" element={<DemoRolePicker />} />
              <Route path="/try" element={<DemoRolePicker />} />
              <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
              <Route path="/choose-role" element={<ProtectedRoute><ChooseRolePage /></ProtectedRoute>} />
              <Route path="/setup" element={<Navigate to="/profile" replace />} />
              <Route path="/setup-extras" element={<Navigate to="/profile" replace />} />
              <Route path="/admin-console" element={<ProtectedRoute><MainLayout><AdminConsolePage /></MainLayout></ProtectedRoute>} />

              {/* ─── Hub Pages ─────────────────────────────────── */}
              <Route path="/dashboard" element={<PG><Dashboard /></PG>} />
              <Route path="/academic-results" element={<PG><AcademicResultsPage /></PG>} />
              <Route path="/learn" element={<PG><LearnHub /></PG>} />
              <Route path="/curriculum" element={<PG><CurriculumPage /></PG>} />
              <Route path="/ai" element={<PG><AIHub /></PG>} />
              <Route path="/synapse" element={<PG><SynapseAIHub /></PG>} />
              <Route path="/practice" element={<PG><PracticeHub /></PG>} />

              <Route path="/prepare" element={<PG><PrepareHub /></PG>} />
              <Route path="/progress" element={<PG><ProgressHub /></PG>} />
              <Route path="/profile" element={<PG><ProfileHub /></PG>} />
              <Route path="/ecz" element={<PG><RoleGuard allow={[...ECZ_ROLES]}><ECZHub /></RoleGuard></PG>} />
              <Route path="/teach" element={<PG><RoleGuard allow={['teacher','institution']}><TeachHub /></RoleGuard></PG>} />
              <Route path="/teach/mastery" element={<PG><RoleGuard allow={['teacher']}><MasteryEntryPage /></RoleGuard></PG>} />
              <Route path="/school/settings" element={<PG><RoleGuard allow={['institution','teacher']}><SchoolSettingsPage /></RoleGuard></PG>} />
              {/* New polished Teacher Suite v2 */}
              <Route path="/teacher" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherDashboardV2 /></RoleGuard></PG>} />
              <Route path="/teacher/classes" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherClassesPage /></RoleGuard></PG>} />
              <Route path="/teacher/students" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherStudentsPage /></RoleGuard></PG>} />
              <Route path="/teacher/lessons" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherLessonsPage /></RoleGuard></PG>} />
              <Route path="/teacher/copilot" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherCopilotPage /></RoleGuard></PG>} />
              <Route path="/teacher/profile" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherProfilePage /></RoleGuard></PG>} />
              <Route path="/teacher/grading-queue" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherGradingQueuePage /></RoleGuard></PG>} />
              <Route path="/teacher/class-manager" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherClassManagerPage /></RoleGuard></PG>} />
              <Route path="/library" element={<PG><SharedLibraryPage /></PG>} />
              <Route path="/teacher/assignments" element={<Navigate to="/teach?tab=assignments" replace />} />
              <Route path="/teacher/gradebook" element={<Navigate to="/gradebook" replace />} />
              <Route path="/teacher/attendance" element={<Navigate to="/attendance" replace />} />
              <Route path="/teacher/reports" element={<Navigate to="/teach?tab=analytics" replace />} />
              <Route path="/teacher/resources" element={<Navigate to="/teach?tab=resources" replace />} />
              <Route path="/teacher/communications" element={<Navigate to="/communication" replace />} />
              <Route path="/teacher-notes-repo" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherNotesRepoPage /></RoleGuard></PG>} />
              <Route path="/teacher-specialization" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherSpecializationPage /></RoleGuard></PG>} />
              <Route path="/teacher-classes" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherMyClassesPage /></RoleGuard></PG>} />
              <Route path="/gradebook" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherGradebookStandalone /></RoleGuard></PG>} />
              <Route path="/attendance" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherAttendanceStandalone /></RoleGuard></PG>} />
              <Route path="/communication" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherCommunicationPage /></RoleGuard></PG>} />
              <Route path="/teacher/completions" element={<PG><RoleGuard allow={['teacher','institution']}><TeacherCompletionsPage /></RoleGuard></PG>} />
              <Route path="/student/learn" element={<PG><StudentLearningHubPage /></PG>} />
              <Route path="/student/analytics" element={<PG><StudentAnalyticsPage /></PG>} />
              <Route path="/student/quizzes" element={<PG><StudentQuizzesPage /></PG>} />
              <Route path="/study" element={<PG><React.Suspense fallback={null}><StudyDashboardPage /></React.Suspense></PG>} />
              <Route path="/study/course/:courseId" element={<PG><React.Suspense fallback={null}><StudyCoursePage /></React.Suspense></PG>} />
              <Route path="/study/resource/:resourceId" element={<PG><React.Suspense fallback={null}><StudyResourcePage /></React.Suspense></PG>} />
              <Route path="/know-your-stuff" element={<PG><React.Suspense fallback={null}><KnowYourStuffPage /></React.Suspense></PG>} />
              <Route path="/page/:handle" element={<PG><React.Suspense fallback={null}><PageProfilePage /></React.Suspense></PG>} />

              <Route path="/lecture" element={<Navigate to="/prepare?tab=notes" replace />} />
              <Route path="/medical/patients" element={<Navigate to="/medical-patients" replace />} />
              <Route path="/medical/consults" element={<Navigate to="/medical?tab=cases" replace />} />
              <Route path="/medical/sandbox" element={<Navigate to="/medical?tab=simulator" replace />} />
              <Route path="/medical/cpd" element={<Navigate to="/medical-cpd" replace />} />
              <Route path="/medical/library" element={<Navigate to="/learn?tab=catalog" replace />} />
              <Route path="/medical/drugs" element={<Navigate to="/medical?tab=drugs" replace />} />
              <Route path="/medical/protocols" element={<Navigate to="/medical?tab=notes" replace />} />
              <Route path="/medical/referrals" element={<Navigate to="/medical?tab=cases" replace />} />
              <Route path="/medical/cases" element={<Navigate to="/medical?tab=cases" replace />} />
              <Route path="/ngo/projects" element={<Navigate to="/ngo?tab=programs" replace />} />
              <Route path="/skills-lab" element={<Navigate to="/skills-paths" replace />} />
              <Route path="/skill-passport" element={<Navigate to="/skills-portfolio" replace />} />
              <Route path="/learning-paths" element={<Navigate to="/skills-paths" replace />} />
              <Route path="/study-room" element={<PG><StudyRoomPage /></PG>} />

              <Route path="/school-teachers" element={<PG><RoleGuard allow={['institution','ministry']}><Navigate to="/dashboard?view=teachers" replace /></RoleGuard></PG>} />
              <Route path="/resource-library" element={<PG><ResourceLibraryHubPage /></PG>} />
              <Route path="/my-materials" element={<PG><MyMaterialsPage /></PG>} />
              <Route path="/family" element={<PG><RoleGuard allow={['guardian']}><FamilyHub /></RoleGuard></PG>} />
              <Route path="/ministry" element={<PG><RoleGuard allow={['ministry']}><MinistryHub /></RoleGuard></PG>} />
              <Route path="/admin" element={<PG><RoleGuard allow={['institution','ministry']}><AdminHub /></RoleGuard></PG>} />
              <Route path="/setup-schedule" element={<PG><SetupSchedulePage /></PG>} />
              <Route path="/groups" element={<PG><StudyGroupsHubPage /></PG>} />
             <Route path="/group/:groupId" element={<PG><GroupWorkspacePage /></PG>} />
             <Route path="/study-room/:groupId" element={<PG><StudyGroupRoomPage /></PG>} />
              <Route path="/group/:groupId/chat" element={<PG><GroupWorkspacePage /></PG>} />
              <Route path="/group/:groupId/files" element={<PG><GroupWorkspacePage /></PG>} />
              <Route path="/group/:groupId/video" element={<PG><GroupWorkspacePage /></PG>} />
              <Route path="/school-announcements" element={<PG><SchoolAnnouncementsPage /></PG>} />
              <Route path="/tools" element={<PG><ToolsHub /></PG>} />

              {/* Splash tile hubs */}
              <Route path="/study" element={<PG><StudyHub /></PG>} />

              {/* Healthcare tools */}

              {/* Developer tools */}

              {/* New specialist inner pages */}
              <Route path="/ai-teacher-suite" element={<PG><AITeacherSuitePage /></PG>} />
              <Route path="/business-suite" element={<Navigate to="/ai-business-suite" replace />} />


              {/* Tools & Resources — redirect overlapping tool routes to unified hub */}
              <Route path="/all-tools" element={<Navigate to="/tools" replace />} />
              <Route path="/resources" element={<PG><WorkspaceResourcesPage /></PG>} />
              <Route path="/tools-hub" element={<Navigate to="/tools" replace />} />
              <Route path="/study-tools" element={<Navigate to="/tools" replace />} />
              <Route path="/ai-tools" element={<Navigate to="/tools" replace />} />

              {/* ─── Dynamic Detail Pages ──────────────────────── */}
              <Route path="/course/:courseId" element={<PG><CourseDetailPage /></PG>} />
              <Route path="/course/:courseId/assignments" element={<PG><AssignmentPage /></PG>} />
              <Route path="/assessment/:assessmentId" element={<PG><AssessmentTakingPage /></PG>} />
              <Route path="/assessment-results/:attemptId" element={<PG><AssessmentResultsPage /></PG>} />
              <Route path="/create-course" element={<PG><CreateCoursePage /></PG>} />
              <Route path="/study-chat" element={<PG><StudyGroupChatPage /></PG>} />

              {/* ─── Backwards Compatibility Redirects ─────────── */}
              {/* Learning */}
              <Route path="/my-courses" element={<Navigate to="/learn?tab=my-courses" replace />} />
              <Route path="/course-catalog" element={<Navigate to="/learn?tab=catalog" replace />} />
              <Route path="/courses" element={<Navigate to="/learn?tab=my-courses" replace />} />
              <Route path="/lessons" element={<Navigate to="/learn?tab=lessons" replace />} />
              <Route path="/video-learning" element={<Navigate to="/learn?tab=videos" replace />} />
              <Route path="/youtube-learning" element={<Navigate to="/learn?tab=youtube" replace />} />
              <Route path="/live-learning" element={<Navigate to="/learn?tab=live" replace />} />

              {/* AI */}
              <Route path="/flashcards" element={<Navigate to="/ai?tab=flashcards" replace />} />
              <Route path="/ai-tutor" element={<Navigate to="/ai?tab=tutor" replace />} />
              <Route path="/multi-ai-tutor" element={<Navigate to="/ai?tab=tutor" replace />} />
              <Route path="/ai-quiz" element={<Navigate to="/ai?tab=quiz" replace />} />
              <Route path="/mind-maps" element={<Navigate to="/ai?tab=mind-maps" replace />} />
              <Route path="/teach-back" element={<Navigate to="/ai?tab=teach-back" replace />} />
              <Route path="/comprehensive-ai" element={<Navigate to="/ai?tab=workspace" replace />} />
              <Route path="/study-assistant" element={<Navigate to="/ai?tab=chat" replace />} />
              <Route path="/learning-path" element={<Navigate to="/ai?tab=chat" replace />} />
              <Route path="/adaptive-difficulty" element={<Navigate to="/ai?tab=chat" replace />} />

              {/* Prepare */}
              <Route path="/study-planner" element={<Navigate to="/prepare?tab=planner" replace />} />
              <Route path="/focus-mode" element={<Navigate to="/prepare?tab=focus" replace />} />
              <Route path="/my-notes" element={<Navigate to="/prepare?tab=notes" replace />} />
              <Route path="/goals" element={<Navigate to="/prepare?tab=goals" replace />} />
              <Route path="/pomodoro" element={<Navigate to="/prepare?tab=pomodoro" replace />} />
              <Route path="/journaling" element={<Navigate to="/prepare?tab=journal" replace />} />
              <Route path="/journal" element={<Navigate to="/prepare?tab=journal" replace />} />
              <Route path="/bookmarks" element={<Navigate to="/prepare?tab=bookmarks" replace />} />
              <Route path="/student-notes" element={<Navigate to="/prepare?tab=notes" replace />} />
              <Route path="/voice-notes" element={<Navigate to="/prepare?tab=notes" replace />} />
              <Route path="/knowledge-hub" element={<Navigate to="/prepare?tab=notes" replace />} />
              <Route path="/recent-notes" element={<Navigate to="/prepare?tab=notes" replace />} />
              <Route path="/flashcards-review" element={<Navigate to="/ai?tab=flashcards" replace />} />
              <Route path="/smart-tools" element={<Navigate to="/tools" replace />} />
              <Route path="/scan" element={<PG><DocumentScannerPage /></PG>} />
              <Route path="/document-scanner" element={<PG><DocumentScannerPage /></PG>} />
              <Route path="/pdf-reader" element={<PG><PdfAnnotatorPage /></PG>} />
              <Route path="/pdf-annotator" element={<PG><PdfAnnotatorPage /></PG>} />
              <Route path="/snap-solve" element={<PG><SnapAndSolvePage /></PG>} />
              <Route path="/snap" element={<PG><SnapAndSolvePage /></PG>} />
              <Route path="/teacher-test-generator" element={<PG><TeacherTestGeneratorPage /></PG>} />
              <Route path="/test-generator" element={<PG><TeacherTestGeneratorPage /></PG>} />
              <Route path="/ai-chat" element={<Navigate to="/ai?tab=chat" replace />} />
              <Route path="/ai-assistant" element={<Navigate to="/ai?tab=chat" replace />} />
              <Route path="/subjects" element={<Navigate to="/learn?tab=subjects" replace />} />
              <Route path="/tools/periodic-table" element={<Navigate to="/tools?tab=periodic-table" replace />} />
              <Route path="/tools/calculator" element={<Navigate to="/tools?tab=calculator" replace />} />

              {/* Connect */}
              <Route path="/messenger" element={<Navigate to="/connect?tab=messenger" replace />} />
              <Route path="/study-groups" element={<Navigate to="/connect?tab=groups" replace />} />
              <Route path="/community" element={<PG><CommunityRepoPage /></PG>} />
              <Route path="/mentorship-hub" element={<Navigate to="/connect?tab=mentorship" replace />} />
              <Route path="/mentorship" element={<Navigate to="/connect?tab=mentorship" replace />} />
              <Route path="/social-feed" element={<Navigate to="/connect?tab=community" replace />} />
              <Route path="/communication-hub" element={<Navigate to="/connect?tab=messenger" replace />} />

              {/* Progress */}
              <Route path="/analytics" element={<Navigate to="/progress?tab=analytics" replace />} />
              <Route path="/achievements" element={<Navigate to="/progress?tab=achievements" replace />} />
              <Route path="/leaderboard" element={<Navigate to="/progress?tab=leaderboard" replace />} />
              <Route path="/certificates" element={<Navigate to="/progress?tab=certificates" replace />} />

              {/* Profile */}
              <Route path="/settings" element={<Navigate to="/profile?tab=settings" replace />} />
              <Route path="/notifications" element={<Navigate to="/profile?tab=notifications" replace />} />
              <Route path="/personalization" element={<Navigate to="/profile?tab=settings" replace />} />

              {/* ECZ */}
              <Route path="/ecz-past-papers" element={<Navigate to="/ecz?tab=papers" replace />} />
              <Route path="/ecz-exam-simulator" element={<Navigate to="/ecz?tab=simulator" replace />} />
              <Route path="/ecz-videos" element={<Navigate to="/ecz?tab=videos" replace />} />
              <Route path="/ecz-practice-quiz" element={<Navigate to="/ecz?tab=quiz" replace />} />
              <Route path="/ecz-resource-library" element={<Navigate to="/ecz?tab=resources" replace />} />
              <Route path="/zambian-resources" element={<Navigate to="/ecz?tab=resources" replace />} />

              {/* Video — unified watch page */}
              <Route path="/video-learning" element={<Navigate to="/watch" replace />} />
              <Route path="/youtube-learning" element={<Navigate to="/watch" replace />} />
              <Route path="/student-videos" element={<Navigate to="/watch" replace />} />
              <Route path="/role-videos" element={<Navigate to="/watch" replace />} />

              {/* Teacher */}
              <Route path="/teacher-gradebook" element={<Navigate to="/teach?tab=gradebook" replace />} />
              <Route path="/teacher-lesson-plan" element={<Navigate to="/teach?tab=lesson-plans" replace />} />
              <Route path="/teacher-analytics" element={<Navigate to="/teach?tab=analytics" replace />} />
              <Route path="/teacher-announcements" element={<Navigate to="/teach?tab=announcements" replace />} />
              <Route path="/teacher-attendance-qr" element={<Navigate to="/teach?tab=attendance" replace />} />
              <Route path="/teacher-dashboard" element={<Navigate to="/dashboard" replace />} />
              <Route path="/lesson-planner" element={<Navigate to="/teach?tab=lesson-plans" replace />} />
              <Route path="/scheme-of-work" element={<Navigate to="/teach?tab=scheme-of-work" replace />} />
              <Route path="/ai-lesson-generator" element={<Navigate to="/teach?tab=lesson-plans" replace />} />
              <Route path="/calendar" element={<Navigate to="/prepare?tab=planner" replace />} />
              <Route path="/assignments" element={<Navigate to="/teach?tab=announcements" replace />} />

              {/* Guardian */}
              <Route path="/parent-children" element={<Navigate to="/family?tab=children" replace />} />
              <Route path="/parent-grades" element={<Navigate to="/family?tab=grades" replace />} />
              <Route path="/parental-controls" element={<Navigate to="/family?tab=controls" replace />} />
              <Route path="/guardian-homework" element={<Navigate to="/family?tab=homework" replace />} />
              <Route path="/guardian-rewards" element={<Navigate to="/family?tab=rewards" replace />} />
              <Route path="/guardian-activity-feed" element={<Navigate to="/family?tab=activity" replace />} />
              <Route path="/guardian-digest" element={<Navigate to="/family?tab=activity" replace />} />
              <Route path="/guardian-reports" element={<Navigate to="/family?tab=grades" replace />} />
              <Route path="/guardian-link" element={<Navigate to="/family?tab=children" replace />} />
              <Route path="/guardian-study-comparison" element={<Navigate to="/family?tab=grades" replace />} />
              <Route path="/parent-alerts" element={<Navigate to="/family?tab=activity" replace />} />
              <Route path="/parent-messages" element={<Navigate to="/connect?tab=messenger" replace />} />
              <Route path="/parent-progress" element={<Navigate to="/family?tab=grades" replace />} />
              <Route path="/parent-attendance" element={<Navigate to="/family?tab=activity" replace />} />
              <Route path="/parent-school-updates" element={<Navigate to="/family?tab=activity" replace />} />
              <Route path="/parent-teacher-contact" element={<Navigate to="/connect?tab=messenger" replace />} />
              <Route path="/ecz-parent-support" element={<Navigate to="/ecz" replace />} />
              <Route path="/ecz-parent-teacher" element={<Navigate to="/connect?tab=messenger" replace />} />
              <Route path="/parent-dashboard" element={<Navigate to="/dashboard" replace />} />

              {/* Ministry */}
              <Route path="/ministry-dashboard" element={<Navigate to="/ministry?tab=overview" replace />} />
              <Route path="/ministry/schools" element={<Navigate to="/ministry?tab=schools" replace />} />
              <Route path="/ministry/ecz-analytics" element={<Navigate to="/ministry?tab=analytics" replace />} />
              <Route path="/ministry/policies" element={<Navigate to="/ministry?tab=policy" replace />} />
              <Route path="/ministry/budget" element={<Navigate to="/ministry?tab=budget" replace />} />
              <Route path="/ministry/reports" element={<Navigate to="/ministry?tab=reports" replace />} />
              <Route path="/ministry/live-stats" element={<Navigate to="/ministry?tab=live" replace />} />

              {/* Admin */}
              <Route path="/school-admin" element={<Navigate to="/admin?tab=overview" replace />} />
              <Route path="/admin/users" element={<Navigate to="/admin?tab=users" replace />} />
              <Route path="/admin/curriculum" element={<Navigate to="/admin?tab=curriculum" replace />} />
              <Route path="/admin/scheduling" element={<Navigate to="/admin?tab=scheduling" replace />} />
              <Route path="/admin/analytics" element={<Navigate to="/admin?tab=analytics" replace />} />

              {/* Operations */}
              <Route path="/pilot" element={<PG><PilotControlPage /></PG>} />
              <Route path="/repository" element={<PG><ResourceRepositoryPage /></PG>} />
              <Route path="/repository/:folder" element={<PG><ResourceRepositoryPage /></PG>} />

              {/* 404 */}
              {/* Removed off-vision features */}
              <Route path="/connect" element={<Navigate to="/dashboard" replace />} />
              <Route path="/watch" element={<Navigate to="/dashboard" replace />} />
              <Route path="/watch/:videoId" element={<Navigate to="/dashboard" replace />} />
              <Route path="/entrepreneur-funding" element={<Navigate to="/dashboard" replace />} />
              <Route path="/entrepreneur-network" element={<Navigate to="/dashboard" replace />} />
              <Route path="/cybersecurity" element={<Navigate to="/dashboard" replace />} />
              <Route path="/cyber-terminal" element={<Navigate to="/dashboard" replace />} />
              <Route path="/cyber-soc" element={<Navigate to="/dashboard" replace />} />
              <Route path="/cyber-skills" element={<Navigate to="/dashboard" replace />} />
              <Route path="/entrepreneur" element={<Navigate to="/dashboard" replace />} />
              <Route path="/ngo" element={<Navigate to="/dashboard" replace />} />
              <Route path="/video-rooms" element={<Navigate to="/dashboard" replace />} />
              <Route path="/donor-impact" element={<Navigate to="/dashboard" replace />} />
              <Route path="/free-courses" element={<Navigate to="/dashboard" replace />} />
              <Route path="/free-courses/:courseId" element={<Navigate to="/dashboard" replace />} />
              <Route path="/medical" element={<Navigate to="/dashboard" replace />} />
              <Route path="/developer" element={<Navigate to="/dashboard" replace />} />
              <Route path="/medical-case-simulator" element={<Navigate to="/dashboard" replace />} />
              <Route path="/medical-case-log" element={<Navigate to="/dashboard" replace />} />
              <Route path="/medical-clinical-notes" element={<Navigate to="/dashboard" replace />} />
              <Route path="/medical-rotations" element={<Navigate to="/dashboard" replace />} />
              <Route path="/medical-drug-reference" element={<Navigate to="/dashboard" replace />} />
              <Route path="/developer-ide" element={<Navigate to="/dashboard" replace />} />
              <Route path="/developer-projects" element={<Navigate to="/dashboard" replace />} />
              <Route path="/developer-code-review" element={<Navigate to="/dashboard" replace />} />
              <Route path="/developer-challenges" element={<Navigate to="/dashboard" replace />} />
              <Route path="/medical-cpd" element={<Navigate to="/dashboard" replace />} />
              <Route path="/medical-patients" element={<Navigate to="/dashboard" replace />} />
              <Route path="/entrepreneur-cofounders" element={<Navigate to="/dashboard" replace />} />
              <Route path="/entrepreneur-pitch" element={<Navigate to="/dashboard" replace />} />
              <Route path="/developer-bounties" element={<Navigate to="/dashboard" replace />} />
              <Route path="/developer-reputation" element={<Navigate to="/dashboard" replace />} />
              <Route path="/skills-paths" element={<Navigate to="/dashboard" replace />} />
              <Route path="/skills-portfolio" element={<Navigate to="/dashboard" replace />} />
              <Route path="/ai-business-suite" element={<Navigate to="/dashboard" replace />} />
              <Route path="/ai-medical-suite" element={<Navigate to="/dashboard" replace />} />
              <Route path="/ai-developer-suite" element={<Navigate to="/dashboard" replace />} />
              <Route path="/ai-ngo-suite" element={<Navigate to="/dashboard" replace />} />
              <Route path="/ai-skills-suite" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </SuspenseWrap>
          <Toaster />
          <WorkspaceToaster />
          <CookieConsent />
          <InstallPrompt />
          <OfflineBanner />
        </Router>
        </FocusModeProvider>
       </FeatureFlagProvider>
      </QueryClientProvider>
    </AuthProvider>
    </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
