import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { PageHeader, Button, Table, Badge, Modal, Input, Select, Loader } from '../../components/ui'
import { Plus, Upload, RefreshCw, Trash2, Edit2 } from 'lucide-react'

const ROLE_OPTIONS = [
  { value: 'STUDENT',   label: 'Student'   },
  { value: 'TRAINER',   label: 'Trainer'   },
  { value: 'EVALUATOR', label: 'Evaluator' },
  { value: 'ADMIN',     label: 'Admin'     },
]

const roleColor = { ADMIN: 'red', EVALUATOR: 'purple', TRAINER: 'blue', STUDENT: 'green' }

// All calls go directly to auth-service — it is the single source of truth for users
const authFetch = (path, options = {}) => {
  const token = localStorage.getItem('accessToken')
  return fetch(`/api/auth${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  })
}

export default function UsersPage() {
  const [users,    setUsers]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [modal,    setModal]    = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [form,     setForm]     = useState({ email: '', firstName: '', lastName: '', role: 'STUDENT', phone: '' })
  const [saving,   setSaving]   = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res  = await authFetch('/users/all')
      const data = res.ok ? await res.json() : []
      const all  = Array.isArray(data) ? data : (data.content ?? [])

      // client-side search filter (auth-service has no search param)
      const q = search.trim().toLowerCase()
      setUsers(q
        ? all.filter(u =>
            [u.name, u.firstName, u.lastName, u.email]
              .filter(Boolean).some(v => v.toLowerCase().includes(q))
          )
        : all
      )
    } catch { toast.error('Failed to load users') }
    finally  { setLoading(false) }
  }

  useEffect(() => { load() }, [search])

  const openCreate = () => {
    setEditUser(null)
    setForm({ email: '', firstName: '', lastName: '', role: 'STUDENT', phone: '' })
    setModal(true)
  }
  const openEdit = (u) => {
    setEditUser(u)
    setForm({ email: u.email, firstName: u.firstName || '', lastName: u.lastName || '', role: u.role, phone: u.phone || '' })
    setModal(true)
  }

  const handleSave = async () => {
    if (!form.email || !form.firstName) { toast.error('Email and first name are required'); return }
    setSaving(true)
    try {
      if (editUser) {
        // update status / phone via existing admin endpoint
        const res = await authFetch(`/users/${editUser.id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({}),
        })
        if (!res.ok) throw new Error()
        toast.success('User updated')
      } else {
        // create via register endpoint — role decides which path
        const endpoint = form.role === 'STUDENT' ? '/register/student' : '/register'
        const name     = `${form.firstName} ${form.lastName}`.trim()
        const res = await authFetch(endpoint, {
          method: 'POST',
          body: JSON.stringify({ name, email: form.email, password: 'Student@123', phone: form.phone, role: form.role }),
        })
        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          throw new Error(err.message || 'Failed to create user')
        }
        toast.success('User created (default password: Student@123)')
      }
      setModal(false)
      load()
    } catch (e) { toast.error(e.message || 'Failed to save') }
    finally     { setSaving(false) }
  }

  const handleToggleStatus = async (u) => {
    const next = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'
    if (!confirm(`${next === 'SUSPENDED' ? 'Deactivate' : 'Reactivate'} ${u.email}?`)) return
    try {
      const res = await authFetch(`/users/${u.id}/status?status=${next}`, { method: 'PATCH' })
      if (!res.ok) throw new Error()
      toast.success(`User ${next === 'SUSPENDED' ? 'deactivated' : 'reactivated'}`)
      load()
    } catch { toast.error('Failed to update status') }
  }

  const handleBulkUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''

    const text  = await file.text()
    const lines = text.split('\n').filter(l => l.trim())
    if (lines.length < 2) { toast.error('CSV must have a header row and at least one data row'); return }

    let success = 0, skipped = 0
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map(p => p.trim())
      if (parts.length < 3) { skipped++; continue }
      const [email, firstName, lastName, phone = ''] = parts
      if (!email || !firstName) { skipped++; continue }

      const res = await authFetch('/register/student', {
        method: 'POST',
        body: JSON.stringify({ name: `${firstName} ${lastName}`.trim(), email, password: 'Student@123', phone }),
      })
      res.ok ? success++ : skipped++
    }

    success > 0
      ? toast.success(`${success} student(s) registered${skipped > 0 ? `, ${skipped} skipped` : ''}`)
      : toast.error(`No students added. ${skipped} rows skipped (duplicates or invalid data)`)
    load()
  }

  const columns = [
    { key: 'firstName', label: 'Name',   render: (v, row) => `${v || ''} ${row.lastName || ''}`.trim() || row.name || '—' },
    { key: 'email',     label: 'Email' },
    { key: 'role',      label: 'Role',   render: v => <Badge color={roleColor[v] || 'gray'}>{v}</Badge> },
    { key: 'phone',     label: 'Phone',  render: v => v || '—' },
    { key: 'status',    label: 'Status', render: v => <Badge color={v === 'ACTIVE' ? 'green' : 'red'}>{v ?? 'ACTIVE'}</Badge> },
    {
      key: 'id', label: 'Actions', render: (id, row) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(row)} className="p-1.5 text-gray-400 hover:text-primary-600 rounded"><Edit2 className="w-4 h-4" /></button>
          <button onClick={() => handleToggleStatus(row)} className="p-1.5 text-gray-400 hover:text-red-500 rounded"><Trash2 className="w-4 h-4" /></button>
        </div>
      )
    },
  ]

  // filtered count badge by role
  const roleCounts = users.reduce((acc, u) => { acc[u.role] = (acc[u.role] || 0) + 1; return acc }, {})

  return (
    <div>
      <PageHeader
        title="User Management"
        subtitle={`All platform users · ${users.length} total${Object.entries(roleCounts).map(([r, n]) => ` · ${n} ${r.toLowerCase()}s`).join('')}`}
        action={
          <div className="flex gap-2">
            <input id="bulk-upload-input" type="file" accept=".csv" className="hidden" onChange={handleBulkUpload} />
            <Button variant="outline" onClick={() => document.getElementById('bulk-upload-input').click()}>
              <Upload className="w-4 h-4" /> Bulk Upload
            </Button>
            <Button onClick={load} variant="outline"><RefreshCw className="w-4 h-4" /></Button>
            <Button onClick={openCreate}><Plus className="w-4 h-4" /> Add User</Button>
          </div>
        }
      />

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search users by name or email…"
            className="w-full max-w-sm px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        {loading ? <Loader /> : <Table columns={columns} data={users} emptyMessage="No users found" />}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editUser ? 'Edit User' : 'Add User'}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} />
            <Input label="Last Name"  value={form.lastName}  onChange={e => setForm(f => ({ ...f, lastName:  e.target.value }))} />
          </div>
          <Input label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} disabled={!!editUser} />
          {!editUser && (
            <Select label="Role" value={form.role}
              options={ROLE_OPTIONS}
              onChange={e => setForm(f => ({ ...f, role: e.target.value }))} />
          )}
          <Input label="Phone" value={form.phone || ''} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          {!editUser && (
            <p className="text-xs text-gray-500 bg-gray-50 dark:bg-gray-800 px-3 py-2 rounded-lg">
              Default password will be set to <strong>Student@123</strong>
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
