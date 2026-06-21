import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { evaluationService } from '../../services'
import { PageHeader, Card, Badge, Loader, StatCard } from '../../components/ui'
import { Star, TrendingUp, Award, CheckCircle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

export default function StudentScoresPage() {
  const { user } = useAuth()
  const [scores,  setScores]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.id) return

    Promise.all([
      // FIX: use the dedicated participant endpoint instead of crawling evaluations
      evaluationService.getParticipantScores(user.id).catch(() => []),
      evaluationService.getAll().catch(() => []),
    ]).then(([participantScores, evals]) => {

      // Build a lookup: roundId -> { roundName, evaluationTitle, technologyName }
      const roundInfo = {}
      evals.forEach(ev => {
        ;(ev.rounds || []).forEach(r => {
          roundInfo[r.id] = {
            roundName:       r.roundName || `Round ${r.roundNumber}`,
            evaluationTitle: ev.title,
            technologyName:  ev.technologyName,
          }
        })
      })

      // Enrich each score with round/eval info
      const enriched = participantScores.map(s => ({
        ...s,
        roundName:       roundInfo[s.roundId]?.roundName       || `Round ${s.roundId}`,
        evaluationTitle: roundInfo[s.roundId]?.evaluationTitle || '—',
        technologyName:  roundInfo[s.roundId]?.technologyName  || '',
      }))

      setScores(enriched)
    }).finally(() => setLoading(false))
  }, [user])

  if (loading) return <Loader />

  const avg  = scores.length
    ? (scores.reduce((a, s) => a + (s.score || 0), 0) / scores.length).toFixed(1)
    : null
  const best = scores.length ? Math.max(...scores.map(s => s.score || 0)) : null

  const chartData = scores.map((s, i) => ({
    name:  s.roundName || `Eval ${i + 1}`,
    score: s.score,
    fill:  s.score >= 75 ? '#10b981' : s.score >= 50 ? '#f59e0b' : '#ef4444',
  }))

  return (
    <div className="space-y-6">
      <PageHeader title="My Scores" subtitle="Track your evaluation performance" />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Evaluations" value={scores.length}            icon={Star}        color="blue"   />
        <StatCard title="Average Score"      value={avg  ? `${avg}%`  : '—'} icon={TrendingUp}  color="green"  />
        <StatCard title="Best Score"         value={best ? `${best}%` : '—'} icon={Award}       color="orange" />
        <StatCard title="Passed (≥50%)"
          value={scores.filter(s => s.score >= 50).length}
          icon={CheckCircle} color="purple" />
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <Card className="p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Score History</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip formatter={v => [`${v}%`, 'Score']} />
              <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Score list */}
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h3 className="font-semibold text-gray-900 dark:text-white">All Evaluation Results</h3>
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
                  <p className="text-sm text-gray-500 mt-0.5">
                    {s.roundName}{s.technologyName ? ` · ${s.technologyName}` : ''}
                  </p>
                  {s.comments && (
                    <p className="text-xs text-gray-400 mt-1 italic">"{s.comments}"</p>
                  )}
                </div>
                <div className="text-right">
                  <span className={`text-2xl font-bold ${
                    s.score >= 75 ? 'text-green-600' :
                    s.score >= 50 ? 'text-yellow-600' : 'text-red-500'
                  }`}>
                    {s.score}%
                  </span>
                  <p className="text-xs text-gray-400">/ {s.maxScore || 100}</p>
                  <Badge color={s.score >= 75 ? 'green' : s.score >= 50 ? 'yellow' : 'red'}>
                    {s.score >= 75 ? 'Excellent' : s.score >= 50 ? 'Pass' : 'Fail'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
