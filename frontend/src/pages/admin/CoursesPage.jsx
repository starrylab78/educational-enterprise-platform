import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { courseService } from '../../services'
import { PageHeader, Button, Table, Badge, Modal, Input, Select, Loader } from '../../components/ui'
import { Plus, Trash2, Edit2, RefreshCw } from 'lucide-react'

export default function CoursesPage() {
  const [courses, setCourses] = useState([])
  const [techs,   setTechs]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', batchName: '', startDate: '', endDate: '', technologyId: '' })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [c, t] = await Promise.all([courseService.getCourses(), courseService.getTechnologies()])
      setCourses(c); setTechs(t)
    } catch { toast.error('Failed to load courses') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditItem(null); setForm({ name: '', description: '', batchName: '', startDate: '', endDate: '', technologyId: '' }); setModal(true) }
  const openEdit = c => { setEditItem(c); setForm({ name: c.name, description: c.description || '', batchName: c.batchName || '', startDate: c.startDate || '', endDate: c.endDate || '', technologyId: c.technology?.id || '' }); setModal(true) }

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, technologyId: form.technologyId ? Number(form.technologyId) : null }
      if (editItem) { await courseService.updateCourse(editItem.id, payload); toast.success('Course updated') }
      else          { await courseService.createCourse(payload);               toast.success('Course created') }
      setModal(false); load()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this course?')) return
    try { await courseService.deleteCourse(id); toast.success('Deleted'); load() }
    catch { toast.error('Failed') }
  }

  const techOptions = [{ value: '', label: '-- Technology --' }, ...techs.map(t => ({ value: t.id, label: t.name }))]

  const columns = [
    { key: 'name',       label: 'Course Name' },
    { key: 'batchName',  label: 'Batch', render: v => v || '—' },
    { key: 'technology', label: 'Technology', render: t => t ? <Badge color="blue">{t.name}</Badge> : '—' },
    { key: 'startDate',  label: 'Start Date', render: v => v || '—' },
    { key: 'endDate',    label: 'End Date',   render: v => v || '—' },
    { key: 'active',     label: 'Status', render: v => <Badge color={v ? 'green' : 'red'}>{v ? 'Active' : 'Inactive'}</Badge> },
    { key: 'id', label: 'Actions', render: (id, row) => (
      <div className="flex gap-2">
        <button onClick={() => openEdit(row)} className="p-1.5 text-gray-400 hover:text-primary-600 rounded"><Edit2 className="w-4 h-4" /></button>
        <button onClick={() => handleDelete(id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded"><Trash2 className="w-4 h-4" /></button>
      </div>
    )}
  ]

  return (
    <div>
      <PageHeader title="Course Management" subtitle="Manage all courses and batches"
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={load}><RefreshCw className="w-4 h-4" /></Button>
            <Button onClick={openCreate}><Plus className="w-4 h-4" /> Add Course</Button>
          </div>
        }
      />
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
        {loading ? <Loader /> : <Table columns={columns} data={courses} emptyMessage="No courses found" />}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? 'Edit Course' : 'Add Course'}>
        <div className="space-y-4">
          <Input label="Course Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <Input label="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <Input label="Batch Name" value={form.batchName} onChange={e => setForm(f => ({ ...f, batchName: e.target.value }))} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
            <Input label="End Date"   type="date" value={form.endDate}   onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
          </div>
          <Select label="Technology" value={form.technologyId} options={techOptions} onChange={e => setForm(f => ({ ...f, technologyId: e.target.value }))} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
