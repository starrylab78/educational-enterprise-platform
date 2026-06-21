import { useEffect, useState } from 'react'
import { analyticsService } from '../services'
import { Card, Loader, PageHeader, StatCard } from '../components/ui'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis
} from 'recharts'
import { TrendingUp, Users, BookOpen, Award } from 'lucide-react'

const COLORS = ['#3b82f6','#8b5cf6','#10b981','#f59e0b','#ef4444','#06b6d4']

export default function AnalyticsPage() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsService.getDashboard()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader />

  const stats          = data?.stats           || {}
  const techScores     = data?.technologyScores || []
  const courseEnroll   = data?.courseEnrollments || []
  const monthlyTrends  = data?.monthlyTrends    || []
  const roundAverages  = data?.roundAverages    || []

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics & Reports" subtitle="Platform-wide performance insights" />

      {/* KPI row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Students"   value={stats.totalStudents   ?? 120}   icon={Users}      color="blue"   change={12} />
        <StatCard title="Total Courses"    value={stats.totalCourses    ?? 24}    icon={BookOpen}   color="purple" change={4}  />
        <StatCard title="Enrollments"      value={stats.totalEnrollments ?? 340}  icon={TrendingUp} color="green"  change={8}  />
        <StatCard title="Avg Score"        value={`${stats.averageScore ?? 74.5}%`} icon={Award}   color="orange" change={2}  />
      </div>

      {/* Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Monthly enrollment + evaluation trends */}
        <Card className="p-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
            Monthly Trends — Enrollments & Evaluations
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={monthlyTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="period" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="enrollments" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} name="Enrollments" />
              <Line type="monotone" dataKey="evaluations"  stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} name="Evaluations" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Average score trend */}
        <Card className="p-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
            Monthly Average Score Trend
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={monthlyTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="period" tick={{ fontSize: 12 }} />
              <YAxis domain={[60, 100]} tick={{ fontSize: 12 }} />
              <Tooltip formatter={v => [`${v}%`, 'Avg Score']} />
              <Line type="monotone" dataKey="averageScore" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} name="Avg Score %" />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Technology scores bar */}
        <Card className="p-6 xl:col-span-2">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
            Technology-wise Average Scores
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={techScores}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip formatter={v => [`${v}%`, 'Avg Score']} />
              <Bar dataKey="value" radius={[4,4,0,0]} name="Score %">
                {techScores.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Course enrollment pie */}
        <Card className="p-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
            Enrollment by Course
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={courseEnroll} dataKey="value" nameKey="label" cx="50%" cy="50%"
                outerRadius={90} label={({ label, percent }) => `${label} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}>
                {courseEnroll.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Row 3 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Round averages */}
        <Card className="p-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
            Round-wise Average Scores
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={roundAverages}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip formatter={v => [`${v}%`, 'Avg Score']} />
              <Bar dataKey="value" fill="#8b5cf6" radius={[4,4,0,0]} name="Avg Score %" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Radar — technology coverage */}
        <Card className="p-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
            Technology Performance Radar
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={techScores}>
              <PolarGrid />
              <PolarAngleAxis dataKey="label" tick={{ fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar name="Score" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} />
              <Tooltip formatter={v => [`${v}%`, 'Score']} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Summary table */}
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
            Monthly Performance Summary
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800">
                {['Month','Enrollments','Evaluations','Avg Score'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {monthlyTrends.map(row => (
                <tr key={row.period} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">{row.period}</td>
                  <td className="px-6 py-3 text-gray-600 dark:text-gray-400">{row.enrollments}</td>
                  <td className="px-6 py-3 text-gray-600 dark:text-gray-400">{row.evaluations}</td>
                  <td className="px-6 py-3">
                    <span className={`font-semibold ${row.averageScore >= 75 ? 'text-green-600' : row.averageScore >= 65 ? 'text-yellow-600' : 'text-red-500'}`}>
                      {row.averageScore}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
