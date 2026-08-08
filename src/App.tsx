import { useEffect, lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import PublicLayout from '@/components/layout/PublicLayout'
import AppLayout from '@/components/layout/AppLayout'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'

// Public (marketing)
const LandingPage = lazy(() => import('@/pages/public/LandingPage'))
const ContactPage = lazy(() => import('@/pages/public/ContactPage'))

// Auth (blank)
const LoginPage = lazy(() => import('@/pages/public/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('@/pages/public/ForgotPasswordPage'))

// App (authenticated)
const DashboardPage = lazy(() => import('@/pages/app/DashboardPage'))
const ProjectsPage = lazy(() => import('@/pages/app/ProjectsPage'))
const BoardPage = lazy(() => import('@/pages/app/BoardPage'))
const TaskDetailPage = lazy(() => import('@/pages/app/TaskDetailPage'))
const MyTasksPage = lazy(() => import('@/pages/app/MyTasksPage'))
const CalendarPage = lazy(() => import('@/pages/app/CalendarPage'))
const TimelinePage = lazy(() => import('@/pages/app/TimelinePage'))
const TeamPage = lazy(() => import('@/pages/app/TeamPage'))
const SettingsPage = lazy(() => import('@/pages/app/SettingsPage'))
const NotFoundPage = lazy(() => import('@/pages/app/NotFoundPage'))

function RequireAuth({ children }: { children: ReactNode }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated())
  const location = useLocation()
  if (!isAuth) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }
  return <>{children}</>
}

function PageLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center" style={{ backgroundColor: 'var(--tx-body-bg)' }}>
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  )
}

export default function App() {
  const applyTheme = useUiStore((s) => s.applyTheme)

  useEffect(() => {
    applyTheme()
    document.title = 'Projetos — Kanban & Tarefas'
  }, [applyTheme])

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public site */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/contato" element={<ContactPage />} />
        </Route>

        {/* Auth (blank layout) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
        <Route path="/esqueci-senha" element={<ForgotPasswordPage />} />

        {/* App (guarded, sidebar layout) */}
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="projetos" element={<ProjectsPage />} />
          <Route path="quadro/:id" element={<BoardPage />} />
          <Route path="tarefa/:id" element={<TaskDetailPage />} />
          <Route path="minhas-tarefas" element={<MyTasksPage />} />
          <Route path="calendario" element={<CalendarPage />} />
          <Route path="timeline" element={<TimelinePage />} />
          <Route path="equipe" element={<TeamPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
