import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { enrollmentService, courseService } from '../../services'
import { PageHeader, Card, Badge, Loader, Button } from '../../components/ui'
import { BookOpen } from 'lucide-react'
import toast from 'react-hot-toast'

export default function StudentCoursesPage() {
  const { user } = useAuth()
  const [enrollments, setEnrollments] = useState([])
  const [allCourses,  setAllCourses]  = useState([])
  const [loading,     setLoading]     = useState(true)
  const [enrolling,   setEnrolling]   = useState(null)

  useEffect(() => {
    Promise.all([
      enrollmentService.getAll().catch(() => []),
      courseService.getCourses().catch(() => []),
    ]).then(([enr, crs]) => {
      setEnrollments(enr.filter(e => e.studentEmail === user?.email || e.studentId === user?.id))
      setAllCourses(crs)
    }).finally(() => setLoading(false))
  }, [user])

  const enrolledIds = enrollments.map(e => e.courseId)

  const handleEnroll = async (course) => {
    setEnrolling(course.id)
    try {
      await enrollmentService.enroll({
        studentId: user.id,
        studentName: user.name || `${user.firstName} ${user.lastName}`,
        studentEmail: user.email,
        courseId: course.id,
        courseName: course.name,
        batchName: course.batchName || '',
        technologyName: course.technology?.name || '',
      })
      toast.success(`Enrolled in ${course.name}`)
      const enr = await enrollmentService.getAll().catch(() => [])
      setEnrollments(enr.filter(e => e.studentEmail === user?.email || e.studentId === user?.id))
    } catch (e) {
      toast.error(e.response?.data?.message || 'Already enrolled or failed')
    } finally {
      setEnrolling(null)
    }
  }

  if (loading) return <Loader />

  return (
    <div className="space-y-6">
      <PageHeader title="Browse Courses" subtitle="Explore and enroll in available courses" />

      {/* My Enrollments */}
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            My Enrollments <span className="text-sm font-normal text-gray-500">({enrollments.length})</span>
          </h3>
        </div>
        {enrollments.length === 0 ? (
          <div className="p-10 text-center text-gray-400">
            <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>You haven't enrolled in any course yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {enrollments.map(e => (
              <div key={e.id} className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{e.courseName}</p>
                  <p className="text-sm text-gray-500">{e.batchName} {e.technologyName ? `· ${e.technologyName}` : ''}</p>
                </div>
                <Badge color={e.status === 'ACTIVE' ? 'green' : e.status === 'COMPLETED' ? 'blue' : 'red'}>
                  {e.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* All Available Courses */}
      <div>
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Available Courses</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {allCourses.map(c => {
            const enrolled = enrolledIds.includes(c.id)
            return (
              <div key={c.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 flex flex-col gap-3">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{c.name}</p>
                  {c.description && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{c.description}</p>}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {c.technology && <Badge color="blue">{c.technology.name}</Badge>}
                  {c.batchName  && <Badge color="gray">{c.batchName}</Badge>}
                </div>
                {c.startDate && (
                  <p className="text-xs text-gray-400">
                    {c.startDate} → {c.endDate || 'Ongoing'}
                  </p>
                )}
                <Button
                  size="sm"
                  variant={enrolled ? 'secondary' : 'primary'}
                  disabled={enrolled || enrolling === c.id}
                  onClick={() => !enrolled && handleEnroll(c)}
                  className="mt-auto"
                >
                  {enrolled ? '✓ Enrolled' : enrolling === c.id ? 'Enrolling…' : 'Enroll Now'}
                </Button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}