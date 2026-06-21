// TechPage.jsx
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { courseService } from '../../services'
import { PageHeader, Button, Table, Badge, Modal, Input, Loader } from '../../components/ui'
import { Plus, Trash2, Edit2 } from 'lucide-react'

export default function TechPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', iconUrl: '' })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try { const d = await courseService.getTechnologies(); setItems(d) }
    catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditItem(null); setForm({ name: '', description: '', iconUrl: '' }); setModal(true) }
  const openEdit = t => { setEditItem(t); setForm({ name: t.name, description: t.description || '', iconUrl: t.iconUrl || '' }); setModal(true) }

  const handleSave = async () => {
    setSaving(true)
    try {
      if (editItem) { await courseService.updateTechnology(editItem.id, form); toast.success('Updated') }
      else          { await courseService.createTechnology(form);               toast.success('Created') }
      setModal(false); load()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete?')) return
    try { await courseService.deleteTechnology(id); toast.success('Deleted'); load() }
    catch { toast.error('Failed') }
  }

  const columns = [
    { key: 'name', label: 'Technology' },
    { key: 'description', label: 'Description', render: v => v || '—' },
    { key: 'active', label: 'Status', render: v => <Badge color={v ? 'green' : 'red'}>{v ? 'Active' : 'Inactive'}</Badge> },
    { key: 'id', label: 'Actions', render: (id, row) => (
      <div className="flex gap-2">
        <button onClick={() => openEdit(row)} className="p-1.5 text-gray-400 hover:text-primary-600 rounded"><Edit2 className="w-4 h-4" /></button>
        <button onClick={() => handleDelete(id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded"><Trash2 className="w-4 h-4" /></button>
      </div>
    )}
  ]

  return (
    <div>
      <PageHeader title="Technologies" subtitle="Manage skill domains and technologies"
        action={<Button onClick={openCreate}><Plus className="w-4 h-4" /> Add Technology</Button>}
      />
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
        {loading ? <Loader /> : <Table columns={columns} data={items} emptyMessage="No technologies found" />}
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? 'Edit Technology' : 'Add Technology'}>
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <Input label="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
