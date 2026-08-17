import api from './api'
import type {
  LoginRequest, LoginResponse,
  CreateLeaveRequest, LeaveRequest, ReviewLeaveRequest,
  CreateNominationRequest, Nomination, EotmWinner,
  CreateShoutoutRequest, Shoutout,
  DashboardData, Employee,
  TrainingModule, TrainingProgress, CreateTrainingModuleRequest, UpdateTrainingProgressRequest,
  EotmWinner
} from '../types'

// ─── Auth ────────────────────────────────────────────────
export const authService = {
  login: (data: LoginRequest) =>
    api.post<LoginResponse>('/auth/login', data).then(r => r.data),
}

// ─── Admin ───────────────────────────────────────────────
export const adminService = {
  getEmployees: () =>
    api.get<Employee[]>('/admin/employees').then(r => r.data),
  resetPassword: (id: number, newPassword: string) =>
    api.patch(`/admin/employees/${id}/reset-password`, JSON.stringify(newPassword), {
      headers: { 'Content-Type': 'application/json' }
    }),
  toggleActive: (id: number) =>
    api.patch<{ isActive: boolean }>(`/admin/employees/${id}/toggle-active`).then(r => r.data),
  declareEotm: (data: EotmWinner) =>
    api.post<EotmWinner>('/admin/eotm/declare', data).then(r => r.data),
}

// ─── Leave ───────────────────────────────────────────────
export const leaveService = {
  create: (data: CreateLeaveRequest) =>
    api.post<LeaveRequest>('/leave', data).then(r => r.data),
  getMine: () =>
    api.get<LeaveRequest[]>('/leave/my').then(r => r.data),
  getPending: () =>
    api.get<LeaveRequest[]>('/leave/pending').then(r => r.data),
  getAll: () =>
    api.get<LeaveRequest[]>('/leave').then(r => r.data),
  review: (id: number, data: ReviewLeaveRequest) =>
    api.patch<LeaveRequest>(`/leave/${id}/review`, data).then(r => r.data),
  cancel: (id: number) =>
    api.delete(`/leave/${id}`),
}

// ─── EOTM ────────────────────────────────────────────────
export const eotmService = {
  nominate: (data: CreateNominationRequest) =>
    api.post<Nomination>('/eotm/nominate', data).then(r => r.data),
  getNominations: (month?: number, year?: number) =>
    api.get<Nomination[]>('/eotm/nominations', { params: { month, year } }).then(r => r.data),
  getWinners: () =>
    api.get<EotmWinner[]>('/eotm/winners').then(r => r.data),
  getCurrentWinner: () =>
    api.get<EotmWinner | null>('/eotm/winners/current').then(r => r.data),
}

// ─── Recognition ─────────────────────────────────────────
export const recognitionService = {
  post: (data: CreateShoutoutRequest) =>
    api.post<Shoutout>('/recognition', data).then(r => r.data),
  getFeed: (page = 1, pageSize = 20) =>
    api.get<Shoutout[]>('/recognition', { params: { page, pageSize } }).then(r => r.data),
  like: (id: number) =>
    api.post(`/recognition/${id}/like`),
}

// ─── Dashboard ───────────────────────────────────────────
export const dashboardService = {
  get: () =>
    api.get<DashboardData>('/dashboard').then(r => r.data),
}

// ─── Employees ───────────────────────────────────────────
export const employeeService = {
  getAll: () =>
    api.get<Employee[]>('/employees').then(r => r.data),
}

// ─── Training ────────────────────────────────────────────
export const trainingService = {
  getAll: () =>
    api.get<TrainingModule[]>('/training').then(r => r.data),
  getById: (id: number) =>
    api.get<TrainingModule>(`/training/${id}`).then(r => r.data),
  create: (data: CreateTrainingModuleRequest, file?: File) => {
    const formData = new FormData()
    formData.append('title', data.title)
    formData.append('description', data.description)
    formData.append('category', data.category)
    formData.append('estimatedMinutes', data.estimatedMinutes.toString())
    if (file) formData.append('file', file)
    
    return api.post<TrainingModule>('/training', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(r => r.data)
  },
  getProgress: () =>
    api.get<TrainingProgress[]>('/training/progress').then(r => r.data),
  updateProgress: (data: UpdateTrainingProgressRequest) =>
    api.post<TrainingProgress>('/training/progress', data).then(r => r.data),
}
