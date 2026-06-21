import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { courseService } from '../../services'
import { PageHeader, Button, Table, Badge, Modal, Input, Select, Loader } from '../../components/ui'
import { Plus, Trash2, Edit2 } from 'lucide-react'

export default function ModulesPage() {
  const [modules,  setModules]  = useState([])
  const [courses,  setCourses]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [modal,    setModal]    = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', durationHours: '', orderIndex: '', courseId: '' })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [m, c] = await Promise.all([courseService.getModules(), courseService.getCourses()])
      setModules(m); setCourses(c)
    } catch { toast.error('Failed') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const courseOptions = [{ value: '', label: '-- Course --' }, ...courses.map(c => ({ value: c.id, label: c.name }))]

  const openCreate = () => { setEditItem(null); setForm({ name: '', description: '', durationHours: '', orderIndex: '', courseId: '' }); setModal(true) }
  const openEdit = m => { setEditItem(m); setForm({ name: m.name, description: m.description || '', durationHours: m.durationHours || '', orderIndex: m.orderIndex || '', courseId: m.courseId || '' }); setModal(true) }

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, durationHours: Number(form.durationHours), orderIndex: Number(form.orderIndex), courseId: Number(form.courseId) }
      if (editItem) { await courseService.updateModule(editItem.id, payload); toast.success('Module updated') }
      else          { await courseService.createModule(payload);               toast.success('Module created') }
      setModal(false); load()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete?')) return
    try { await courseService.deleteModule(id); toast.success('Deleted'); load() }
    catch { toast.error('Failed') }
  }

  const columns = [
    { key: 'name',         label: 'Module Name' },
    { key: 'courseName',   label: 'Course',   render: v => v || '—' },
    { key: 'durationHours',label: 'Duration', render: v => v ? `${v}h` : '—' },
    { key: 'orderIndex',   label: 'Order',    render: v => v || '—' },
    { key: 'active',       label: 'Status',   render: v => <Badge color={v ? 'green' : 'red'}>{v ? 'Active' : 'Inactive'}</Badge> },
    { key: 'id', label: 'Actions', render: (id, row) => (
      <div className="flex gap-2">
        <button onClick={() => openEdit(row)} className="p-1.5 text-gray-400 hover:text-primary-600 rounded"><Edit2 className="w-4 h-4" /></button>
        <button onClick={() => handleDelete(id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded"><Trash2 className="w-4 h-4" /></button>
      </div>
    )}
  ]

  return (
    <div>
      <PageHeader title="Module Management" subtitle="Manage course modules"
        action={<Button onClick={openCreate}><Plus className="w-4 h-4" /> Add Module</Button>}
      />
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
        {loading ? <Loader /> : <Table columns={columns} data={modules} emptyMessage="No modules found" />}
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? 'Edit Module' : 'Add Module'}>
        <div className="space-y-4">
          <Input label="Module Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <Input label="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Duration (hours)" type="number" value={form.durationHours} onChange={e => setForm(f => ({ ...f, durationHours: e.target.value }))} />
            <Input label="Order Index" type="number" value={form.orderIndex} onChange={e => setForm(f => ({ ...f, orderIndex: e.target.value }))} />
          </div>
          <Select label="Course" value={form.courseId} options={courseOptions} onChange={e => setForm(f => ({ ...f, courseId: e.target.value }))} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
