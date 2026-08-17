import { useEffect, useState } from 'react'
import { trainingService } from '../services'
import { useAuthStore } from '../store/authStore'
import type { TrainingModule, TrainingProgress, CreateTrainingModuleRequest } from '../types'
import { BookOpen, CheckCircle, Clock, ExternalLink, Plus, Search, Filter } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

export default function TrainingPage() {
  const { employee } = useAuthStore()
  const isAdmin = employee?.role === 'Admin'

  const [modules, setModules] = useState<TrainingModule[]>([])
  const [progress, setProgress] = useState<TrainingProgress[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [newModule, setNewModule] = useState<CreateTrainingModuleRequest>({
    title: '', description: '', contentUrl: '', category: 'General', estimatedMinutes: 30
  })

  const loadData = async () => {
    try {
      const [allModules, myProgress] = await Promise.all([
        trainingService.getAll(),
        trainingService.getProgress()
      ])
      setModules(allModules)
      setProgress(myProgress)
    } catch (error) {
      toast.error('Failed to load training data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await trainingService.create(newModule, selectedFile || undefined)
      toast.success('Training module created!')
      setShowAddForm(false)
      setSelectedFile(null)
      setNewModule({ title: '', description: '', contentUrl: '', category: 'General', estimatedMinutes: 30 })
      loadData()
    } catch (error) {
      toast.error('Failed to create module')
    }
  }

  const handleStartModule = async (moduleId: number) => {
    const currentProgress = progress.find(p => p.moduleId === moduleId)
    if (!currentProgress) {
      try {
        await trainingService.updateProgress({ moduleId, progressPercentage: 10, isCompleted: false })
        loadData()
      } catch (error) {
        console.error('Failed to start module progress')
      }
    }
  }

  const handleCompleteModule = async (moduleId: number) => {
    try {
      await trainingService.updateProgress({ moduleId, progressPercentage: 100, isCompleted: true })
      toast.success('Module marked as completed!')
      loadData()
    } catch (error) {
      toast.error('Failed to update progress')
    }
  }

  const getFullUrl = (url: string) => {
    if (!url) return '#'
    if (url.startsWith('http')) return url
    return `http://127.0.0.1:5000${url}`
  }

  const categories = ['All', ...new Set(modules.map(m => m.category))]

  const filteredModules = modules.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'All' || m.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Learning Management</h1>
          <p className="text-gray-500">Upskill yourself with our curated training content</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus size={20} />
            Add Module
          </button>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search modules..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
          <Filter size={20} className="text-gray-400 shrink-0" />
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={clsx(
                "px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors",
                selectedCategory === cat
                  ? "bg-indigo-100 text-indigo-700 font-medium"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredModules.map(module => {
          const modProgress = progress.find(p => p.moduleId === module.id)
          const isCompleted = modProgress?.isCompleted

          return (
            <div key={module.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-shadow">
              <div className="p-5 flex-1 space-y-4">
                <div className="flex items-start justify-between">
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded uppercase tracking-wider">
                    {module.category}
                  </span>
                  {isCompleted && (
                    <span className="flex items-center gap-1 text-green-600 text-xs font-bold">
                      <CheckCircle size={14} />
                      COMPLETED
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 leading-tight">{module.title}</h3>
                  <p className="text-gray-500 text-sm mt-2 line-clamp-3">{module.description}</p>
                </div>
                <div className="flex items-center gap-4 text-gray-400 text-sm">
                  <div className="flex items-center gap-1">
                    <Clock size={16} />
                    {module.estimatedMinutes} min
                  </div>
                  <div className="flex items-center gap-1">
                    <BookOpen size={16} />
                    Module
                  </div>
                </div>
              </div>

              <div className="px-5 py-4 bg-gray-50 border-t border-gray-100">
                {!isCompleted ? (
                  <div className="flex items-center justify-between gap-3">
                    <a
                      href={getFullUrl(module.contentUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleStartModule(module.id)}
                      className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-300 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                    >
                      <ExternalLink size={16} />
                      View Content
                    </a>
                    <button
                      onClick={() => handleCompleteModule(module.id)}
                      className="flex-1 bg-indigo-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                    >
                      Complete
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <div className="w-full bg-green-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-green-500 h-full w-full" />
                    </div>
                    <a
                      href={getFullUrl(module.contentUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 text-indigo-600 text-sm font-medium hover:underline"
                    >
                      <ExternalLink size={14} />
                      Review Content
                    </a>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {filteredModules.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
          <BookOpen className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="text-lg font-medium text-gray-900">No modules found</h3>
          <p className="text-gray-500">Try adjusting your search or filters</p>
        </div>
      )}

      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold">Add Training Module</h2>
              <button onClick={() => setShowAddForm(false)} className="text-gray-400 hover:text-gray-600">
                <Plus className="rotate-45" size={24} />
              </button>
            </div>
            <form onSubmit={handleCreateModule} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  required
                  type="text"
                  value={newModule.title}
                  onChange={e => setNewModule({ ...newModule, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., Security Awareness"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={newModule.description}
                  onChange={e => setNewModule({ ...newModule, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="What will users learn?"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <input
                    required
                    type="text"
                    value={newModule.category}
                    onChange={e => setNewModule({ ...newModule, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g., Compliance"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Est. Minutes</label>
                  <input
                    required
                    type="number"
                    value={newModule.estimatedMinutes}
                    onChange={e => setNewModule({ ...newModule, estimatedMinutes: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Content File (PDF/Video)</label>
                <input
                  type="file"
                  onChange={e => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>
              <div className="text-center text-xs text-gray-400">OR</div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">External Content URL</label>
                <input
                  type="url"
                  value={newModule.contentUrl}
                  onChange={e => setNewModule({ ...newModule, contentUrl: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="https://example.com/file.pdf"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition-colors mt-2"
              >
                Create Module
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
