import { useEffect, useState } from 'react'
import { adminService, eotmService } from '../services'
import { useAuthStore } from '../store/authStore'
import type { Employee, Nomination } from '../types'
import { Users, Shield, ShieldOff, Key, Trophy, Search, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

export default function AdminPage() {
  const { employee: me } = useAuthStore()
  if (me?.role !== 'Admin') return <div className="p-8 text-center text-red-500">Access Denied</div>

  const [employees, setEmployees] = useState<Employee[]>([])
  const [nominations, setNominations] = useState<Nomination[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  const loadData = async () => {
    try {
      const [emps, noms] = await Promise.all([
        adminService.getEmployees(),
        eotmService.getNominations()
      ])
      setEmployees(emps)
      setNominations(noms)
    } catch {
      toast.error('Failed to load admin data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const handleResetPassword = async (id: number) => {
    const newPass = prompt('Enter new password:')
    if (!newPass) return
    try {
      await adminService.resetPassword(id, newPass)
      toast.success('Password reset successfully')
    } catch {
      toast.error('Failed to reset password')
    }
  }

  const handleToggleActive = async (id: number) => {
    try {
      const { isActive } = await adminService.toggleActive(id)
      setEmployees(prev => prev.map(e => e.id === id ? { ...e, isActive } : e))
      toast.success(isActive ? 'Employee activated' : 'Employee deactivated')
    } catch {
      toast.error('Failed to toggle status')
    }
  }

  const handleDeclareWinner = async (nomineeId: number, count: number) => {
    const announcement = prompt('Add an announcement message (optional):') ?? ''
    const now = new Date()
    try {
      const nominee = employees.find(e => e.id === nomineeId)
      if (!nominee) return

      await adminService.declareEotm({
        id: 0,
        employee: nominee,
        month: now.getMonth() + 1,
        year: now.getFullYear(),
        voteCount: count,
        announcement,
        createdAt: new Date().toISOString()
      })
      toast.success('EOTM winner declared!')
    } catch {
      toast.error('Failed to declare winner')
    }
  }

  const filteredEmployees = employees.filter(e => 
    e.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Group nominations by nominee
  const nominationStats = nominations.reduce((acc, n) => {
    acc[n.nominee.id] = (acc[n.nominee.id] || 0) + 1
    return acc
  }, {} as Record<number, number>)

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
    </div>
  )

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Control Panel</h1>
        <p className="text-gray-500 mt-1">Manage employees and platform settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Employee Management */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Users size={20} className="text-indigo-600" />
              Employee Directory
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 font-medium">
                <tr>
                  <th className="px-6 py-3">Employee</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredEmployees.map(emp => (
                  <tr key={emp.id} className={clsx("hover:bg-gray-50 transition-colors", !emp.isActive && "bg-gray-50/50")}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                          {emp.firstName[0]}
                        </div>
                        <div>
                          <p className={clsx("font-medium", !emp.isActive && "text-gray-400 line-through")}>
                            {emp.firstName} {emp.lastName}
                          </p>
                          <p className="text-xs text-gray-500">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={clsx(
                        "px-2 py-0.5 rounded-full text-xs font-medium",
                        emp.role === 'Admin' ? "bg-purple-100 text-purple-700" :
                        emp.role === 'Manager' ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"
                      )}>
                        {emp.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleResetPassword(emp.id)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 transition-colors"
                          title="Reset Password"
                        >
                          <Key size={16} />
                        </button>
                        <button
                          onClick={() => handleToggleActive(emp.id)}
                          className={clsx(
                            "p-1.5 transition-colors",
                            emp.isActive ? "text-gray-400 hover:text-red-500" : "text-green-400 hover:text-green-600"
                          )}
                          title={emp.isActive ? "Deactivate" : "Activate"}
                        >
                          {emp.isActive ? <ShieldOff size={16} /> : <Shield size={16} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* EOTM Management */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Trophy size={20} className="text-amber-500" />
            EOTM Nominations
          </h2>
          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm space-y-4">
            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Current Month Stats</p>
            {Object.entries(nominationStats).length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No nominations yet</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(nominationStats)
                  .sort(([, a], [, b]) => b - a)
                  .map(([id, count]) => {
                    const nominee = employees.find(e => e.id === parseInt(id))
                    return (
                      <div key={id} className="flex items-center justify-between group">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-amber-50 text-amber-600 text-[10px] flex items-center justify-center font-bold">
                            {count}
                          </div>
                          <span className="text-sm font-medium text-gray-700">
                            {nominee?.firstName} {nominee?.lastName}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeclareWinner(parseInt(id), count)}
                          className="text-xs font-bold text-indigo-600 hover:text-indigo-700 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          DECLARE WINNER
                        </button>
                      </div>
                    )
                  })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
