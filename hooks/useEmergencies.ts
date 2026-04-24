'use client'
import { useState, useEffect } from 'react'
import type { Emergency } from '@/types'
import { mockEmergencies } from '@/data/mockData'

export function useEmergencies() {
  const [emergencies, setEmergencies] = useState<Emergency[]>(mockEmergencies)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)

  const refresh = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/emergencies?status=active')
      if (res.ok) {
        const data = await res.json()
        setEmergencies(data.emergencies)
      }
    } catch (e) {
      setError('Failed to fetch emergencies')
    } finally {
      setLoading(false)
    }
  }

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setEmergencies(prev =>
        prev.map(e => ({
          ...e,
          updatedAt: new Date(),
        }))
      )
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  const activeCount   = emergencies.filter(e => e.status === 'active').length
  const criticalCount = emergencies.filter(e => e.severity === 'critical' && e.status === 'active').length

  return { emergencies, loading, error, refresh, activeCount, criticalCount }
}
