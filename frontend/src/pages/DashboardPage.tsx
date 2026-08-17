import { useEffect, useState } from 'react'
import { dashboardService } from '../services'
import type { DashboardData } from '../types'
import { Users, CalendarOff, Clock, Trophy, Cake, CalendarDays } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

function StatCard({ icon: Icon, label, value, color }: {
  icon: React.ElementType, label: string, value: number | string, color: string
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  )
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardService.get()
      .then(setData)
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!data) return null

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">{format(new Date(), 'EEEE, MMMM d yyyy')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Users} label="Total Employees" value={data.totalEmployees} color="bg-indigo-500" />
        <StatCard icon={Clock} label="Pending Leaves" value={data.pendingLeaves} color="bg-amber-500" />
        <StatCard icon={CalendarOff} label="On Leave Today" value={data.onLeaveToday} color="bg-rose-500" />
        <StatCard
          icon={CalendarDays}
          label="Leave Balance"
          value={`${data.myLeaveBalance.used}/${data.myLeaveBalance.total}`}
          color="bg-emerald-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* EOTM */}
        <div className="lg:col-span-1 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center gap-2 mb-4">
            <Trophy size={20} />
            <span className="font-semibold">Employee of the Month</span>
          </div>
          {data.currentEotm ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3 text-2xl">
                🏆
              </div>
              <p className="font-bold text-xl">
                {data.currentEotm.employee.firstName} {data.currentEotm.employee.lastName}
              </p>
              <p className="text-indigo-200 text-sm mt-1">{data.currentEotm.employee.department}</p>
              <p className="text-indigo-100 text-sm mt-2">
                {MONTH_NAMES[data.currentEotm.month - 1]} {data.currentEotm.year}
              </p>
              {data.currentEotm.announcement && (
                <p className="text-white/80 text-xs mt-3 italic">"{data.currentEotm.announcement}"</p>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-indigo-200">
              <p>No winner declared yet</p>
              <p className="text-sm mt-1">Nominations are open!</p>
            </div>
          )}
        </div>

        {/* Upcoming Birthdays */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Cake size={18} className="text-pink-500" />
            <h2 className="font-semibold text-gray-900">Upcoming Birthdays</h2>
          </div>
          {data.upcomingBirthdays.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No birthdays in the next 30 days</p>
          ) : (
            <ul className="space-y-3">
              {data.upcomingBirthdays.map(emp => (
                <li key={emp.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-medium text-sm flex-shrink-0">
                    {emp.firstName[0]}{emp.lastName[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{emp.firstName} {emp.lastName}</p>
                    <p className="text-xs text-gray-400">
                      {emp.birthday ? format(new Date(emp.birthday + 'T00:00:00'), 'MMM d') : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Shoutouts */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">📣</span>
            <h2 className="font-semibold text-gray-900">Recent Shoutouts</h2>
          </div>
          {data.recentShoutouts.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No shoutouts yet. Be the first!</p>
          ) : (
            <ul className="space-y-3">
              {data.recentShoutouts.map(s => (
                <li key={s.id} className="text-sm">
                  <span className="font-medium text-gray-900">{s.from.firstName}</span>
                  <span className="text-gray-500"> → </span>
                  <span className="font-medium text-indigo-600">{s.to.firstName}</span>
                  {s.tag && (
                    <span className="ml-1.5 text-xs bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded">
                      {s.tag}
                    </span>
                  )}
                  <p className="text-gray-500 truncate mt-0.5">{s.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
