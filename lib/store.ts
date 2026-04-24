import { create } from 'zustand'
import type { Emergency, Alert, Volunteer, DashboardStats, AppNotification } from '@/types'
import { mockEmergencies, mockAlerts, mockVolunteers, mockStats } from '@/data/mockData'

interface AppStore {
  // Data
  emergencies: Emergency[]
  alerts: Alert[]
  volunteers: Volunteer[]
  stats: DashboardStats
  notifications: AppNotification[]

  // UI state
  sidebarCollapsed: boolean
  globalLoading: boolean
  soundEnabled: boolean

  // Actions
  setEmergencies: (e: Emergency[]) => void
  setAlerts: (a: Alert[]) => void
  setVolunteers: (v: Volunteer[]) => void
  addNotification: (n: Omit<AppNotification, 'id' | 'createdAt' | 'isRead'>) => void
  markNotificationRead: (id: string) => void
  clearNotifications: () => void
  setSidebarCollapsed: (v: boolean) => void
  toggleSound: () => void
  refreshData: () => void
}

export const useAppStore = create<AppStore>((set, get) => ({
  emergencies: mockEmergencies,
  alerts:      mockAlerts,
  volunteers:  mockVolunteers,
  stats:       mockStats,
  notifications: [],
  sidebarCollapsed: false,
  globalLoading:    false,
  soundEnabled:     true,

  setEmergencies: (emergencies) => set({ emergencies }),
  setAlerts:      (alerts)      => set({ alerts }),
  setVolunteers:  (volunteers)  => set({ volunteers }),

  addNotification: (n) => set(state => ({
    notifications: [
      {
        id: Date.now().toString(),
        createdAt: new Date(),
        isRead: false,
        ...n,
      },
      ...state.notifications,
    ].slice(0, 20),
  })),

  markNotificationRead: (id) => set(state => ({
    notifications: state.notifications.map(n =>
      n.id === id ? { ...n, isRead: true } : n
    ),
  })),

  clearNotifications: () => set({ notifications: [] }),
  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
  toggleSound: () => set(state => ({ soundEnabled: !state.soundEnabled })),

  refreshData: () => {
    // In production: re-fetch from Firebase
    set({
      emergencies: mockEmergencies,
      alerts:      mockAlerts,
      volunteers:  mockVolunteers,
      stats:       mockStats,
    })
  },
}))
