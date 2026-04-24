'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthChange } from '@/firebase/auth'
import type { User } from 'firebase/auth'

interface AuthContextType {
  user: User | null
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true })

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthChange((u) => {
      setUser(u)
      setLoading(false)
      
      // Sync cookie for middleware
      if (u) {
        document.cookie = `resqnet_auth=true; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`
      } else {
        // Clear cookie when user is null (signed out)
        document.cookie = 'resqnet_auth=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
      }
    })
    return unsub
  }, [])

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
