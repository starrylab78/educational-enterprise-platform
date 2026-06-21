import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { enrollmentService, evaluationService } from '../../services'
import { PageHeader, Card, Badge, Loader, StatCard } from '../../components/ui'
import { BookOpen, Star, TrendingUp, Award } from 'lucide-react'

export default function StudentPage() {
  const { user } = useAuth()
  const [enrollments, setEnrollments] = useState([])
  const [scores,      setScores]      = useState([])
  const [loading,     setLoading]     = useState(true)

  useEffect(() => {
    Promise.all([
      enrollmentService.getAll().catch(() => []),
      evaluationService.getAll().catch(() => [])
    ]).then(([enr, evals]) => {
      // Filter by current user email
      const myEnr = enr.filter(e => e.studentEmail === user?.email)
      setEnrollments(myEnr)

      // Flatten all scores — in production use participantId
      const allScores = evals.flatMap(ev =>
        (ev.rounds || []).flatMap(r =>
          (r.scores || []).map(s => ({
            ...s,
            roundName: r.roundName,
            evaluationTitle: ev.title,
            technologyName: ev.technologyName
          }))
        )
      )
      setScores(allScores.filter(s => s.participantEmail === user?.email))
    }).finally(() => setLoading(false))
  }, [user])

  if (loading) return <Loader />

  const avgScore = scores.length
    ? (scores.reduce((acc, s) => acc + (s.score || 0), 0) / scores.length).toFixed(1)
    : '—'

  return (
    <div className="space-y-6">
      <PageHeader title="Student Portal" subtitle={`Welcome, ${user?.firstName}! Here's your academic overview.`} />

      {/* KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Enrolled Courses"  value={enrollments.length} icon={BookOpen}   color="blue"   />
        <StatCard title="Evaluations Done"  value={scores.length}      icon={ClipboardIcon} color="purple" />
        <StatCard title="Average Score"     value={avgScore !== '—' ? `${avgScore}%` : '—'} icon={Star} color="green" />
        <StatCard title="Completed"
          value={enrollments.filter(e => e.status === 'COMPLETED').length}
          icon={Award} color="orange" />
      </div>

      {/* Enrollments */}
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">My Courses</h3>
        </div>
        {enrollments.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>You are not enrolled in any courses yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {enrollments.map(e => (
              <div key={e.id} className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{e.courseName || 'Course'}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{e.batchName || ''} {e.technologyName ? `· ${e.technologyName}` : ''}</p>
                </div>
                <Badge color={e.status === 'ACTIVE' ? 'green' : e.status === 'COMPLETED' ? 'blue' : 'red'}>
                  {e.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Evaluation Results */}
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">My Evaluation Results</h3>
        </div>
        {scores.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <Star className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No evaluation scores yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {scores.map((s, i) => (
              <div key={i} className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{s.evaluationTitle}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    {s.roundName} {s.technologyName ? `· ${s.technologyName}` : ''}
                  </p>
                  {s.comments && <p className="text-xs text-gray-400 mt-1 italic">"{s.comments}"</p>}
                </div>
                <div className="text-right">
                  <span className={`text-2xl font-bold ${s.score >= 75 ? 'text-green-600' : s.score >= 50 ? 'text-yellow-600' : 'text-red-500'}`}>
                    {s.score}%
                  </span>
                  <p className="text-xs text-gray-400">/ {s.maxScore || 100}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

function ClipboardIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  )
}
