'use client'
import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, MapPin, TrendingUp, Users, Shield, Activity, Clock, ChevronRight, Zap } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import Link from 'next/link'
import { mockStats, mockEmergencies, mockAlerts, emergencyTrendData, riskTrendData, tickerMessages } from '@/data/mockData'
import { getSeverityColor, getEmergencyIcon, timeAgo } from '@/lib/utils'
import { Emergency } from '@/types'

const STAT_CARDS = [
  { label: 'Active Alerts', key: 'activeAlerts', icon: AlertTriangle, color: 'text-red-500', iconBg: 'bg-red-500/20', bg: 'bg-red-500/10', border: 'border-red-500/20', href: '/map' },
  { label: 'Nearby Emergencies', key: 'nearbyEmergencies', icon: MapPin, color: 'text-amber-500', iconBg: 'bg-amber-500/20', bg: 'bg-amber-500/10', border: 'border-amber-500/20', href: '/map' },
  { label: 'Disaster Risk', key: 'disasterRiskPercent', icon: TrendingUp, color: 'text-purple-500', iconBg: 'bg-purple-500/20', bg: 'bg-purple-500/10', border: 'border-purple-500/20', href: '/prediction', suffix: '%' },
  { label: 'Volunteers Active', key: 'volunteersActive', icon: Users, color: 'text-cyan-500', iconBg: 'bg-cyan-500/20', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', href: '/volunteers' },
  { label: 'Safe Zones', key: 'safeZones', icon: Shield, color: 'text-green-500', iconBg: 'bg-green-500/20', bg: 'bg-green-500/10', border: 'border-green-500/20', href: '/map' },
  { label: 'Response Accuracy', key: 'responseAccuracy', icon: Activity, color: 'text-teal-400', iconBg: 'bg-teal-400/20', bg: 'bg-teal-500/10', border: 'border-teal-500/20', suffix: '%' },
]

import { useAuth } from '@/components/providers/AuthProvider'

export default function DashboardPageClient() {
  const { user } = useAuth()
  const [tickerIndex, setTickerIndex] = useState(0)
  const [time, setTime] = useState(new Date())
  const [chartData, setChartData] = useState<any[]>(emergencyTrendData)
  const [riskData, setRiskData] = useState<any[]>(riskTrendData)
  const lastProcessedSOS = useRef<number>(0)

  const [emergencies, setEmergencies] = useState<Emergency[]>(mockEmergencies)

  useEffect(() => {
    // Initial load from localStorage
    const storedEmergencies = localStorage.getItem('resqnet_emergencies')
    if (storedEmergencies) {
      try {
        setEmergencies(JSON.parse(storedEmergencies))
      } catch (e) {
        console.error('Error parsing emergencies from local storage', e)
      }
    }

    const t = setInterval(() => setTickerIndex(i => (i + 1) % tickerMessages.length), 4000)
    const c = setInterval(() => setTime(new Date()), 1000)

    const syncUpdates = () => {
      const storedEmergencies = localStorage.getItem('resqnet_emergencies')
      const lastUpdate = localStorage.getItem('resqnet_alert_update')

      if (lastUpdate && lastUpdate !== lastProcessedSOS.current.toString()) {
        lastProcessedSOS.current = parseInt(lastUpdate)
        const emergenciesList = storedEmergencies ? JSON.parse(storedEmergencies) : mockEmergencies
        const currentHour = new Date().getHours()
        const hourStr = `${currentHour.toString().padStart(2, '0')}:00`
        const activeCount = emergenciesList.filter((e: any) => e.status === 'active').length

        setChartData(prev => prev.map(d =>
          d.hour === hourStr ? { ...d, incidents: Math.max(5, activeCount + Math.floor(Math.random() * 3)) } : d
        ))

        const dayStr = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()]
        setRiskData(prev => prev.map(d => {
          if (d.day === dayStr) {
            return { ...d, fire: Math.min(90, d.fire + (Math.random() > 0.5 ? 5 : -5)) }
          }
          return d
        }))
        setEmergencies(emergenciesList)
      }
    }

    const interval = setInterval(syncUpdates, 1000)
    return () => { clearInterval(t); clearInterval(c); clearInterval(interval) }
  }, [])


  return (
    <div className="page-scroll">
      <div className="p-4 md:p-6 space-y-6 pb-20">

        {/* ── Welcome Header ────────────────────────────────────────── */}
        <div className="mb-2">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="text-2xl md:text-3xl font-black text-white font-orbitron tracking-tight">
              Welcome back, <span className="gradient-text-cyber uppercase">{user?.displayName || user?.email?.split('@')[0] || 'Commander'}</span>
            </h2>
            <p className="text-white/40 text-[10px] uppercase font-bold tracking-[0.3em] mt-1">Operational Status: Clear — Intelligence Link Active</p>
          </motion.div>
        </div>

        {/* ── Live Ticker ───────────────────────────────────────── */}
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20">
          <span className="text-red-400 text-xs font-bold font-mono flex-shrink-0 animate-pulse">● LIVE</span>
          <div className="overflow-hidden flex-1">
            <motion.p key={tickerIndex}
              initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }}
              className="text-white/70 text-sm truncate">
              {tickerMessages[tickerIndex]}
            </motion.p>
          </div>
          <span className="text-white/30 text-xs font-mono flex-shrink-0">
            {time.toLocaleTimeString()}
          </span>
        </div>

        {/* ── Stat Cards ────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {STAT_CARDS.map((card, i) => {
            let value = (mockStats as any)[card.key]
            if (card.key === 'activeAlerts') value = emergencies.filter(e => e.status === 'active').length
            if (card.key === 'nearbyEmergencies') value = emergencies.length

            return (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`glass rounded-2xl p-4 border ${card.border} ${card.bg} hover:scale-[1.02] transition-transform cursor-pointer group`}>
                <Link href={card.href ?? '#'}>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.iconBg}`}>
                      <card.icon className={`w-4 h-4 ${card.color}`} />
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/60 transition-colors" />
                  </div>
                  <div className="text-2xl font-bold font-orbitron text-white">
                    {value}{card.suffix ?? ''}
                  </div>
                  <p className="text-white/50 text-xs mt-1 leading-tight">{card.label}</p>
                </Link>
              </motion.div>
            )
          })}
        </div>

        {/* ── Charts Row ────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass rounded-[2.5rem] p-6 md:p-8 border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 blur-[100px] -mr-32 -mt-32" />
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div>
                <h3 className="text-white font-bold font-orbitron tracking-tight">Emergency Activity</h3>
                <p className="text-white/40 text-[10px] uppercase font-bold tracking-widest mt-1">Today's incident trend</p>
              </div>
              <span className="text-[10px] font-black text-green-400 bg-green-500/10 border border-green-500/20 px-3 py-1 rounded-full uppercase tracking-tighter">Live Monitor</span>
            </div>
            <div className="h-[200px] w-full relative z-10">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="incidentGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#DC2626" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="resolvedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00FF88" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00FF88" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="hour" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: '#0a0f1c', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                    itemStyle={{ fontSize: 12, fontWeight: 700 }}
                  />
                  <Area type="monotone" dataKey="incidents" stroke="#DC2626" fill="url(#incidentGrad)" strokeWidth={3} name="Incidents" />
                  <Area type="monotone" dataKey="resolved" stroke="#00FF88" fill="url(#resolvedGrad)" strokeWidth={3} name="Resolved" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass rounded-[2.5rem] p-6 md:p-8 border border-white/5 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-[100px] -mr-32 -mt-32" />
             <div className="mb-6 relative z-10">
                <h3 className="text-white font-bold font-orbitron tracking-tight">Risk Index</h3>
                <p className="text-white/40 text-[10px] uppercase font-bold tracking-widest mt-1">Regional Threat Analysis</p>
             </div>
             <div className="h-[200px] w-full relative z-10">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={riskData}>
                    <XAxis dataKey="day" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: '#0a0f1c', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16 }} />
                    <Bar dataKey="flood" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Flood" />
                    <Bar dataKey="fire" fill="#DC2626" radius={[4, 4, 0, 0]} name="Fire" />
                    <Bar dataKey="chemical" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Chemical" />
                  </BarChart>
                </ResponsiveContainer>
             </div>
          </div>
        </div>

        {/* ── Bottom Row: Unified Cards ────────────────────────── */}
        <div className="grid grid-cols-1 gap-8">
          
          {/* Active Emergencies */}
          <div className="glass rounded-[2.5rem] p-8 border border-white/5 shadow-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 blur-3xl -mr-16 -mt-16" />
            <div className="flex items-center justify-between mb-8 relative z-10">
              <div>
                <h3 className="text-white font-bold font-orbitron text-lg tracking-tight">Field Incidents</h3>
                <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest mt-1 italic">Active Responder Data</p>
              </div>
              <Link href="/map" className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-cyan-400 text-[10px] font-black tracking-widest hover:bg-white/10 transition-all uppercase">
                Vector Map →
              </Link>
            </div>
            <div className="space-y-4 relative z-10 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {emergencies.map((e, i) => (
                <motion.div key={e.id}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-5 p-5 rounded-[1.5rem] bg-white/3 border border-white/5 hover:border-white/20 transition-all group cursor-pointer">
                  <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-3xl flex-shrink-0 group-hover:scale-110 transition-transform shadow-inner">
                    {getEmergencyIcon(e.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-base font-bold truncate tracking-tight group-hover:text-red-400 transition-colors uppercase">{e.title}</p>
                    <p className="text-white/40 text-xs truncate mt-1 flex items-center gap-1.5"><MapPin className="w-3 h-3"/> {e.address}</p>
                  </div>
                  <div className="flex flex-col items-end gap-3 flex-shrink-0">
                    <span className={`text-[10px] font-black px-3 py-1 rounded-full border tracking-tighter ${getSeverityColor(e.severity)}`}>
                      {e.severity.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-1 text-white/20 text-[10px] font-bold">
                      <Clock className="w-3.5 h-3.5" />
                      {timeAgo(e.createdAt)}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

        </div>

        {/* ── Quick Actions ─────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6">
          {[
            { href: '/sos', label: 'Send SOS', icon: '🆘', color: '#DC2626', bg: 'from-red-600/20 to-red-900/20' },
            { href: '/ai-chat', label: 'AI Guidance', icon: '🤖', color: '#00D4FF', bg: 'from-cyan-600/20 to-blue-900/20' },
            { href: '/map', label: 'View Map', icon: '🗺️', color: '#00FF88', bg: 'from-green-600/20 to-teal-900/20' },
            { href: '/command-center', label: 'Command Center', icon: '🛡️', color: '#8B5CF6', bg: 'from-purple-600/20 to-indigo-900/20' },
          ].map((action, i) => (
            <Link key={i} href={action.href}>
              <motion.div whileHover={{ scale: 1.05, y: -5 }} whileTap={{ scale: 0.95 }}
                className={`glass p-6 rounded-[2rem] border border-white/5 bg-gradient-to-br ${action.bg} hover:border-white/20 transition-all duration-300 text-center cursor-pointer shadow-xl`}
                style={{ borderColor: `${action.color}30` }}>
                <div className="text-4xl mb-3 drop-shadow-lg">{action.icon}</div>
                <p className="text-white text-xs font-black uppercase tracking-widest">{action.label}</p>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
