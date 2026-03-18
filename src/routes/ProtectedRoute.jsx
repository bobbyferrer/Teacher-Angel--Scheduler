import { Navigate } from 'react-router-dom'
import { useAuth } from '../app/AuthContext'
import LoadingSpinner from '../components/ui/LoadingSpinner'

// Requires user to be logged in
export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return <LoadingSpinner fullScreen />
  if (!user) return <Navigate to="/login" replace />
  return children
}

// Requires a specific role
export const RoleRoute = ({ role, children }) => {
  const { user, profile, loading } = useAuth()
  if (loading) return <LoadingSpinner fullScreen />
  if (!user) return <Navigate to="/login" replace />
  if (!profile) return <LoadingSpinner fullScreen />
  if (profile.role !== role) {
    return <Navigate to={profile.role === 'admin' ? '/admin' : '/parent'} replace />
  }
  return children
}
