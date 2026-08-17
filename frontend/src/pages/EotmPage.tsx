import { useEffect, useState } from 'react'
import { eotmService, employeeService } from '../services'
import { useAuthStore } from '../store/authStore'
import type { Nomination, EotmWinner, Employee } from '../types'
import { Trophy, Plus, X } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const MONTH_NAMES = ['January','February','March','April','May','June',
  'July','August','September','October','November','December']

export default function EotmPage() {
  const { employee } = useAuthStore()
  const [nominations, setNominations] = useState<Nomination[]>([])
  const [winners, setWinners] = useState<EotmWinner[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [showForm, setShowForm] = useState(false)
  const [nomineeId, setNomineeId] = useState('')
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(true)

  const now = new Date()

  const loadData = async () => {
    try {
      const [noms, wins, emps] = await Promise.all([
        eotmService.getNominations(),
        eotmService.getWinners(),
        employeeService.getAll()
      ])
      setNominations(noms)
      setWinners(wins)
      setEmployees(emps.filter(e => e.id !== employee?.id))
    } catch {
      toast.error('Failed to load EOTM data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const handleNominate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await eotmService.nominate({ nomineeId: parseInt(nomineeId), reason })
      toast.success('Nomination submitted! 🎉')
      setShowForm(false)
      setNomineeId('')
      setReason('')
      loadData()
    } catch {
      toast.error('Failed to nominate — you may have already nominated this person this month')
    }
  }

  // Tally votes from nominations
  const tally = nominations.reduce<Record<number, { emp: Employee, count: number, reasons: string[] }>>((acc, n) => {
    if (!acc[n.nominee.id]) acc[n.nominee.id] = { emp: n.nominee, count: 0, reasons: [] }
    acc[n.nominee.id].count++
    acc[n.nominee.id].reasons.push(n.reason)
    return acc
  }, {})
  const ranked = Object.values(tally).sort((a, b) => b.count - a.count)

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employee of the Month</h1>
          <p className="text-gray-500 mt-1">Nominate a colleague for {MONTH_NAMES[now.getMonth()]} {now.getFullYear()}</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition">
          <Plus size={16} /> Nominate
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Current leaderboard */}
        <div className="lg:col-span-2">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            {MONTH_NAMES[now.getMonth()]} Leaderboard
          </h2>
          {ranked.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-gray-400">
              <Trophy size={32} className="mx-auto mb-3 text-gray-300" />
              <p>No nominations yet this month.</p>
              <p className="text-sm mt-1">Be the first to nominate someone!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {ranked.map((item, idx) => (
                <div key={item.emp.id}
                  className={clsx('bg-white border rounded-xl p-4 flex items-center gap-4',
                    idx === 0 ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200'
                  )}>
                  <div className={clsx('w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0',
                    idx === 0 ? 'bg-yellow-400 text-white' :
                    idx === 1 ? 'bg-gray-300 text-gray-700' :
                    idx === 2 ? 'bg-orange-300 text-white' :
                    'bg-gray-100 text-gray-500'
                  )}>
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {item.emp.firstName} {item.emp.lastName}
                      {idx === 0 && <span className="ml-2">🏆</span>}
                    </p>
                    <p className="text-xs text-gray-400">{item.emp.department}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-indigo-600">{item.count}</span>
                    <p className="text-xs text-gray-400">nomination{item.count !== 1 ? 's' : ''}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Hall of Fame */}
        <div>
          <h2 className="text-base font-semibold text-gray-900 mb-4">Hall of Fame</h2>
          {winners.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-6 text-center text-gray-400 text-sm">
              No winners declared yet
            </div>
          ) : (
            <div className="space-y-3">
              {winners.slice(0, 6).map(w => (
                <div key={w.id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm flex-shrink-0">
                    {w.employee.firstName[0]}{w.employee.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {w.employee.firstName} {w.employee.lastName}
                    </p>
                    <p className="text-xs text-gray-400">
                      {MONTH_NAMES[w.month - 1]} {w.year}
                    </p>
                  </div>
                  <Trophy size={16} className="text-yellow-400 flex-shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Nominate modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Nominate a Colleague</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleNominate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Who deserves it?</label>
                <select value={nomineeId} onChange={e => setNomineeId(e.target.value)} required
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select a colleague...</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>
                      {e.firstName} {e.lastName} — {e.department}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Why do they deserve it?</label>
                <textarea value={reason} onChange={e => setReason(e.target.value)} required rows={4}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  placeholder="Tell us what makes them stand out this month..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition">
                  Submit Nomination
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
