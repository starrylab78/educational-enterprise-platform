import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { schedulingService, courseService, userService } from '../../services'
import { PageHeader, Card, Badge, Loader, StatCard } from '../../components/ui'
import { Calendar, BookOpen, Clock } from 'lucide-react'

const DAYS  = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY']
const SLOTS = ['8AM-11AM','11AM-2PM','2PM-5PM','5PM-8PM']

export default function TrainerPage() {
  const { user } = useAuth()
  const [mySlots,  setMySlots]  = useState([])
  const [modules,  setModules]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [schedule, setSchedule] = useState(null)

  useEffect(() => {
    if (!user) return
    Promise.all([
      schedulingService.getAll().catch(() => []),
      courseService.getModules().catch(() => [])
    ]).then(([schedules, mods]) => {
      setModules(mods)
      // Use the most recent active schedule
      if (schedules.length > 0) {
        const latest = schedules[0]
        setSchedule(latest)
        const trainerSlots = (latest.slots || []).filter(
          s => s.allocated && s.trainerName === `${user.firstName} ${user.lastName}`
        )
        setMySlots(trainerSlots)
      }
    }).finally(() => setLoading(false))
  }, [user])

  if (loading) return <Loader />

  const getSlot = (day, label) =>
    mySlots.find(s => s.dayOfWeek === day && s.slotLabel === label)

  const uniqueModules = [...new Set(mySlots.map(s => s.moduleName).filter(Boolean))]

  return (
    <div className="space-y-6">
      <PageHeader title="Trainer Portal" subtitle={`Welcome, ${user?.firstName}! Your schedule and modules.`} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Assigned Slots"   value={mySlots.length}       icon={Calendar} color="blue"   />
        <StatCard title="Unique Modules"   value={uniqueModules.length} icon={BookOpen} color="purple" />
        <StatCard title="Hours This Week"  value={`${mySlots.length * 3}h`} icon={Clock} color="green" />
      </div>

      {/* Weekly timetable view */}
      {schedule && (
        <Card>
          <div className="p-6 border-b border-gray-200 dark:border-gray-800">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              My Timetable — {schedule.weekLabel}
            </h3>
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
                        <td key={day} className="p-2">
                          <div className={`min-h-[64px] rounded-xl p-2 text-xs
                            ${slot
                              ? 'bg-primary-50 dark:bg-primary-900/20 border-2 border-primary-200 dark:border-primary-800'
                              : 'bg-gray-50 dark:bg-gray-800/30 border border-dashed border-gray-200 dark:border-gray-700'}`}>
                            {slot ? (
                              <div>
                                <p className="font-semibold text-primary-700 dark:text-primary-300 truncate">{slot.moduleName}</p>
                                {slot.courseName && <p className="text-gray-500 mt-0.5 truncate">{slot.courseName}</p>}
                              </div>
                            ) : (
                              <span className="text-gray-300 dark:text-gray-600">Free</span>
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
        </Card>
      )}

      {/* Assigned modules */}
      <Card>
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">My Assigned Modules</h3>
        </div>
        {uniqueModules.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No modules assigned yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {uniqueModules.map(mod => {
              const modSlots = mySlots.filter(s => s.moduleName === mod)
              return (
                <div key={mod} className="flex items-center justify-between px-6 py-4">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{mod}</p>
                    <p className="text-sm text-gray-500 mt-0.5">{modSlots.length} slot{modSlots.length !== 1 ? 's' : ''} · {modSlots.length * 3}h total</p>
                  </div>
                  <Badge color="blue">{modSlots.length * 3}h</Badge>
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
