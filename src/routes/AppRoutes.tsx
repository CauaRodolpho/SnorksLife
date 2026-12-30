import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { AppLayout } from '@/layouts/AppLayout'
import { OnboardingGate } from '@/components/auth/OnboardingGate'
import { LoadingState } from '@/components/feedback/LoadingState'

const AuthPage = lazy(() => import('@/pages/AuthPage').then(m => ({ default: m.AuthPage })))
const VerifyEmailPage = lazy(() => import('@/pages/VerifyEmailPage').then(m => ({ default: m.VerifyEmailPage })))
const EmailCodePage = lazy(() => import('@/pages/EmailCodePage').then(m => ({ default: m.EmailCodePage })))
const FirebaseActionPage = lazy(() => import('@/pages/FirebaseActionPage').then(m => ({ default: m.FirebaseActionPage })))
const FirebaseRecoverPage = lazy(() => import('@/pages/FirebaseRecoverPage').then(m => ({ default: m.FirebaseRecoverPage })))
const DashboardPage = lazy(() => import('@/pages/DashboardPage').then(m => ({ default: m.DashboardPage })))
const FinancePage = lazy(() => import('@/pages/FinancePage').then(m => ({ default: m.FinancePage })))
const WorkoutsPage = lazy(() => import('@/pages/WorkoutsPage').then(m => ({ default: m.WorkoutsPage })))
const NutritionPage = lazy(() => import('@/pages/NutritionPage').then(m => ({ default: m.NutritionPage })))
const Rewards = lazy(() => import('@/features/automations/ActivityRulesPanel').then(m => ({ default: m.ActivityRulesPanel })))
const HabitsPage = lazy(() => import('@/pages/HabitsPage').then(m => ({ default: m.HabitsPage })))
const TasksPage = lazy(() => import('@/pages/TasksPage').then(m => ({ default: m.TasksPage })))
const GoalsPage = lazy(() => import('@/pages/GoalsPage').then(m => ({ default: m.GoalsPage })))
const CalendarPage = lazy(() => import('@/pages/CalendarPage').then(m => ({ default: m.CalendarPage })))
const AnalyticsPage = lazy(() => import('@/pages/AnalyticsPage').then(m => ({ default: m.AnalyticsPage })))
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then(m => ({ default: m.ProfilePage })))
const SettingsPage = lazy(() => import('@/pages/SettingsPage').then(m => ({ default: m.SettingsPage })))
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage').then(m => ({ default: m.NotificationsPage })))
const OnboardingPage = lazy(() => import('@/pages/OnboardingPage').then(m => ({ default: m.OnboardingPage })))
const AssistantPage = lazy(() => import('@/pages/AssistantPage').then(m => ({ default: m.AssistantPage })))
const AutomationsPage = lazy(() => import('@/pages/AutomationsPage').then(m => ({ default: m.AutomationsPage })))
const InsightsPage = lazy(() => import('@/pages/InsightsPage').then(m => ({ default: m.InsightsPage })))
const IntegrationsPage = lazy(() => import('@/pages/IntegrationsPage').then(m => ({ default: m.IntegrationsPage })))
const GuidePage = lazy(() => import('@/pages/GuidePage').then(m => ({ default: m.GuidePage })))
const LandingPage = lazy(() => import('@/pages/LandingPage').then(m => ({ default: m.LandingPage })))
const ServiceInfoPage = lazy(() => import('@/pages/ServiceInfoPage').then(m => ({ default: m.ServiceInfoPage })))
const RecoverPage = lazy(() => import('@/pages/RecoverPage').then(m => ({ default: m.RecoverPage })))
const DemoPage = lazy(() => import('@/pages/DemoPage').then(m => ({ default: m.DemoPage })))
const CaseStudyPage = lazy(() => import('@/pages/CaseStudyPage').then(m => ({ default: m.CaseStudyPage })))

const FitnessPlansPage = lazy(() => import('@/pages/FitnessPlansPage').then(m => ({ default: m.FitnessPlansPage })))
const LibraryPage = lazy(() => import('@/pages/LibraryPage').then(m => ({ default: m.LibraryPage })))
const FinancePlanningPage = lazy(() => import('@/pages/FinancePlanningPage').then(m => ({ default: m.FinancePlanningPage })))
const ProductivityPage = lazy(() => import('@/pages/ProductivityPage').then(m => ({ default: m.ProductivityPage })))

function PageFallback() {
  return <div className="py-16"><LoadingState /></div>
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/demo" element={<DemoPage />} />
        <Route path="/case-study" element={<CaseStudyPage />} />
        <Route path="/privacy" element={<ServiceInfoPage kind="privacy" />} />
        <Route path="/terms" element={<ServiceInfoPage kind="terms" />} />
        <Route path="/help" element={<ServiceInfoPage kind="help" />} />
        <Route path="/recover" element={<RecoverPage />} />
        <Route path="/recover/firebase" element={<FirebaseRecoverPage />} />
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/login/code" element={<EmailCodePage />} />
        <Route path="/auth/firebase/action" element={<FirebaseActionPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route element={<OnboardingGate />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/fitness-plans" element={<FitnessPlansPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/finance-planning" element={<FinancePlanningPage />} />
              <Route path="/productivity" element={<ProductivityPage />} />
              <Route path="/guide" element={<GuidePage />} />
              <Route path="/finance" element={<FinancePage />} />
              <Route path="/workouts" element={<WorkoutsPage />} />
              <Route path="/nutrition" element={<NutritionPage />} />
              <Route path="/rewards" element={<><h1 className="mb-6">Recompensas</h1><Rewards /></>} />
              <Route path="/habits" element={<HabitsPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/goals" element={<GoalsPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/automations" element={<AutomationsPage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/integrations" element={<IntegrationsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  )
}
