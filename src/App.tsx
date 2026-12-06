import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import type { Role } from './api'
import { AuthProvider, useAuth } from './auth'
import { ServerStatus } from './components/ServerStatus'
import { ApplicantPage } from './pages/ApplicantPage'
import { LoginPage } from './pages/LoginPage'
import { OfficerPage } from './pages/OfficerPage'

function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { session } = useAuth()
  if (!session) return <Navigate to="/login" replace />
  if (session.role !== role) return <Navigate to={session.role === 'OFFICER' ? '/officer' : '/applicant'} replace />
  return <>{children}</>
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ServerStatus />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/applicant" element={<RequireRole role="APPLICANT"><ApplicantPage /></RequireRole>} />
          <Route path="/officer" element={<RequireRole role="OFFICER"><OfficerPage /></RequireRole>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
