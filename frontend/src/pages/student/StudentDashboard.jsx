import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { enrollmentService, courseService, evaluationService } from '../../services'
import { StatCard, Card, Badge, Loader, PageHeader } from '../../components/ui'
import { BookOpen, Star, Award, TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function StudentDashboard() {
  const { user } = useAuth()
  const [enrollments, setEnrollments] = useState([])
  const [courses,     setCourses]     = useState([])
  const [scores,      setScores]      = useState([])
  const [loading,     setLoading]     = useState(true)

  useEffect(() => {
    Promise.all([
      enrollmentService.getAll().catch(() => []),
      courseService.getCourses().catch(() => []),
      evaluationService.getAll().catch(() => []),
    ]).then(([enr, crs, evals]) => {
      setEnrollments(enr.filter(e => e.studentEmail === user?.email || e.studentId === user?.id))
      setCourses(crs)
      const allScores = evals.flatMap(ev =>
        (ev.rounds || []).flatMap(r =>
          (r.scores || []).filter(s => s.participantEmail === user?.email)
            .map(s => ({ ...s, roundName: r.roundName, evalTitle: ev.title, techName: ev.technologyName }))
        )
      )
      setScores(allScores)
    }).finally(() => setLoading(false))
  }, [user])

  if (loading) return <Loader />

  const avgScore = scores.length
    ? (scores.reduce((a, s) => a + (s.score || 0), 0) / scores.length).toFixed(1) : null

  const chartData = scores.map(s => ({ name: s.roundName || s.evalTitle, score: s.score }))

  return (
    <div className="space-y-6">
      <PageHeader title={`Hello, ${user?.firstName}!`} subtitle="Your learning progress at a glance" />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Enrolled Courses"   value={enrollments.length} icon={BookOpen}   color="blue" />
        <StatCard title="Available Courses"  value={courses.length}     icon={TrendingUp} color="purple" />
        <StatCard title="Evaluations"        value={scores.length}      icon={Star}       color="green" />
        <StatCard title="Avg Score"          value={avgScore ? `${avgScore}%` : '—'} icon={Award} color="orange" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Enrolled courses */}
        <Card>
          <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 dark:text-white">My Courses</h3>
            <Badge color="blue">{enrollments.length} enrolled</Badge>
          </div>
          {enrollments.length === 0 ? (
            <div className="p-10 text-center text-gray-400">
              <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No courses enrolled yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {enrollments.map(e => (
                <div key={e.id} className="flex items-center justify-between px-6 py-4">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{e.courseName || 'Course'}</p>
                    <p className="text-sm text-gray-500">{e.batchName} {e.technologyName ? `· ${e.technologyName}` : ''}</p>
                  </div>
                  <Badge color={e.status === 'ACTIVE' ? 'green' : e.status === 'COMPLETED' ? 'blue' : 'red'}>
                    {e.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Scores chart */}
        <Card className="p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">My Evaluation Scores</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip formatter={v => [`${v}%`, 'Score']} />
                <Bar dataKey="score" fill="#3b82f6" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-40 text-gray-400">
              <div className="text-center">
                <Star className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No evaluation scores yet.</p>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Browse available courses */}
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h3 className="font-semibold text-gray-900 dark:text-white">Browse Available Courses</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 p-6">
          {courses.slice(0, 6).map(c => (
            <div key={c.id} className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:border-primary-400 transition-colors">
              <p className="font-semibold text-gray-900 dark:text-white">{c.name}</p>
              <p className="text-sm text-gray-500 mt-1">{c.batchName || 'Open batch'}</p>
              {c.technology && <Badge color="blue" className="mt-2">{c.technology.name}</Badge>}
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
