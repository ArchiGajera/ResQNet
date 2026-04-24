'use client'
import { createContext, useContext, useEffect, useState } from 'react'

type Theme = 'dark' | 'light'

interface ThemeContextType {
  theme: Theme
  toggleTheme: () => void
  isDark: boolean
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  toggleTheme: () => {},
  isDark: true,
})

function applyTheme(t: Theme) {
  const root = document.documentElement
  if (t === 'light') {
    root.setAttribute('data-theme', 'light')
    root.style.setProperty('--background', '210 40% 96%')
    root.style.setProperty('--foreground', '222 47% 10%')
    root.style.setProperty('--card', '0 0% 100%')
    document.body.style.background = '#f0f4ff'
    document.body.style.color = '#0f172a'
  } else {
    root.setAttribute('data-theme', 'dark')
    root.style.removeProperty('--background')
    root.style.removeProperty('--foreground')
    root.style.removeProperty('--card')
    document.body.style.background = '#020817'
    document.body.style.color = '#ffffff'
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const saved = localStorage.getItem('resqnet-theme') as Theme | null
      const t = saved === 'light' ? 'light' : 'dark'
      setTheme(t)
      applyTheme(t)
    } catch {
      applyTheme('dark')
    }
  }, [])

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    applyTheme(next)
    try { localStorage.setItem('resqnet-theme', next) } catch {}
  }

  if (!mounted) return <>{children}</>

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isDark: theme === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
