import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import Login from '@/pages/Login'
import Signup from '@/pages/Signup'
import AdminDashboard from '@/pages/admin/Dashboard'
import MemberDashboard from '@/pages/member/Dashboard'
import KanbanBoard from '@/pages/KanbanBoard'
import LearningJournal from '@/pages/LearningJournal'
import TaskManagement from '@/pages/TaskManagement'
import Notifications from '@/pages/Notifications'
import { Toaster } from 'sonner'
import './App.css'

function ProtectedRoute({ children, requiredRole }: { children: React.ReactNode, requiredRole?: 'admin' | 'member' }) {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background-page">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-body text-neutral-700">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || !profile) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && profile.role !== requiredRole) {
    return <Navigate to={profile.role === 'admin' ? '/admin/dashboard' : '/member/dashboard'} replace />
  }

  return <>{children}</>
}

function AppRoutes() {
  const { user, profile } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={profile?.role === 'admin' ? '/admin/dashboard' : '/member/dashboard'} replace /> : <Login />} />
      <Route path="/signup" element={user ? <Navigate to={profile?.role === 'admin' ? '/admin/dashboard' : '/member/dashboard'} replace /> : <Signup />} />
      
      <Route path="/admin/dashboard" element={<ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/member/dashboard" element={<ProtectedRoute requiredRole="member"><MemberDashboard /></ProtectedRoute>} />
      
      <Route path="/board" element={<ProtectedRoute><KanbanBoard /></ProtectedRoute>} />
      <Route path="/tasks" element={<ProtectedRoute><TaskManagement /></ProtectedRoute>} />
      <Route path="/learning" element={<ProtectedRoute><LearningJournal /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
      
      <Route path="/" element={<Navigate to={user ? (profile?.role === 'admin' ? '/admin/dashboard' : '/member/dashboard') : '/login'} replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App