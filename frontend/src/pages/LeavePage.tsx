import { useEffect, useState } from 'react'
import { leaveService } from '../services'
import { useAuthStore } from '../store/authStore'
import type { LeaveRequest, CreateLeaveRequest, LeaveType } from '../types'
import { LEAVE_TYPES } from '../types'
import { Plus, X, Check, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const STATUS_STYLES: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-green-50 text-green-700 border-green-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Cancelled: 'bg-gray-50 text-gray-500 border-gray-200',
}

export default function LeavePage() {
  const { employee } = useAuthStore()
  const isManagerOrAdmin = employee?.role === 'Manager' || employee?.role === 'Admin'

  const [myLeaves, setMyLeaves] = useState<LeaveRequest[]>([])
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'mine' | 'pending'>('mine')

  const [form, setForm] = useState<CreateLeaveRequest>({
    type: 'Annual', startDate: '', endDate: '', reason: ''
  })

  const loadData = async () => {
    try {
      const [mine, pending] = await Promise.all([
        leaveService.getMine(),
        isManagerOrAdmin ? leaveService.getPending() : Promise.resolve([])
      ])
      setMyLeaves(mine)
      setPendingLeaves(pending)
    } catch {
      toast.error('Failed to load leave data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await leaveService.create(form)
      toast.success('Leave request submitted!')
      setShowForm(false)
      setForm({ type: 'Annual', startDate: '', endDate: '', reason: '' })
      loadData()
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to submit request'
      toast.error(message)
    }
  }

  const handleReview = async (id: number, approve: boolean) => {
    const note = approve ? undefined : prompt('Reason for rejection (optional):') ?? undefined
    try {
      await leaveService.review(id, { approve, note })
      toast.success(approve ? 'Leave approved!' : 'Leave rejected')
      loadData()
    } catch {
      toast.error('Failed to process review')
    }
  }

  const handleCancel = async (id: number) => {
    if (!confirm('Cancel this leave request?')) return
    try {
      await leaveService.cancel(id)
      toast.success('Leave cancelled')
      loadData()
    } catch {
      toast.error('Failed to cancel leave')
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const LeaveCard = ({ leave, showActions }: { leave: LeaveRequest, showActions?: boolean }) => (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          {showActions && (
            <p className="text-sm font-semibold text-gray-900 mb-1">
              {leave.employee.firstName} {leave.employee.lastName}
              <span className="ml-2 text-xs font-normal text-gray-400">{leave.employee.department}</span>
            </p>
          )}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-gray-800">{leave.type} Leave</span>
            <span className={clsx('text-xs px-2 py-0.5 rounded border', STATUS_STYLES[leave.status])}>
              {leave.status}
            </span>
            <span className="text-xs text-gray-400">{leave.totalDays} day(s)</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {format(new Date(leave.startDate), 'MMM d')} – {format(new Date(leave.endDate), 'MMM d, yyyy')}
          </p>
          <p className="text-sm text-gray-600 mt-2">{leave.reason}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {showActions && leave.status === 'Pending' && (
            <>
              <button
                onClick={() => handleReview(leave.id, true)}
                className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition"
                title="Approve"
              >
                <Check size={16} />
              </button>
              <button
                onClick={() => handleReview(leave.id, false)}
                className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
                title="Reject"
              >
                <X size={16} />
              </button>
            </>
          )}
          {!showActions && leave.status === 'Pending' && (
            <button
              onClick={() => handleCancel(leave.id)}
              className="p-1.5 rounded-lg bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-500 transition"
              title="Cancel"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
      {leave.reviewNote && (
        <p className="mt-2 text-xs text-gray-400 italic border-t border-gray-100 pt-2">
          Note: {leave.reviewNote}
        </p>
      )}
    </div>
  )

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leave Management</h1>
          <p className="text-gray-500 mt-1">Request and track your leave</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
        >
          <Plus size={16} />
          Request Leave
        </button>
      </div>

      {/* Tabs */}
      {isManagerOrAdmin && (
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6 w-fit">
          {(['mine', 'pending'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={clsx('px-4 py-1.5 rounded-md text-sm font-medium transition', tab === t
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
              )}
            >
              {t === 'mine' ? 'My Requests' : `Pending Approval (${pendingLeaves.length})`}
            </button>
          ))}
        </div>
      )}

      {/* List */}
      <div className="space-y-3">
        {tab === 'mine' && myLeaves.map(l => <LeaveCard key={l.id} leave={l} />)}
        {tab === 'pending' && pendingLeaves.map(l => <LeaveCard key={l.id} leave={l} showActions />)}
        {(tab === 'mine' ? myLeaves : pendingLeaves).length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <p>{tab === 'mine' ? 'No leave requests yet.' : 'No pending requests.'}</p>
          </div>
        )}
      </div>

      {/* New request modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">New Leave Request</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                <select
                  value={form.type}
                  onChange={e => setForm(f => ({ ...f, type: e.target.value as LeaveType }))}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input type="date" value={form.startDate}
                    onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input type="date" value={form.endDate}
                    onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <textarea value={form.reason}
                  onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                  required rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  placeholder="Brief reason for leave..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
