import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { courseService, enrollmentService, schedulingService } from '../../services'
import { StatCard, Card, Loader, PageHeader } from '../../components/ui'
import { BookOpen, Users, Calendar, Clock } from 'lucide-react'

const DAYS  = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY']
const SLOTS = ['8AM-11AM','11AM-2PM','2PM-5PM','5PM-8PM']

export default function TrainerDashboard() {
  const { user } = useAuth()
  const [modules,   setModules]   = useState([])
  const [schedule,  setSchedule]  = useState(null)
  const [mySlots,   setMySlots]   = useState([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([
      courseService.getModules().catch(() => []),
      schedulingService.getAll().catch(() => []),
    ]).then(([mods, scheds]) => {
      setModules(mods)
      if (scheds.length > 0) {
        const latest = scheds[0]
        setSchedule(latest)
        const name = `${user.firstName} ${user.lastName}`
        setMySlots((latest.slots || []).filter(s => s.allocated && s.trainerName === name))
      }
    }).finally(() => setLoading(false))
  }, [user])

  if (loading) return <Loader />

  const uniqueModules = [...new Set(mySlots.map(s => s.moduleName).filter(Boolean))]
  const getSlot = (day, label) => mySlots.find(s => s.dayOfWeek === day && s.slotLabel === label)

  return (
    <div className="space-y-6">
      <PageHeader title={`Welcome, ${user?.firstName}!`} subtitle="Your trainer dashboard overview" />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="My Modules"      value={uniqueModules.length} icon={BookOpen} color="blue" />
        <StatCard title="Assigned Slots"  value={mySlots.length}       icon={Calendar} color="purple" />
        <StatCard title="Weekly Hours"    value={`${mySlots.length * 3}h`} icon={Clock} color="green" />
        <StatCard title="All Modules"     value={modules.length}       icon={Users}    color="orange" />
      </div>

      {/* Timetable */}
      {schedule && (
        <Card>
          <div className="p-6 border-b border-gray-200 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white">My Weekly Timetable — {schedule.weekLabel}</h3>
          </div>
          <div className="p-4 overflow-x-auto">
            <table className="w-full border-collapse min-w-[600px]">
              <thead>
                <tr>
                  <th className="w-28 p-2 text-left text-xs font-semibold text-gray-500 uppercase">Slot</th>
                  {DAYS.map(d => (
                    <th key={d} className="p-2 text-center text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">{d}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SLOTS.map(label => (
                  <tr key={label}>
                    <td className="p-2 text-xs text-gray-500 whitespace-nowrap">{label}</td>
                    {DAYS.map(day => {
                      const slot = getSlot(day, label)
                      return (
                        <td key={day} className="p-1.5">
                          <div className={`min-h-[60px] rounded-xl p-2 text-xs
                            ${slot
                              ? 'bg-primary-50 dark:bg-primary-900/20 border-2 border-primary-200 dark:border-primary-800'
                              : 'bg-gray-50 dark:bg-gray-800/30 border border-dashed border-gray-200 dark:border-gray-700'}`}>
                            {slot
                              ? <><p className="font-semibold text-primary-700 dark:text-primary-300 truncate">{slot.moduleName}</p>
                                  {slot.courseName && <p className="text-gray-500 mt-0.5 truncate">{slot.courseName}</p>}</>
                              : <span className="text-gray-300 dark:text-gray-600">Free</span>}
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modules list */}
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h3 className="font-semibold text-gray-900 dark:text-white">All Platform Modules</h3>
        </div>
        {modules.length === 0 ? (
          <div className="p-12 text-center text-gray-400"><BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" /><p>No modules yet.</p></div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {modules.slice(0, 10).map(m => (
              <div key={m.id} className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{m.name}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{m.courseName || '—'} {m.durationHours ? `· ${m.durationHours}h` : ''}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
