import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { schedulingService, courseService } from '../../services'
import { PageHeader, Button, Modal, Select, Loader } from '../../components/ui'
import { Plus, Calendar } from 'lucide-react'

const DAYS  = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY']
const SLOTS = ['8AM-11AM', '11AM-2PM', '2PM-5PM', '5PM-8PM']

export default function SchedulingPage() {
  const [schedules,    setSchedules]    = useState([])
  const [selected,     setSelected]     = useState(null)
  const [trainers,     setTrainers]     = useState([])
  const [modules,      setModules]      = useState([])
  const [loading,      setLoading]      = useState(true)
  const [createModal,  setCreateModal]  = useState(false)
  const [allocModal,   setAllocModal]   = useState(false)
  const [activeSlot,   setActiveSlot]   = useState(null)
  const [newSched,     setNewSched]     = useState({ weekLabel: '', weekStartDate: '', weekEndDate: '' })
  const [allocForm,    setAllocForm]    = useState({ moduleId: '', trainerId: '' })
  const [saving,       setSaving]       = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('accessToken')

      const [schedData, modData, trainerData] = await Promise.all([
        schedulingService.getAll(),
        courseService.getModules(),
        // Fetch trainers from auth-service — this is where they actually exist
        fetch('/api/auth/trainers/all', {
          headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.ok ? r.json() : []).catch(() => [])
      ])

      setSchedules(schedData)
      setModules(modData)
      setTrainers(Array.isArray(trainerData) ? trainerData : [])
      if (schedData.length > 0) setSelected(schedData[0])
    } catch {
      toast.error('Failed to load scheduling data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleCreate = async () => {
    if (!newSched.weekLabel || !newSched.weekStartDate || !newSched.weekEndDate) {
      toast.error('Fill in all fields')
      return
    }
    setSaving(true)
    try {
      const s = await schedulingService.create(newSched)
      toast.success('Schedule created')
      setCreateModal(false)
      setSchedules(prev => [s, ...prev])
      setSelected(s)
      setNewSched({ weekLabel: '', weekStartDate: '', weekEndDate: '' })
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create schedule')
    } finally {
      setSaving(false)
    }
  }

  const openAllocate = (slot) => {
    setActiveSlot(slot)
    setAllocForm({
      moduleId:  String(slot.moduleId  || ''),
      trainerId: String(slot.trainerId || ''),
    })
    setAllocModal(true)
  }

  const handleAllocate = async () => {
    if (!allocForm.moduleId || !allocForm.trainerId) {
      toast.error('Select both a module and a trainer')
      return
    }
    setSaving(true)
    try {
      const trainer = trainers.find(t => String(t.id) === String(allocForm.trainerId))
      const module  = modules.find(m => String(m.id) === String(allocForm.moduleId))

      const trainerName = trainer
        ? (trainer.name || `${trainer.firstName || ''} ${trainer.lastName || ''}`.trim() || trainer.email)
        : ''

      await schedulingService.allocateSlot(activeSlot.id, {
        moduleId:    Number(allocForm.moduleId),
        moduleName:  module?.name || '',
        trainerId:   Number(allocForm.trainerId),
        trainerName,
      })

      toast.success('Slot allocated successfully')
      setAllocModal(false)
      const updated = await schedulingService.getById(selected.id)
      setSelected(updated)
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to allocate slot')
    } finally {
      setSaving(false)
    }
  }

  const handleClear = async (slot) => {
    try {
      await schedulingService.clearSlot(slot.id)
      toast.success('Slot cleared')
      const updated = await schedulingService.getById(selected.id)
      setSelected(updated)
    } catch {
      toast.error('Failed to clear slot')
    }
  }

  const getSlot = (day, label) =>
    selected?.slots?.find(s => s.dayOfWeek === day && s.slotLabel === label)

  const moduleOptions = [
    { value: '', label: '-- Select Module --' },
    ...modules.map(m => ({ value: String(m.id), label: m.name }))
  ]

  const trainerOptions = [
    { value: '', label: trainers.length === 0 ? 'No trainers found' : '-- Select Trainer --' },
    ...trainers.map(t => ({
      value: String(t.id),
      label: t.name || `${t.firstName || ''} ${t.lastName || ''}`.trim() || t.email
    }))
  ]

  return (
    <div>
      <PageHeader
        title="Scheduling"
        subtitle={`Weekly timetable allocation${trainers.length > 0 ? ` · ${trainers.length} trainers available` : ' · No trainers loaded'}`}
        action={
          <Button onClick={() => setCreateModal(true)}>
            <Plus className="w-4 h-4" /> New Week
          </Button>
        }
      />

      {/* Week selector */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {schedules.map(s => (
          <button
            key={s.id}
            onClick={() => setSelected(s)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all
              ${selected?.id === s.id
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700 hover:border-primary-500'}`}
          >
            <Calendar className="w-4 h-4" />
            {s.weekLabel}
          </button>
        ))}
        {schedules.length === 0 && !loading && (
          <p className="text-sm text-gray-500">No schedules yet. Click "New Week" to create one.</p>
        )}
      </div>

      {/* Timetable grid */}
      {loading ? <Loader /> : selected ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[700px]">
            <thead>
              <tr>
                <th className="w-28 p-3 text-left text-xs font-semibold text-gray-500 uppercase">Slot</th>
                {DAYS.map(d => (
                  <th key={d} className="p-3 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase bg-gray-50 dark:bg-gray-800">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SLOTS.map(label => (
                <tr key={label}>
                  <td className="p-3 text-xs font-medium text-gray-500 whitespace-nowrap">{label}</td>
                  {DAYS.map(day => {
                    const slot = getSlot(day, label)
                    return (
                      <td key={day} className="p-2">
                        <div
                          onClick={() => slot && openAllocate(slot)}
                          className={`min-h-[80px] rounded-xl border-2 p-2 cursor-pointer transition-all
                            ${slot?.allocated
                              ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800'
                              : 'bg-gray-50 dark:bg-gray-800/50 border-dashed border-gray-200 dark:border-gray-700 hover:border-primary-400'}`}
                        >
                          {slot?.allocated ? (
                            <div className="space-y-1">
                              <p className="text-xs font-semibold text-primary-700 dark:text-primary-300 truncate">{slot.moduleName}</p>
                              <p className="text-xs text-gray-500 truncate">👤 {slot.trainerName}</p>
                              <button
                                onClick={e => { e.stopPropagation(); handleClear(slot) }}
                                className="text-xs text-red-400 hover:text-red-600"
                              >
                                Clear
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center h-full text-gray-300 dark:text-gray-600 text-xs">
                              {slot ? '+ Allocate' : '—'}
                            </div>
                          )}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Create Schedule Modal */}
      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Create Weekly Schedule">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Week Label</label>
            <input
              value={newSched.weekLabel}
              onChange={e => setNewSched(s => ({ ...s, weekLabel: e.target.value }))}
              placeholder="e.g. Week 1 - Jan 2024"
              className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Start Date</label>
              <input
                type="date" value={newSched.weekStartDate}
                onChange={e => setNewSched(s => ({ ...s, weekStartDate: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">End Date</label>
              <input
                type="date" value={newSched.weekEndDate}
                onChange={e => setNewSched(s => ({ ...s, weekEndDate: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setCreateModal(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving}>{saving ? 'Creating…' : 'Create'}</Button>
          </div>
        </div>
      </Modal>

      {/* Allocate Slot Modal */}
      <Modal open={allocModal} onClose={() => setAllocModal(false)} title="Allocate Slot">
        <div className="space-y-4">
          {activeSlot && (
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              📅 {activeSlot.dayOfWeek} · {activeSlot.slotLabel}
            </p>
          )}
          <Select
            label="Module"
            value={allocForm.moduleId}
            options={moduleOptions}
            onChange={e => setAllocForm(f => ({ ...f, moduleId: e.target.value }))}
          />
          <Select
            label={`Trainer (${trainers.length} available)`}
            value={allocForm.trainerId}
            options={trainerOptions}
            onChange={e => setAllocForm(f => ({ ...f, trainerId: e.target.value }))}
          />
          {trainers.length === 0 && (
            <p className="text-xs text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded-lg">
              ⚠️ No approved trainers found. Register and approve a trainer first.
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setAllocModal(false)}>Cancel</Button>
            <Button onClick={handleAllocate} disabled={saving || trainers.length === 0}>
              {saving ? 'Saving…' : 'Allocate'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
