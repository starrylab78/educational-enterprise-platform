import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { enrollmentService, courseService } from '../../services'
import { PageHeader, Button, Table, Badge, Modal, Select, Loader } from '../../components/ui'
import { Plus, Users } from 'lucide-react'

const statusColor = { ACTIVE: 'green', COMPLETED: 'blue', DROPPED: 'red' }

export default function EnrollmentsPage() {
  const [enrollments, setEnrollments] = useState([])
  const [courses,     setCourses]     = useState([])
  const [students,    setStudents]    = useState([])
  const [loading,     setLoading]     = useState(true)

  // Single enroll
  const [modal,   setModal]   = useState(false)
  const [form,    setForm]    = useState({ studentId: '', courseId: '' })
  const [saving,  setSaving]  = useState(false)

  // Bulk enroll
  const [bulkModal,   setBulkModal]   = useState(false)
  const [bulkForm,    setBulkForm]    = useState({ courseId: '', studentIds: [] })
  const [bulkSaving,  setBulkSaving]  = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('accessToken')

      const [enrData, crsData, studData] = await Promise.all([
        enrollmentService.getAll(),
        courseService.getCourses(),
        // FIX: handle both plain array and paginated/wrapped response shapes
        fetch('/api/auth/students/all', {
          headers: { Authorization: `Bearer ${token}` }
        }).then(r => {
          if (!r.ok) return []
          return r.json()
        }).then(data => {
          // Handle paginated response { content: [...] } or plain array
          if (Array.isArray(data)) return data
          if (data && Array.isArray(data.content)) return data.content
          return []
        }).catch(() => [])
      ])

      setEnrollments(enrData)
      setCourses(crsData)
      setStudents(studData)
    } catch {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const courseOptions  = [{ value: '', label: '-- Select Course --' }, ...courses.map(c => ({ value: String(c.id), label: c.name }))]
  const studentOptions = [
    { value: '', label: students.length === 0 ? 'No students found' : '-- Select Student --' },
    ...students.map(s => ({
      value: String(s.id),
      label: s.name || `${s.firstName || ''} ${s.lastName || ''}`.trim() || s.email
    }))
  ]

  const handleEnroll = async () => {
    if (!form.studentId || !form.courseId) { toast.error('Select student and course'); return }
    setSaving(true)
    try {
      const student = students.find(s => String(s.id) === String(form.studentId))
      const course  = courses.find(c => String(c.id) === String(form.courseId))
      await enrollmentService.enroll({
        studentId:      Number(form.studentId),
        studentName:    student?.name || `${student?.firstName || ''} ${student?.lastName || ''}`.trim(),
        studentEmail:   student?.email || '',
        courseId:       Number(form.courseId),
        courseName:     course?.name || '',
        batchName:      course?.batchName || '',
        technologyName: course?.technology?.name || '',
      })
      toast.success('Student enrolled successfully')
      setModal(false)
      load()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Already enrolled or failed')
    } finally {
      setSaving(false)
    }
  }

  const handleBulkEnroll = async () => {
    if (!bulkForm.courseId || bulkForm.studentIds.length === 0) {
      toast.error('Select a course and at least one student')
      return
    }
    setBulkSaving(true)
    try {
      const course = courses.find(c => String(c.id) === String(bulkForm.courseId))

      let success = 0
      let alreadyEnrolled = 0
      for (const studentId of bulkForm.studentIds) {
        // FIX: use String comparison to be safe with mixed number/string IDs
        const student = students.find(s => String(s.id) === String(studentId))
        try {
          await enrollmentService.enroll({
            studentId:      Number(studentId),
            studentName:    student?.name || `${student?.firstName || ''} ${student?.lastName || ''}`.trim(),
            studentEmail:   student?.email || '',
            courseId:       Number(bulkForm.courseId),
            courseName:     course?.name || '',
            batchName:      course?.batchName || '',
            technologyName: course?.technology?.name || '',
          })
          success++
        } catch (err) {
          // track already-enrolled separately for better feedback
          const msg = err?.response?.data?.message || ''
          if (msg.toLowerCase().includes('already enrolled')) {
            alreadyEnrolled++
          }
          // skip and continue
        }
      }

      if (success > 0) {
        const skippedMsg = alreadyEnrolled > 0 ? `, ${alreadyEnrolled} already enrolled` : ''
        toast.success(`${success} student(s) enrolled successfully${skippedMsg}`)
      } else if (alreadyEnrolled > 0) {
        toast.error(`All selected students are already enrolled in this course`)
      } else {
        toast.error(`No students enrolled. Please try again.`)
      }

      setBulkModal(false)
      setBulkForm({ courseId: '', studentIds: [] })
      load()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Bulk enroll failed')
    } finally {
      setBulkSaving(false)
    }
  }

  // FIX: use String comparison so Number IDs from the API match correctly
  const toggleStudent = (id) => {
    setBulkForm(f => ({
      ...f,
      studentIds: f.studentIds.includes(id)
        ? f.studentIds.filter(s => s !== id)
        : [...f.studentIds, id]
    }))
  }

  const handleStatusChange = async (id, status) => {
    try { await enrollmentService.updateStatus(id, status); toast.success('Status updated'); load() }
    catch { toast.error('Failed to update status') }
  }

  const columns = [
    { key: 'studentName',    label: 'Student',    render: v => v || '—' },
    { key: 'studentEmail',   label: 'Email',      render: v => v || '—' },
    { key: 'courseName',     label: 'Course',     render: v => v || '—' },
    { key: 'batchName',      label: 'Batch',      render: v => v || '—' },
    { key: 'technologyName', label: 'Technology', render: v => v ? <Badge color="blue">{v}</Badge> : '—' },
    { key: 'status',         label: 'Status',     render: v => <Badge color={statusColor[v] || 'gray'}>{v}</Badge> },
    { key: 'id', label: 'Actions', render: (id, row) => (
      <select value={row.status} onChange={e => handleStatusChange(id, e.target.value)}
        className="text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300">
        <option value="ACTIVE">Active</option>
        <option value="COMPLETED">Completed</option>
        <option value="DROPPED">Dropped</option>
      </select>
    )}
  ]

  return (
    <div>
      <PageHeader
        title="Enrollments"
        subtitle={`Manage student course enrollments · ${students.length} students available`}
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => { setBulkForm({ courseId: '', studentIds: [] }); setBulkModal(true) }}>
              <Users className="w-4 h-4" /> Bulk Enroll
            </Button>
            <Button onClick={() => { setForm({ studentId: '', courseId: '' }); setModal(true) }}>
              <Plus className="w-4 h-4" /> Enroll Student
            </Button>
          </div>
        }
      />

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
        {loading ? <Loader /> : <Table columns={columns} data={enrollments} emptyMessage="No enrollments found" />}
      </div>

      {/* Single Enroll Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Enroll Student">
        <div className="space-y-4">
          <Select label="Student" value={form.studentId} options={studentOptions}
            onChange={e => setForm(f => ({ ...f, studentId: e.target.value }))} />
          <Select label="Course"  value={form.courseId}  options={courseOptions}
            onChange={e => setForm(f => ({ ...f, courseId: e.target.value }))} />
          {students.length === 0 && (
            <p className="text-xs text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded-lg">
              ⚠️ No students found. Students need to register first.
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={handleEnroll} disabled={saving}>{saving ? 'Enrolling…' : 'Enroll'}</Button>
          </div>
        </div>
      </Modal>

      {/* Bulk Enroll Modal */}
      <Modal open={bulkModal} onClose={() => setBulkModal(false)} title="Bulk Enroll Students" size="lg">
        <div className="space-y-4">
          <Select
            label="Course"
            value={bulkForm.courseId}
            options={courseOptions}
            onChange={e => setBulkForm(f => ({ ...f, courseId: e.target.value }))}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Students ({bulkForm.studentIds.length} selected)
            </label>
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg max-h-64 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
              {students.length === 0 ? (
                <p className="p-4 text-sm text-gray-400 text-center">
                  No students found. Students must register via the Student Registration page first.
                </p>
              ) : students.map(s => (
                <label key={s.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bulkForm.studentIds.includes(s.id)}
                    onChange={() => toggleStudent(s.id)}
                    className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {s.name || `${s.firstName || ''} ${s.lastName || ''}`.trim()}
                    </p>
                    <p className="text-xs text-gray-500">{s.email}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-between items-center pt-2">
            {students.length > 0 && (
              <button
                onClick={() => setBulkForm(f => ({ ...f, studentIds: students.map(s => s.id) }))}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Select all ({students.length})
              </button>
            )}
            <div className="flex gap-3 ml-auto">
              <Button variant="outline" onClick={() => setBulkModal(false)}>Cancel</Button>
              <Button onClick={handleBulkEnroll} disabled={bulkSaving || bulkForm.studentIds.length === 0}>
                {bulkSaving ? 'Enrolling…' : `Enroll ${bulkForm.studentIds.length} Student${bulkForm.studentIds.length !== 1 ? 's' : ''}`}
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
