import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import StudentCoursesPage  from './pages/student/StudentCoursesPage'
import StudentScoresPage   from './pages/student/StudentScoresPage'
import StudentSchedulePage from './pages/student/StudentSchedulePage'
// Layout
import AppLayout from './components/layout/AppLayout'

// Auth pages
import LoginPage             from './pages/LoginPage'
import RegisterStudentPage   from './pages/RegisterStudentPage'
import RegisterTrainerPage   from './pages/RegisterTrainerPage'
import TrainerPendingPage    from './pages/trainer/TrainerPendingPage'

// Shared
import Dashboard    from './pages/Dashboard'
import AnalyticsPage from './pages/AnalyticsPage'

// Admin pages
import UsersPage          from './pages/admin/UsersPage'
import CoursesPage        from './pages/admin/CoursesPage'
import ModulesPage        from './pages/admin/ModulesPage'
import TechPage           from './pages/admin/TechPage'
import SchedulingPage     from './pages/admin/SchedulingPage'
import EvaluationsPage    from './pages/admin/EvaluationsPage'
import EnrollmentsPage    from './pages/admin/EnrollmentsPage'
import TrainerApprovalPage from './pages/admin/TrainerApprovalPage'

// Trainer pages
import TrainerDashboard  from './pages/trainer/TrainerDashboard'
import TrainerPage       from './pages/trainer/TrainerPage'
import EvaluatorPage     from './pages/evaluator/EvaluatorPage'

// Student pages
import StudentDashboard  from './pages/student/StudentDashboard'
import StudentPage       from './pages/student/StudentPage'

// ── Route guards ─────────────────────────────────────────────────────────────
function PrivateRoute({ children, roles }) {
  const { user, isAuthenticated, loading } = useAuth()
  if (loading) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user?.role)) return <Navigate to="/unauthorized" replace />
  return children
}

function PublicRoute({ children }) {
  const { isAuthenticated, user } = useAuth()
  if (!isAuthenticated) return children
  // Already logged in — redirect by role
  if (user?.role === 'TRAINER') return <Navigate to="/trainer/dashboard" replace />
  if (user?.role === 'STUDENT') return <Navigate to="/student/dashboard" replace />
  return <Navigate to="/dashboard" replace />
}

function RoleHome() {
  const { user } = useAuth()
  if (user?.role === 'TRAINER') return <Navigate to="/trainer/dashboard" replace />
  if (user?.role === 'STUDENT') return <Navigate to="/student/dashboard" replace />
  return <Navigate to="/dashboard" replace />
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
          <Routes>
            {/* Public / Auth routes */}
            <Route path="/login"             element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/register/student"  element={<PublicRoute><RegisterStudentPage /></PublicRoute>} />
            <Route path="/register/trainer"  element={<PublicRoute><RegisterTrainerPage /></PublicRoute>} />

            {/* Trainer pending — authenticated but not approved */}
            <Route path="/trainer/pending"
              element={<PrivateRoute roles={['TRAINER']}><TrainerPendingPage /></PrivateRoute>} />

            {/* Unauthorized */}
            <Route path="/unauthorized" element={
              <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
                <div className="text-center">
                  <h1 className="text-4xl font-bold mb-4">403</h1>
                  <p className="text-gray-400 mb-6">You don't have permission to view this page.</p>
                  <a href="/" className="text-primary-400 hover:text-primary-300">← Go home</a>
                </div>
              </div>
            } />

            {/* Main app with sidebar layout */}
            <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
              <Route index element={<RoleHome />} />

              {/* ── Shared ── */}
              <Route path="analytics" element={<AnalyticsPage />} />

              {/* ── ADMIN ── */}
              <Route path="dashboard"      element={<PrivateRoute roles={['ADMIN','EVALUATOR']}><Dashboard /></PrivateRoute>} />
              <Route path="users"          element={<PrivateRoute roles={['ADMIN']}><UsersPage /></PrivateRoute>} />
              <Route path="admin/approvals" element={<PrivateRoute roles={['ADMIN']}><TrainerApprovalPage /></PrivateRoute>} />
              <Route path="courses"        element={<PrivateRoute roles={['ADMIN']}><CoursesPage /></PrivateRoute>} />
              <Route path="modules"        element={<PrivateRoute roles={['ADMIN','TRAINER']}><ModulesPage /></PrivateRoute>} />
              <Route path="technologies"   element={<PrivateRoute roles={['ADMIN']}><TechPage /></PrivateRoute>} />
              <Route path="scheduling"     element={<PrivateRoute roles={['ADMIN','TRAINER']}><SchedulingPage /></PrivateRoute>} />
              <Route path="evaluations"    element={<PrivateRoute roles={['ADMIN']}><EvaluationsPage /></PrivateRoute>} />
              <Route path="enrollments"    element={<PrivateRoute roles={['ADMIN']}><EnrollmentsPage /></PrivateRoute>} />

              {/* ── TRAINER ── */}
              <Route path="trainer/dashboard" element={<PrivateRoute roles={['TRAINER']}><TrainerDashboard /></PrivateRoute>} />
              <Route path="trainer/modules"   element={<PrivateRoute roles={['TRAINER']}><TrainerPage /></PrivateRoute>} />
              <Route path="evaluator"         element={<PrivateRoute roles={['TRAINER','EVALUATOR']}><EvaluatorPage /></PrivateRoute>} />

              {/* ── STUDENT ── */}
              <Route path="student/dashboard" element={<PrivateRoute roles={['STUDENT']}><StudentDashboard /></PrivateRoute>} />
             <Route path="student/courses"   element={<PrivateRoute roles={['STUDENT']}><StudentCoursesPage /></PrivateRoute>} />
<Route path="student/scores"    element={<PrivateRoute roles={['STUDENT']}><StudentScoresPage /></PrivateRoute>} />
<Route path="student/schedule"  element={<PrivateRoute roles={['STUDENT']}><StudentSchedulePage /></PrivateRoute>} />
              <Route path="student"           element={<PrivateRoute roles={['STUDENT']}><StudentPage /></PrivateRoute>} />
              <Route path="trainer"           element={<PrivateRoute roles={['TRAINER']}><TrainerPage /></PrivateRoute>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
