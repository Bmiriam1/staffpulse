import { useEffect, useState, useCallback } from 'react'
import { recognitionService, employeeService } from '../services'
import { useAuthStore } from '../store/authStore'
import { useRecognitionHub } from '../hooks/useRecognitionHub'
import type { Shoutout, Employee, CreateShoutoutRequest } from '../types'
import { SHOUTOUT_TAGS } from '../types'
import { Heart, Plus, X, Send } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import clsx from 'clsx'

function ShoutoutCard({ shoutout, onLike }: { shoutout: Shoutout, onLike: (id: number) => void }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-sm transition-shadow">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-sm flex-shrink-0">
          {shoutout.from.firstName[0]}{shoutout.from.lastName[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-900 text-sm">
              {shoutout.from.firstName} {shoutout.from.lastName}
            </span>
            <span className="text-gray-400 text-sm">→</span>
            <span className="font-semibold text-indigo-600 text-sm">
              {shoutout.to.firstName} {shoutout.to.lastName}
            </span>
            {shoutout.tag && (
              <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded-full">
                {shoutout.tag}
              </span>
            )}
          </div>
          <p className="text-gray-700 text-sm mt-2 leading-relaxed">{shoutout.message}</p>
          <div className="flex items-center gap-4 mt-3">
            <button
              onClick={() => onLike(shoutout.id)}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-rose-500 transition-colors group"
            >
              <Heart size={14} className="group-hover:fill-rose-500 group-hover:text-rose-500 transition" />
              {shoutout.likeCount > 0 && <span>{shoutout.likeCount}</span>}
            </button>
            <span className="text-xs text-gray-300">
              {formatDistanceToNow(new Date(shoutout.createdAt), { addSuffix: true })}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function RecognitionPage() {
  const { employee } = useAuthStore()
  const [feed, setFeed] = useState<Shoutout[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState<CreateShoutoutRequest>({ toEmployeeId: 0, message: '', tag: '' })

  const loadFeed = async () => {
    try {
      const data = await recognitionService.getFeed()
      setFeed(data)
    } catch {
      toast.error('Failed to load feed')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFeed()
    employeeService.getAll()
      .then(emps => setEmployees(emps.filter(e => e.id !== employee?.id)))
      .catch(() => {})
  }, [])

  // Real-time: prepend new shoutouts from SignalR
  const onNewShoutout = useCallback((shoutout: Shoutout) => {
    setFeed(prev => [shoutout, ...prev])
    if (shoutout.from.id !== employee?.id) {
      toast(`📣 ${shoutout.from.firstName} gave a shoutout to ${shoutout.to.firstName}!`)
    }
  }, [employee?.id])

  useRecognitionHub(onNewShoutout)

  const handleLike = async (id: number) => {
    try {
      await recognitionService.like(id)
      setFeed(prev => prev.map(s => s.id === id ? { ...s, likeCount: s.likeCount + 1 } : s))
    } catch {
      toast.error('Failed to like')
    }
  }

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.toEmployeeId) return toast.error('Please select a colleague')
    try {
      await recognitionService.post(form)
      setShowForm(false)
      setForm({ toEmployeeId: 0, message: '', tag: '' })
      // Feed updates via SignalR
    } catch {
      toast.error('Failed to post shoutout')
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recognition Wall</h1>
          <p className="text-gray-500 mt-1">Celebrate your colleagues' wins 🎉</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition">
          <Plus size={16} /> Give Shoutout
        </button>
      </div>

      {feed.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3">📣</div>
          <p>The wall is quiet... for now.</p>
          <p className="text-sm mt-1">Give the first shoutout!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {feed.map(s => (
            <ShoutoutCard key={s.id} shoutout={s} onLike={handleLike} />
          ))}
        </div>
      )}

      {/* Post modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Give a Shoutout 📣</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handlePost} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Who are you shouting out?</label>
                <select
                  value={form.toEmployeeId || ''}
                  onChange={e => setForm(f => ({ ...f, toEmployeeId: parseInt(e.target.value) }))}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select colleague...</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.firstName} {e.lastName} — {e.department}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tag (optional)</label>
                <div className="flex flex-wrap gap-2">
                  {SHOUTOUT_TAGS.map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, tag: f.tag === tag ? '' : tag }))}
                      className={clsx(
                        'px-3 py-1 rounded-full text-xs font-medium border transition',
                        form.tag === tag
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-gray-600 border-gray-300 hover:border-indigo-300'
                      )}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea
                  value={form.message}
                  onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                  required rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  placeholder="What did they do that deserves recognition?"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition flex items-center justify-center gap-2">
                  <Send size={14} /> Post Shoutout
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
