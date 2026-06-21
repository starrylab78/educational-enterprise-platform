import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { evaluationService, courseService } from '../../services'
import { PageHeader, Button, Badge, Modal, Input, Select, Loader } from '../../components/ui'
import { Plus, UserCheck, ChevronDown, ChevronUp, Loader2 } from 'lucide-react'

const authFetch = (path, options = {}) => {
  const token = localStorage.getItem('accessToken')
  return fetch(`/api/auth${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(options.headers || {}) },
  })
}

export default function EvaluationsPage() {
  const [evals,     setEvals]     = useState([])
  const [techs,     setTechs]     = useState([])
  const [trainers,  setTrainers]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [expanded,  setExpanded]  = useState(null)
  const [creating,  setCreating]  = useState(null)   // eval id whose rounds are being auto-created

  // create modal
  const [modal,  setModal]  = useState(false)
  const [form,   setForm]   = useState({ title: '', technologyId: '', batchName: '', totalRounds: 3 })
  const [saving, setSaving] = useState(false)

  // assign trainer modal
  const [assignModal, setAssignModal] = useState(false)
  const [assignRound, setAssignRound] = useState(null)
  const [assignValue, setAssignValue] = useState('')
  const [assigning,   setAssigning]   = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [e, t, trRes] = await Promise.all([
        evaluationService.getAll(),
        courseService.getTechnologies(),
        authFetch('/trainers/all'),
      ])
      setEvals(e)
      setTechs(t)
      const trData = trRes.ok ? await trRes.json() : []
      setTrainers(Array.isArray(trData) ? trData : (trData.content ?? []))
    } catch { toast.error('Failed to load') }
    finally  { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const techOptions    = [{ value: '', label: '-- Technology --' }, ...techs.map(t => ({ value: t.id, label: t.name }))]
  const trainerOptions = [
    { value: '', label: '-- Select Trainer --' },
    ...trainers.map(t => ({ value: String(t.id), label: t.name || `${t.firstName || ''} ${t.lastName || ''}`.trim() || t.email }))
  ]

  /* ── Create evaluation ─────────────────────────────────────────── */
  const handleSave = async () => {
    if (!form.title) { toast.error('Title is required'); return }
    setSaving(true)
    try {
      const tech = techs.find(t => t.id === Number(form.technologyId))
      await evaluationService.create({
        ...form,
        technologyId:   Number(form.technologyId),
        technologyName: tech?.name || '',
        totalRounds:    Number(form.totalRounds),
      })
      toast.success('Evaluation created')
      setModal(false)
      setTimeout(() => load(), 500)
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  /* ── Expand: auto-create rounds if missing ─────────────────────── */
  const handleExpand = async (ev) => {
    // collapse if already open
    if (expanded === ev.id) { setExpanded(null); return }

    // if rounds already exist just expand
    if (ev.rounds && ev.rounds.length > 0) { setExpanded(ev.id); return }

    // rounds are missing — create them now
    setCreating(ev.id)
    try {
      for (let i = 1; i <= ev.totalRounds; i++) {
        await evaluationService.createRound({
          evaluationId: ev.id,
          roundNumber:  i,
          roundName:    `Round ${i}`,
        })
      }
      toast.success(`${ev.totalRounds} round(s) created`)
      await load()           // refresh so ev.rounds is populated
      setExpanded(ev.id)
    } catch (e) {
      toast.error('Failed to create rounds')
    } finally {
      setCreating(null)
    }
  }

  /* ── Assign trainer ────────────────────────────────────────────── */
  const openAssign = (round) => {
    setAssignRound(round)
    setAssignValue(round.evaluatorId ? String(round.evaluatorId) : '')
    setAssignModal(true)
  }

  const handleAssign = async () => {
    if (!assignValue) { toast.error('Select a trainer'); return }
    setAssigning(true)
    try {
      const trainer = trainers.find(t => String(t.id) === assignValue)
      const name    = trainer?.name || `${trainer?.firstName || ''} ${trainer?.lastName || ''}`.trim()
      await evaluationService.assignEvaluator(assignRound.id, Number(assignValue), name)
      toast.success(`Trainer assigned to Round ${assignRound.roundNumber}`)
      setAssignModal(false)
      load()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to assign') }
    finally { setAssigning(false) }
  }

  const trainerName = (id, fallback) => {
    const t = trainers.find(t => t.id === id)
    return t ? (t.name || `${t.firstName || ''} ${t.lastName || ''}`.trim()) : fallback
  }

  return (
    <div>
      <PageHeader
        title="Evaluations"
        subtitle="Manage evaluation processes and assign trainers to rounds"
        action={
          <Button onClick={() => { setForm({ title: '', technologyId: '', batchName: '', totalRounds: 3 }); setModal(true) }}>
            <Plus className="w-4 h-4" /> New Evaluation
          </Button>
        }
      />

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
        {loading ? <Loader /> : evals.length === 0
          ? <p className="p-8 text-center text-sm text-gray-400">No evaluations found</p>
          : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {/* Header */}
              <div className="grid grid-cols-7 gap-4 px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                <div>Title</div><div>Technology</div><div>Batch</div>
                <div>Rounds</div><div>Status</div><div>Assigned</div><div></div>
              </div>

              {evals.map(ev => (
                <div key={ev.id}>
                  {/* Row */}
                  <div className="grid grid-cols-7 gap-4 px-4 py-3 text-sm items-center">
                    <div className="font-medium text-gray-900 dark:text-white">{ev.title}</div>
                    <div>{ev.technologyName ? <Badge color="blue">{ev.technologyName}</Badge> : '—'}</div>
                    <div className="text-gray-500 text-xs">{ev.batchName || '—'}</div>
                    <div><Badge color="purple">{ev.totalRounds} Rounds</Badge></div>
                    <div><Badge color={ev.active ? 'green' : 'red'}>{ev.active ? 'Active' : 'Inactive'}</Badge></div>
                    <div>
                      {(() => {
                        const assigned = (ev.rounds || []).filter(r => r.evaluatorId).length
                        const total    = (ev.rounds || []).length
                        return <Badge color={assigned > 0 && assigned === total ? 'green' : 'yellow'}>{assigned}/{total} assigned</Badge>
                      })()}
                    </div>
                    <div>
                      <button
                        onClick={() => handleExpand(ev)}
                        disabled={creating === ev.id}
                        className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50"
                      >
                        {creating === ev.id
                          ? <><Loader2 className="w-3 h-3 animate-spin" /> Creating rounds…</>
                          : expanded === ev.id
                            ? <><ChevronUp className="w-3 h-3" /> Hide</>
                            : <><ChevronDown className="w-3 h-3" /> Manage Rounds</>
                        }
                      </button>
                    </div>
                  </div>

                  {/* Rounds panel */}
                  {expanded === ev.id && (
                    <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-4 border-t border-gray-100 dark:border-gray-700">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                        Rounds — assign a trainer to each round
                      </p>
                      <div className="space-y-2">
                        {(ev.rounds || []).map(round => (
                          <div key={round.id}
                            className="flex items-center justify-between bg-white dark:bg-gray-900 rounded-lg px-4 py-3 border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center gap-3">
                              <Badge color="purple">Round {round.roundNumber}</Badge>
                              <span className="text-sm text-gray-600 dark:text-gray-300">
                                {round.roundName || `Round ${round.roundNumber}`}
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              {round.evaluatorId
                                ? <span className="flex items-center gap-1.5 text-sm text-green-600 dark:text-green-400">
                                    <UserCheck className="w-4 h-4" />
                                    {trainerName(round.evaluatorId, round.evaluatorName || `Trainer #${round.evaluatorId}`)}
                                  </span>
                                : <span className="text-sm text-gray-400 italic">Not assigned</span>
                              }
                              <Button variant="outline" onClick={() => openAssign(round)}>
                                {round.evaluatorId ? 'Reassign' : 'Assign Trainer'}
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        }
      </div>

      {/* Create Evaluation Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="New Evaluation">
        <div className="space-y-4">
          <Input label="Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          <Select label="Technology" value={form.technologyId} options={techOptions} onChange={e => setForm(f => ({ ...f, technologyId: e.target.value }))} />
          <Input label="Batch Name" value={form.batchName} onChange={e => setForm(f => ({ ...f, batchName: e.target.value }))} />
          <Input label="Total Rounds" type="number" min={1} max={10} value={form.totalRounds} onChange={e => setForm(f => ({ ...f, totalRounds: e.target.value }))} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Create'}</Button>
          </div>
        </div>
      </Modal>

      {/* Assign Trainer Modal */}
      <Modal open={assignModal} onClose={() => setAssignModal(false)} title={`Assign Trainer — Round ${assignRound?.roundNumber}`}>
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Select a trainer to conduct <strong>Round {assignRound?.roundNumber}</strong>.
          </p>
          <Select
            label="Trainer"
            value={assignValue}
            options={trainerOptions}
            onChange={e => setAssignValue(e.target.value)}
          />
          {trainers.length === 0 && (
            <p className="text-xs text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded-lg">
              ⚠️ No approved trainers found. Approve trainers first from the Trainer Approval page.
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setAssignModal(false)}>Cancel</Button>
            <Button onClick={handleAssign} disabled={assigning || !assignValue}>
              {assigning ? 'Assigning…' : 'Assign'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
