'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Bot, Map, Radio, TrendingUp,
  Users, Shield, ChevronLeft, Moon, Sun, LogOut,
  Search, User, Menu, X, Clock
} from 'lucide-react'
import { useAuth } from '@/components/providers/AuthProvider'
import { useTheme } from '@/components/providers/ThemeProvider'
import { signOutUser } from '@/firebase/auth'
import toast from 'react-hot-toast'
import NotificationPanel from '@/components/ui/NotificationPanel'

const NAV_ITEMS = [
  { href: '/dashboard',       label: 'Dashboard',     icon: LayoutDashboard },
  { href: '/ai-chat',         label: 'AI Assistant',  icon: Bot },
  { href: '/map',             label: 'Emergency Map', icon: Map },
  { href: '/sos',             label: 'SOS Alert',     icon: Radio,   badge: 'SOS', badgeColor: 'bg-red-600' },
  { href: '/prediction',      label: 'Predictions',   icon: TrendingUp },
  { href: '/volunteers',      label: 'Volunteers',    icon: Users },
  { href: '/timeline',        label: 'Incident Timeline', icon: Clock },
  { href: '/command-center',  label: 'Command Center',icon: Shield },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { user } = useAuth()
  const { toggleTheme, isDark } = useTheme()

  const handleSignOut = async () => {
    await signOutUser()
    document.cookie = 'resqnet_auth=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    toast.success('Signed out')
    router.push('/')
  }

  const currentPage = NAV_ITEMS.find(n => n.href === pathname)

  return (
    <div className="flex h-screen bg-[#020817] overflow-hidden">

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* ── Sidebar ─────────────────────────────────────────── */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 240 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={`
          fixed md:relative z-50 h-full flex flex-col
          bg-[#0a0f1c] border-r border-white/5
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          transition-transform md:transition-none duration-300
        `}
        style={{ minWidth: collapsed ? 72 : 240 }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-5 border-b border-white/5">
          <Link href="/" className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-cyber">
              <Shield className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="font-orbitron font-bold text-white text-lg truncate">
                ResQNet
              </motion.span>
            )}
          </Link>
          <button onClick={() => setCollapsed(c => !c)}
            className="hidden md:flex w-7 h-7 items-center justify-center rounded-lg hover:bg-white/5 transition-colors text-white/40 hover:text-white flex-shrink-0"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* System status */}
        {!collapsed && (
          <div className="px-4 py-3 border-b border-white/5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-xs font-medium">Systems Online</span>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(item => {
            const active = pathname === item.href
            return (
              <Link key={item.href} href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                  ${active
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                  }
                `}>
                <item.icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-cyan-400' : 'group-hover:text-white'}`} />
                {!collapsed && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="text-sm font-medium truncate flex-1">
                    {item.label}
                  </motion.span>
                )}
                {!collapsed && item.badge && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${item.badgeColor} text-white`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Bottom actions */}
        <div className="px-2 py-4 border-t border-white/5 space-y-1">
          <button onClick={toggleTheme}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl w-full text-white/50 hover:text-white hover:bg-white/5 transition-all">
            {isDark
              ? <Moon className="w-5 h-5 flex-shrink-0 text-cyan-400" />
              : <Sun  className="w-5 h-5 flex-shrink-0 text-yellow-400" />
            }
            {!collapsed && (
              <span className="text-sm">{isDark ? 'Dark Mode' : 'Light Mode'}</span>
            )}
          </button>
          <button onClick={handleSignOut}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl w-full text-white/50 hover:text-red-400 hover:bg-red-500/5 transition-all">
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span className="text-sm">Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* ── Main Content ─────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top bar */}
        <header className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-white/5 bg-[#020817]/80 backdrop-blur-xl flex-shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileOpen(o => !o)}
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-white/5 text-white/60"
              aria-label="Toggle mobile menu">
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-white font-semibold text-base md:text-lg leading-tight">
                {currentPage?.label ?? 'ResQNet'}
              </h1>
              <p className="text-white/40 text-xs hidden sm:block">
                {getPageSubtitle(pathname)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            {/* Search */}
            <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/5 w-48 lg:w-64">
              <Search className="w-4 h-4 text-white/30 flex-shrink-0" />
              <input placeholder="Search..." className="bg-transparent text-white text-sm outline-none placeholder-white/30 w-full" />
            </div>


            {/* User */}
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center cursor-pointer">
              {user?.photoURL
                ? <img src={user.photoURL} className="w-full h-full rounded-xl object-cover" alt="user" />
                : <User className="w-4 h-4 text-white" />
              }
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex-1 min-h-0 overflow-hidden">
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

function getPageSubtitle(path: string): string {
  const map: Record<string, string> = {
    '/dashboard':      'Real-time emergency intelligence overview',
    '/ai-chat':        'AI-powered emergency guidance assistant',
    '/map':            'Real-time geospatial intelligence & resource tracking',
    '/sos':            'Broadcast immediate distress signal to all nearby responders',
    '/prediction':     'AI-driven disaster risk forecasting & analysis',
    '/volunteers':     'Coordinate and monitor ground units',
    '/timeline':       'Chronological log of all emergency events',
    '/command-center': 'Restricted Access — Live military-grade surveillance mode',
  }
  return map[path] ?? 'ResQNet Emergency Platform'
}
