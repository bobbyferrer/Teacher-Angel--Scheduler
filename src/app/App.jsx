import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import { ProtectedRoute, RoleRoute } from '../routes/ProtectedRoute'

import LoginPage from '../pages/LoginPage'
import AdminDashboardPage from '../pages/AdminDashboardPage'
import ParentDashboardPage from '../pages/ParentDashboardPage'
import ManageSlotsPage from '../pages/ManageSlotsPage'
import ManageRequestsPage from '../pages/ManageRequestsPage'
import StudentsPage from '../pages/StudentsPage'
import MySchedulesPage from '../pages/MySchedulesPage'
import NotFoundPage from '../pages/NotFoundPage'

function RootRedirect() {
  const { profile } = useAuth()
  if (!profile) return null
  return <Navigate to={profile.role === 'admin' ? '/admin' : '/parent'} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin" element={<RoleRoute role="admin"><AdminDashboardPage /></RoleRoute>} />
          <Route path="/admin/slots" element={<RoleRoute role="admin"><ManageSlotsPage /></RoleRoute>} />
          <Route path="/admin/requests" element={<RoleRoute role="admin"><ManageRequestsPage /></RoleRoute>} />
          <Route path="/admin/students" element={<RoleRoute role="admin"><StudentsPage /></RoleRoute>} />
          <Route path="/parent" element={<RoleRoute role="parent"><ParentDashboardPage /></RoleRoute>} />
          <Route path="/parent/schedules" element={<RoleRoute role="parent"><MySchedulesPage /></RoleRoute>} />
          <Route path="/" element={<ProtectedRoute><RootRedirect /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
