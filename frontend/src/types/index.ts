// ─── Auth ────────────────────────────────────────────────
export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  employee: Employee
}

// ─── Employee ────────────────────────────────────────────
export interface Employee {
  id: number
  firstName: string
  lastName: string
  email: string
  department: string
  role: 'Employee' | 'Manager' | 'Admin'
  avatarUrl?: string
  birthday?: string // DateOnly as ISO string YYYY-MM-DD
  annualLeaveTotal: number
  annualLeaveUsed: number
}

// ─── Leave ───────────────────────────────────────────────
export type LeaveType = 'Annual' | 'Sick' | 'Family' | 'Unpaid' | 'Other'
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled'

export interface CreateLeaveRequest {
  type: LeaveType
  startDate: string
  endDate: string
  reason: string
}

export interface LeaveRequest {
  id: number
  employee: Employee
  type: LeaveType
  startDate: string
  endDate: string
  reason: string
  status: LeaveStatus
  totalDays: number
  reviewedBy?: Employee
  reviewNote?: string
  reviewedAt?: string
  createdAt: string
}

export interface ReviewLeaveRequest {
  approve: boolean
  note?: string
}

// ─── EOTM ────────────────────────────────────────────────
export interface CreateNominationRequest {
  nomineeId: number
  reason: string
}

export interface Nomination {
  id: number
  nominee: Employee
  nominator: Employee
  reason: string
  month: number
  year: number
  createdAt: string
}

export interface EotmWinner {
  id: number
  employee: Employee
  month: number
  year: number
  voteCount: number
  announcement?: string
  createdAt: string
}

// ─── Shoutouts ───────────────────────────────────────────
export interface CreateShoutoutRequest {
  toEmployeeId: number
  message: string
  tag?: string
}

export interface Shoutout {
  id: number
  from: Employee
  to: Employee
  message: string
  tag?: string
  likeCount: number
  createdAt: string
}

// ─── Dashboard ───────────────────────────────────────────
export interface DashboardData {
  totalEmployees: number
  pendingLeaves: number
  onLeaveToday: number
  myLeaveBalance: LeaveBalance
  currentEotm?: EotmWinner
  upcomingBirthdays: Employee[]
  recentShoutouts: Shoutout[]
}

export interface LeaveBalance {
  total: number
  used: number
  remaining: number
}

// ─── Training ────────────────────────────────────────────
export interface TrainingModule {
  id: number
  title: string
  description: string
  contentUrl: string
  category: string
  estimatedMinutes: number
  createdAt: string
}

export interface TrainingProgress {
  moduleId: number
  employeeId: number
  isCompleted: boolean
  completedAt?: string
  progressPercentage: number
  lastAccessedAt: string
}

export interface CreateTrainingModuleRequest {
  title: string
  description: string
  contentUrl: string
  category: string
  estimatedMinutes: number
}

export interface UpdateTrainingProgressRequest {
  moduleId: number
  progressPercentage: number
  isCompleted: boolean
}

export const SHOUTOUT_TAGS = [
  'Teamwork', 'Innovation', 'Above & Beyond',
  'Leadership', 'Customer Focus', 'Positivity', 'Problem Solving'
]

export const LEAVE_TYPES: LeaveType[] = ['Annual', 'Sick', 'Family', 'Unpaid', 'Other']
