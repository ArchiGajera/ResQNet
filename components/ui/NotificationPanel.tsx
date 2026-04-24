'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, X, Check, AlertTriangle, Info, CheckCircle, Zap } from 'lucide-react'
import { mockAlerts } from '@/data/mockData'
import { timeAgo } from '@/lib/utils'

interface Notification {
  id: string
  type: 'critical' | 'warning' | 'info' | 'success'
  title: string
  message: string
  time: Date
  read: boolean
}

const ICONS = {
  critical: AlertTriangle,
  warning:  Zap,
  info:     Info,
  success:  CheckCircle,
}

const COLORS = {
  critical: 'text-red-400 bg-red-500/10',
  warning:  'text-amber-400 bg-amber-500/10',
  info:     'text-cyan-400 bg-cyan-500/10',
  success:  'text-green-400 bg-green-500/10',
}

export default function NotificationPanel() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>(
    mockAlerts.slice(0, 5).map(a => ({
      id: a.id,
      type: a.level === 'critical' ? 'critical' : a.level === 'warning' ? 'warning' : 'info',
      title: a.title,
      message: a.message,
      time: a.createdAt,
      read: false,
    }))
  )

  const unread = notifications.filter(n => !n.read).length

  const markAllRead = () =>
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))

  const dismiss = (id: string) =>
    setNotifications(prev => prev.filter(n => n.id !== id))

  // Auto-add new notifications
  useEffect(() => {
    const t = setInterval(() => {
      const messages = [
        { type: 'warning' as const,  title: 'Weather Update',    message: 'Wind speeds increasing — 65 km/h gusts expected' },
        { type: 'critical' as const, title: 'New SOS Received',  message: 'Distress signal from Sector 9 coordinates' },
        { type: 'info' as const,     title: 'Unit Status Update',message: 'Alpha-3 has arrived on scene' },
        { type: 'success' as const,  title: 'Incident Resolved', message: 'Building fire at CP contained successfully' },
      ]
      const msg = messages[Math.floor(Math.random() * messages.length)]
      setNotifications(prev => [
        { id: Date.now().toString(), ...msg, time: new Date(), read: false },
        ...prev,
      ].slice(0, 12))
    }, 25000)
    return () => clearInterval(t)
  }, [])

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="relative w-9 h-9 flex items-center justify-center rounded-xl hover:bg-white/5 transition-colors"
      >
        <Bell className="w-5 h-5 text-white/60" />
        {unread > 0 && (
          <motion.span
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-[9px] text-white font-bold flex items-center justify-center"
          >
            {unread > 9 ? '9+' : unread}
          </motion.span>
        )}
      </button>

      {/* Backdrop */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-12 w-80 z-50 glass-navy rounded-2xl border border-white/8 shadow-panel overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-cyan-400" />
                <span className="text-white font-semibold text-sm">Notifications</span>
                {unread > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                    {unread} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unread > 0 && (
                  <button onClick={markAllRead}
                    className="text-cyan-400 text-xs hover:text-cyan-300 transition-colors flex items-center gap-1">
                    <Check className="w-3 h-3" /> All read
                  </button>
                )}
                <button onClick={() => setOpen(false)} className="text-white/30 hover:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-12 text-center">
                  <CheckCircle className="w-8 h-8 text-white/10 mx-auto mb-2" />
                  <p className="text-white/30 text-sm">All clear</p>
                </div>
              ) : (
                notifications.map((n, i) => {
                  const Icon = ICONS[n.type]
                  return (
                    <motion.div
                      key={n.id}
                      initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className={`flex items-start gap-3 px-4 py-3 border-b border-white/3 hover:bg-white/3 transition-colors group relative ${
                        !n.read ? 'bg-white/2' : ''
                      }`}
                    >
                      {!n.read && (
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-cyan-400" />
                      )}
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${COLORS[n.type]}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium leading-tight ${n.read ? 'text-white/60' : 'text-white'}`}>
                          {n.title}
                        </p>
                        <p className="text-white/40 text-xs mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-white/20 text-[10px] mt-1">{timeAgo(n.time)}</p>
                      </div>
                      <button
                        onClick={() => dismiss(n.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-white/25 hover:text-white/60 flex-shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  )
                })
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 border-t border-white/5 text-center">
              <button className="text-cyan-400 text-xs hover:text-cyan-300 transition-colors">
                View all alerts →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
