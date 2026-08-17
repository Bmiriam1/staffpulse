import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Employee } from '../types'

interface AuthState {
  token: string | null
  employee: Employee | null
  isAuthenticated: boolean
  login: (token: string, employee: Employee) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      employee: null,
      isAuthenticated: false,
      login: (token, employee) => {
        localStorage.setItem('sp_token', token)
        set({ token, employee, isAuthenticated: true })
      },
      logout: () => {
        localStorage.removeItem('sp_token')
        set({ token: null, employee: null, isAuthenticated: false })
      }
    }),
    { name: 'staffpulse-auth' }
  )
)
