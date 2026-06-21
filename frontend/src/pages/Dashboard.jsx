import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { analyticsService } from '../services'
import { StatCard, Card, Loader } from '../components/ui'
import { Users, BookOpen, ClipboardList, TrendingUp, UserCheck, Calendar, GraduationCap, Award } from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsService.getDashboard()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader />

  const stats = data?.stats || {}

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Good {getGreeting()}, {user?.firstName} 👋
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Here's what's happening on your platform today.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Students"    value={stats.totalStudents ?? 120}    icon={GraduationCap} color="blue"   change={12} />
        <StatCard title="Active Courses"    value={stats.totalCourses ?? 24}      icon={BookOpen}      color="purple" change={4}  />
        <StatCard title="Enrollments"       value={stats.totalEnrollments ?? 340} icon={UserCheck}     color="green"  change={8}  />
        <StatCard title="Avg Score"         value={`${stats.averageScore ?? 74.5}%`} icon={Award}      color="orange" change={2}  />
        <StatCard title="Trainers"          value={stats.totalTrainers ?? 15}     icon={Users}         color="blue"   />
        <StatCard title="Evaluators"        value={stats.totalEvaluators ?? 8}    icon={ClipboardList} color="purple" />
        <StatCard title="Evaluations"       value={stats.totalEvaluations ?? 12}  icon={TrendingUp}    color="green"  />
        <StatCard title="Active Schedules"  value={stats.activeSchedules ?? 6}    icon={Calendar}      color="orange" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Enrollment trends */}
        <Card className="p-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Monthly Enrollment Trends</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data?.monthlyTrends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="period" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="enrollments" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} name="Enrollments" />
              <Line type="monotone" dataKey="evaluations" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} name="Evaluations" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Tech scores */}
        <Card className="p-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Technology-wise Avg Scores</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data?.technologyScores || []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="label" tick={{ fontSize: 11 }} width={90} />
              <Tooltip formatter={v => [`${v}%`, 'Avg Score']} />
              <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Score %" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Round averages */}
      <Card className="p-6">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Round-wise Average Scores</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data?.roundAverages || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
            <Tooltip formatter={v => [`${v}%`, 'Avg Score']} />
            <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Avg Score %" />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
