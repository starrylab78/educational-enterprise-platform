import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { evaluationService, enrollmentService } from '../../services'
import { PageHeader, Card, Badge, Button, Modal, Loader, StatCard } from '../../components/ui'
import { ClipboardList, Star, CheckCircle, Users, TrendingUp } from 'lucide-react'

const authFetch = (path) => {
  const token = localStorage.getItem('accessToken')
  return fetch(`/api/auth${path}`, { headers: { Authorization: `Bearer ${token}` } })
}

export default function EvaluatorPage() {
  const { user } = useAuth()
  const [rounds,      setRounds]      = useState([])
  const [students,    setStudents]    = useState([])
  const [loading,     setLoading]     = useState(true)
  const [scoreModal,  setScoreModal]  = useState(false)
  const [activeRound, setActiveRound] = useState(null)
  const [scores,      setScores]      = useState([])
  const [form,        setForm]        = useState({ studentId: '', score: '', comments: '' })
  const [saving,      setSaving]      = useState(false)

  useEffect(() => {
    if (!user) return

    Promise.all([
      evaluationService.getAll().catch(() => []),

      // FIX: fetch from auth-service AND handle both plain array and wrapped responses
      authFetch('/students/all')
        .then(r => r.ok ? r.json() : [])
        .then(data => {
          if (Array.isArray(data)) return data
          if (data && Array.isArray(data.content)) return data.content
          return []
        })
        .catch(() => []),

      // Also fetch enrollments so we can cross-reference enrolled students
      enrollmentService.getAll().catch(() => []),
    ]).then(([evals, authStudents, enrollments]) => {

      // Merge: prefer auth-service students (they can log in),
      // but also include anyone who appears in enrollments but not in auth list
      const authIds = new Set(authStudents.map(s => String(s.id)))
      const enrolledStudents = enrollments
        .filter(e => e.studentId && !authIds.has(String(e.studentId)))
        .reduce((acc, e) => {
          if (!acc.find(s => String(s.id) === String(e.studentId))) {
            acc.push({
              id:        e.studentId,
              name:      e.studentName,
              firstName: e.studentName?.split(' ')[0] || '',
              lastName:  e.studentName?.split(' ').slice(1).join(' ') || '',
              email:     e.studentEmail,
            })
          }
          return acc
        }, [])

      setStudents([...authStudents, ...enrolledStudents])

      const allRounds = evals.flatMap(e =>
        (e.rounds || []).map(r => ({
          ...r,
          evaluationTitle: e.title,
          technologyName:  e.technologyName,
        }))
      )

      const userName = user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim()
      const myRounds = allRounds.filter(r =>
        r.evaluatorName === userName ||
        String(r.evaluatorId) === String(user?.id)
      )
      setRounds(myRounds.length > 0 ? myRounds : allRounds)
    }).finally(() => setLoading(false))
  }, [user])

  const openScoring = async (round) => {
    setActiveRound(round)
    setForm({ studentId: '', score: '', comments: '' })
    try {
      const s = await evaluationService.getScores(round.id)
      setScores(s)
    } catch { setScores([]) }
    setScoreModal(true)
  }

  const handleSubmitScore = async () => {
    if (!form.studentId || !form.score) {
      toast.error('Select a student and enter a score')
      return
    }
    const student = students.find(s => String(s.id) === String(form.studentId))
    if (!student) { toast.error('Student not found'); return }

    setSaving(true)
    try {
      await evaluationService.submitScore(activeRound.id, {
        participantId:    Number(form.studentId),
        participantName:  student.name || `${student.firstName || ''} ${student.lastName || ''}`.trim(),
        participantEmail: student.email || '',
        score:            Number(form.score),
        maxScore:         100,
        comments:         form.comments,
      })
      toast.success('Score submitted successfully')
      const s = await evaluationService.getScores(activeRound.id)
      setScores(s)
      setForm({ studentId: '', score: '', comments: '' })
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to submit score')
    } finally {
      setSaving(false)
    }
  }

  const totalScored = rounds.reduce((a, r) => a + (r.scores || []).length, 0)
  const totalAvg    = rounds.filter(r => r.averageScore != null)
  const overallAvg  = totalAvg.length > 0
    ? (totalAvg.reduce((a, r) => a + r.averageScore, 0) / totalAvg.length).toFixed(1)
    : null

  const scoredIds        = scores.map(s => String(s.participantId))
  const availableStudents = students.filter(s => !scoredIds.includes(String(s.id)))

  if (loading) return <Loader />

  return (
    <div className="space-y-6">
      <PageHeader title="Evaluation Portal" subtitle="Evaluate students across your assigned rounds" />

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Assigned Rounds" value={rounds.length}         icon={ClipboardList} color="blue"   />
        <StatCard title="Total Students"  value={students.length}       icon={Users}         color="purple" />
        <StatCard title="Scores Given"    value={totalScored}           icon={Star}          color="green"  />
        <StatCard title="Overall Avg"     value={overallAvg ? `${overallAvg}%` : '—'} icon={TrendingUp} color="orange" />
      </div>

      {/* Rounds grid */}
      {rounds.length === 0 ? (
        <Card className="p-16 text-center">
          <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">No rounds assigned yet.</p>
          <p className="text-gray-400 text-sm mt-1">Ask an admin to assign you to an evaluation round.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {rounds.map(round => {
            const scored  = (round.scores || []).length
            const pending = students.length - scored
            return (
              <Card key={round.id} className="p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white truncate">{round.roundName}</p>
                    <p className="text-sm text-gray-500 mt-0.5 truncate">{round.evaluationTitle}</p>
                  </div>
                  <Badge color="blue" className="shrink-0 ml-2">Round {round.roundNumber}</Badge>
                </div>
                {round.technologyName && <Badge color="purple">{round.technologyName}</Badge>}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2">
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{scored}</p>
                    <p className="text-xs text-gray-500">Scored</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2">
                    <p className="text-lg font-bold text-amber-600">{Math.max(0, pending)}</p>
                    <p className="text-xs text-gray-500">Pending</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2">
                    <p className="text-lg font-bold text-green-600">
                      {round.averageScore != null ? `${round.averageScore}%` : '—'}
                    </p>
                    <p className="text-xs text-gray-500">Avg</p>
                  </div>
                </div>
                <Button size="sm" onClick={() => openScoring(round)} className="mt-auto">
                  <ClipboardList className="w-4 h-4" />
                  {scored > 0 ? `Continue Evaluating (${scored} done)` : 'Start Evaluating'}
                </Button>
              </Card>
            )
          })}
        </div>
      )}

      {/* Score Modal */}
      <Modal open={scoreModal} onClose={() => setScoreModal(false)}
        title={`Evaluate Students — ${activeRound?.roundName}`} size="lg">
        <div className="space-y-6">

          {/* Already scored */}
          {scores.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Submitted Scores ({scores.length})
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {scores.map(s => (
                  <div key={s.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{s.participantName}</p>
                      <p className="text-xs text-gray-500">{s.participantEmail}</p>
                      {s.comments && <p className="text-xs text-gray-400 italic mt-0.5">"{s.comments}"</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xl font-bold ${s.score >= 75 ? 'text-green-600' : s.score >= 50 ? 'text-yellow-600' : 'text-red-500'}`}>
                        {s.score}%
                      </span>
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Score entry */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Add Score {availableStudents.length > 0
                ? `(${availableStudents.length} student${availableStudents.length !== 1 ? 's' : ''} remaining)`
                : '(all students scored)'}
            </h4>

            {availableStudents.length === 0 && students.length > 0 ? (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800 text-center">
                <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <p className="text-green-700 dark:text-green-300 font-medium">All students have been evaluated!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Student picker */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Select Student *
                  </label>
                  <select
                    value={form.studentId}
                    onChange={e => setForm(f => ({ ...f, studentId: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">-- Select Student --</option>
                    {availableStudents.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name || `${s.firstName || ''} ${s.lastName || ''}`.trim()} — {s.email}
                      </option>
                    ))}
                  </select>
                  {students.length === 0 && (
                    <p className="text-xs text-amber-500 mt-1">
                      ⚠️ No students found. Make sure students are enrolled in a course first.
                    </p>
                  )}
                </div>

                {/* Score */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Score (0–100) *
                  </label>
                  <input
                    type="number" min={0} max={100}
                    value={form.score}
                    onChange={e => setForm(f => ({ ...f, score: e.target.value }))}
                    placeholder="e.g. 78"
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  {form.score !== '' && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            Number(form.score) >= 75 ? 'bg-green-500' :
                            Number(form.score) >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(Number(form.score), 100)}%` }}
                        />
                      </div>
                      <span className={`text-sm font-bold ${
                        Number(form.score) >= 75 ? 'text-green-600' :
                        Number(form.score) >= 50 ? 'text-yellow-600' : 'text-red-500'
                      }`}>
                        {Number(form.score) >= 75 ? 'Excellent' : Number(form.score) >= 50 ? 'Pass' : 'Fail'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Comments */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Feedback / Comments
                  </label>
                  <textarea
                    rows={3}
                    value={form.comments}
                    onChange={e => setForm(f => ({ ...f, comments: e.target.value }))}
                    placeholder="Provide constructive feedback for the student…"
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setScoreModal(false)}>Close</Button>
                  <Button onClick={handleSubmitScore} disabled={saving || !form.studentId || !form.score}>
                    {saving ? 'Submitting…' : 'Submit Score'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  )
}
