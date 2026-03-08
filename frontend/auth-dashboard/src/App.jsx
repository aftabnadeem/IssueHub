import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { ProtectedRoute, PublicRoute } from '@/components/layout/ProtectedRoute'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import DashboardPage from '@/pages/DashboardPage'
import {
  AnalyticsPage, UsersPage, ReportsPage,
  NotificationsPage, SettingsPage,
} from '@/pages/PlaceholderPages'
import ProjectsPage from '@/pages/projects/ProjectsPage'
import ProjectDetailPage from '@/pages/projects/ProjectDetailPage'
import InvitesPage from '@/pages/invites/InvitesPage'
import IssueDetailPage from '@/pages/issues/IssueDetailPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />

              {/* Projects + Issues */}
              <Route path="/dashboard/projects" element={<ProjectsPage />} />
              <Route path="/dashboard/projects/:projectId" element={<ProjectDetailPage />} />
              <Route path="/dashboard/projects/:projectId/issues/:issueId" element={<IssueDetailPage />} />

              {/* Invites */}
              <Route path="/dashboard/invites" element={<InvitesPage />} />

              {/* Other */}
              <Route path="/dashboard/analytics" element={<AnalyticsPage />} />
              <Route path="/dashboard/users" element={<UsersPage />} />
              <Route path="/dashboard/reports" element={<ReportsPage />} />
              <Route path="/dashboard/notifications" element={<NotificationsPage />} />
              <Route path="/dashboard/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
