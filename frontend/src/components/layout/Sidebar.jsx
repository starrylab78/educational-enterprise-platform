import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, Users, BookOpen, Layers, Code2,
  Calendar, ClipboardList, UserCheck, BarChart3,
  GraduationCap, ChevronLeft, Zap, UserCog, Star
} from 'lucide-react'

const adminNav = [
  { to: '/dashboard',          icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/users',              icon: Users,            label: 'Users' },
  { to: '/admin/approvals',    icon: UserCog,          label: 'Trainer Approvals' },
  { to: '/courses',            icon: BookOpen,         label: 'Courses' },
  { to: '/modules',            icon: Layers,           label: 'Modules' },
  { to: '/technologies',       icon: Code2,            label: 'Technologies' },
  { to: '/scheduling',         icon: Calendar,         label: 'Scheduling' },
  { to: '/evaluations',        icon: ClipboardList,    label: 'Evaluations' },
  { to: '/enrollments',        icon: UserCheck,        label: 'Enrollments' },
  { to: '/analytics',          icon: BarChart3,        label: 'Analytics' },
]

const trainerNav = [
  { to: '/trainer/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/scheduling',         icon: Calendar,        label: 'My Timetable' },
  { to: '/trainer/modules',    icon: BookOpen,        label: 'My Modules' },
  { to: '/evaluator',          icon: ClipboardList,   label: 'Evaluations' },
  { to: '/analytics',          icon: BarChart3,       label: 'Analytics' },
]

const studentNav = [
  { to: '/student/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/student/courses',    icon: BookOpen,        label: 'Browse Courses' },
  { to: '/student/scores',     icon: Star,            label: 'My Scores' },
  { to: '/student/schedule',   icon: Calendar,        label: 'Schedule' },
]

const navByRole = {
  ADMIN:     adminNav,
  TRAINER:   trainerNav,
  STUDENT:   studentNav,
  EVALUATOR: trainerNav,
}

const roleColors = {
  ADMIN:     'bg-red-900 text-red-300',
  TRAINER:   'bg-blue-900 text-blue-300',
  STUDENT:   'bg-green-900 text-green-300',
  EVALUATOR: 'bg-purple-900 text-purple-300',
}

export default function Sidebar({ open, setOpen }) {
  const { user } = useAuth()
  const nav = navByRole[user?.role] || adminNav

  return (
    <aside className={`${open ? 'w-64' : 'w-16'} transition-all duration-300 flex flex-col bg-gray-900 dark:bg-gray-950 border-r border-gray-800 shrink-0`}>
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800">
        {open && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-sm leading-tight">
              Eval<br /><span className="text-primary-400">Platform</span>
            </span>
          </div>
        )}
        <button onClick={() => setOpen(o => !o)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">
          <ChevronLeft className={`w-4 h-4 transition-transform ${open ? '' : 'rotate-180'}`} />
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto scrollbar-hide">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
               ${isActive
                 ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/40'
                 : 'text-gray-400 hover:text-white hover:bg-gray-800'}`
            }>
            <Icon className="w-5 h-5 shrink-0" />
            {open && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Role badge + user */}
      {open && (
        <div className="p-4 border-t border-gray-800 space-y-2">
          <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${roleColors[user?.role] || 'bg-gray-800 text-gray-300'}`}>
            {user?.role}
          </span>
          <p className="text-xs text-gray-400 truncate">{user?.name || user?.email}</p>
        </div>
      )}
    </aside>
  )
}
