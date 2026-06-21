import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { PageHeader, Card, Badge, Button, Loader, Modal } from '../../components/ui'
import { CheckCircle, XCircle, Clock, User, RefreshCw } from 'lucide-react'

export default function TrainerApprovalPage() {
  const [pending,  setPending]  = useState([])
  const [approved, setApproved] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [modal,    setModal]    = useState(false)
  const [selected, setSelected] = useState(null)
  const [action,   setAction]   = useState('')
  const [reason,   setReason]   = useState('')
  const [saving,   setSaving]   = useState(false)
  const [tab,      setTab]      = useState('pending')

  const token = localStorage.getItem('accessToken')

  const load = async () => {
    setLoading(true)
    try {
      const [pRes, aRes] = await Promise.all([
        fetch('/api/auth/trainers/pending', { headers: { Authorization: `Bearer ${token}` } })
          .then(r => r.ok ? r.json() : []),
        fetch('/api/auth/trainers/all', { headers: { Authorization: `Bearer ${token}` } })
          .then(r => r.ok ? r.json() : [])
      ])
      setPending(Array.isArray(pRes) ? pRes : [])
      setApproved(Array.isArray(aRes) ? aRes : [])
    } catch { toast.error('Failed to load trainers') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const open = (trainer, act) => { setSelected(trainer); setAction(act); setReason(''); setModal(true) }

  const handleSubmit = async () => {
    setSaving(true)
    try {
      const res = await fetch(`/api/auth/trainers/${selected.id}/approve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action, reason })
      })
      if (!res.ok) throw new Error('Failed')
      toast.success(`Trainer ${action.toLowerCase()}d`)
      setModal(false)
      load()
    } catch { toast.error('Action failed') }
    finally { setSaving(false) }
  }

  const TrainerCard = ({ trainer, showActions }) => (
    <Card key={trainer.id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
      <div className="w-11 h-11 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
        <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-semibold text-gray-900 dark:text-white">
            {trainer.name || `${trainer.firstName} ${trainer.lastName}`}
          </p>
          <Badge color={trainer.approvalStatus === 'APPROVED' ? 'green' : 'yellow'}>
            {trainer.approvalStatus === 'APPROVED'
              ? <><CheckCircle className="w-3 h-3 mr-1 inline" />Approved</>
              : <><Clock className="w-3 h-3 mr-1 inline" />Pending</>}
          </Badge>
        </div>
        <p className="text-sm text-gray-500 mt-0.5">{trainer.email}</p>
        {trainer.phone && <p className="text-xs text-gray-400 mt-0.5">📞 {trainer.phone}</p>}
        <p className="text-xs text-gray-400 mt-1">
          Registered: {trainer.createdAt ? new Date(trainer.createdAt).toLocaleDateString() : '—'}
        </p>
      </div>
      {showActions && (
        <div className="flex gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={() => open(trainer, 'REJECT')}
            className="text-red-500 border-red-300 hover:bg-red-50 dark:hover:bg-red-900/20">
            <XCircle className="w-4 h-4" /> Reject
          </Button>
          <Button size="sm" onClick={() => open(trainer, 'APPROVE')}
            className="bg-green-600 hover:bg-green-700 text-white">
            <CheckCircle className="w-4 h-4" /> Approve
          </Button>
        </div>
      )}
    </Card>
  )

  if (loading) return <Loader />

  return (
    <div>
      <PageHeader
        title="Trainer Management"
        subtitle={`${pending.length} pending · ${approved.length} approved`}
        action={
          <Button variant="outline" onClick={load}>
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
        }
      />

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 w-fit">
        {[
          { key: 'pending',  label: `Pending (${pending.length})` },
          { key: 'approved', label: `Approved (${approved.length})` },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
              ${tab === t.key
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Pending tab */}
      {tab === 'pending' && (
        pending.length === 0 ? (
          <Card className="p-16 text-center">
            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
            <p className="text-gray-500">No pending trainer applications.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {pending.map(t => <TrainerCard key={t.id} trainer={t} showActions={true} />)}
          </div>
        )
      )}

      {/* Approved tab */}
      {tab === 'approved' && (
        approved.length === 0 ? (
          <Card className="p-16 text-center">
            <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No approved trainers yet.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {approved.map(t => <TrainerCard key={t.id} trainer={t} showActions={false} />)}
          </div>
        )
      )}

      {/* Confirm Modal */}
      <Modal open={modal} onClose={() => setModal(false)}
        title={action === 'APPROVE' ? 'Approve Trainer' : 'Reject Trainer'}>
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Are you sure you want to{' '}
            <strong className={action === 'APPROVE' ? 'text-green-600' : 'text-red-500'}>
              {action.toLowerCase()}
            </strong>{' '}
            <strong className="text-gray-900 dark:text-white">
              {selected?.name || selected?.email}
            </strong>?
          </p>
          {action === 'REJECT' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Reason (optional)
              </label>
              <textarea rows={3} value={reason} onChange={e => setReason(e.target.value)}
                placeholder="Reason for rejection…"
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none" />
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={saving}
              className={action === 'APPROVE'
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-red-600 hover:bg-red-700 text-white'}>
              {saving ? 'Processing…' : action === 'APPROVE' ? 'Approve' : 'Reject'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
