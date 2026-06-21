import { useEffect, useState } from 'react'
import { schedulingService } from '../../services'
import { PageHeader, Card, Badge, Loader } from '../../components/ui'
import { Calendar } from 'lucide-react'

const DAYS  = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY']
const SLOTS = ['8AM-11AM', '11AM-2PM', '2PM-5PM', '5PM-8PM']

export default function StudentSchedulePage() {
  const [schedules, setSchedules] = useState([])
  const [selected,  setSelected]  = useState(null)
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    schedulingService.getAll().catch(() => []).then(data => {
      setSchedules(data)
      if (data.length > 0) setSelected(data[0])
    }).finally(() => setLoading(false))
  }, [])

  const getSlot = (day, label) =>
    selected?.slots?.find(s => s.dayOfWeek === day && s.slotLabel === label && s.allocated)

  if (loading) return <Loader />

  return (
    <div className="space-y-6">
      <PageHeader title="Class Schedule" subtitle="View the weekly timetable for your courses" />

      {/* Week selector */}
      {schedules.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {schedules.map(s => (
            <button key={s.id} onClick={() => setSelected(s)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all
                ${selected?.id === s.id
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700 hover:border-primary-500'}`}>
              <Calendar className="w-4 h-4" />
              {s.weekLabel}
            </button>
          ))}
        </div>
      )}

      {schedules.length === 0 ? (
        <Card className="p-16 text-center">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No schedules have been published yet.</p>
        </Card>
      ) : selected && (
        <Card>
          <div className="p-6 border-b border-gray-200 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Week: {selected.weekLabel}
              <span className="text-sm font-normal text-gray-500 ml-2">
                {selected.weekStartDate} → {selected.weekEndDate}
              </span>
            </h3>
          </div>
          <div className="p-4 overflow-x-auto">
            <table className="w-full border-collapse min-w-[600px]">
              <thead>
                <tr>
                  <th className="w-28 p-3 text-left text-xs font-semibold text-gray-500 uppercase">Time</th>
                  {DAYS.map(d => (
                    <th key={d} className="p-3 text-center text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SLOTS.map(label => (
                  <tr key={label} className="border-t border-gray-100 dark:border-gray-800">
                    <td className="p-3 text-xs font-medium text-gray-500 whitespace-nowrap">{label}</td>
                    {DAYS.map(day => {
                      const slot = getSlot(day, label)
                      return (
                        <td key={day} className="p-2">
                          <div className={`min-h-[70px] rounded-xl p-2 text-xs
                            ${slot
                              ? 'bg-primary-50 dark:bg-primary-900/20 border-2 border-primary-200 dark:border-primary-800'
                              : 'bg-gray-50 dark:bg-gray-800/30 border border-gray-100 dark:border-gray-800'}`}>
                            {slot ? (
                              <>
                                <p className="font-semibold text-primary-700 dark:text-primary-300 truncate">
                                  {slot.moduleName}
                                </p>
                                {slot.courseName && (
                                  <p className="text-gray-500 mt-0.5 truncate">{slot.courseName}</p>
                                )}
                                {slot.trainerName && (
                                  <p className="text-gray-400 mt-1 truncate">👤 {slot.trainerName}</p>
                                )}
                              </>
                            ) : (
                              <span className="text-gray-300 dark:text-gray-700">—</span>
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
    </div>
  )
}