'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus, RefreshCw, Thermometer, Wind, Eye, Droplets } from 'lucide-react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, LineChart, Line } from 'recharts'
import { mockDisasterRisks, mockWeather, riskTrendData } from '@/data/mockData'
import { getRiskLevel } from '@/lib/utils'

const RISK_ICONS: Record<string, string> = { flood: '🌊', fire: '🔥', earthquake: '🏔️', storm: '🌪️', chemical: '☣️' }
const RISK_COLORS: Record<string, string> = { flood: '#0ea5e9', fire: '#DC2626', earthquake: '#8B5CF6', storm: '#f59e0b', chemical: '#00FF88' }

const radarData = [
  { subject: 'Flood',      A: 72 },
  { subject: 'Fire',       A: 45 },
  { subject: 'Earthquake', A: 18 },
  { subject: 'Storm',      A: 58 },
  { subject: 'Chemical',   A: 31 },
]

export default function PredictionPageClient() {
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = async () => {
    setRefreshing(true)
    await new Promise(r => setTimeout(r, 1200))
    setLastUpdated(new Date())
    setRefreshing(false)
  }

  return (
    <div className="page-scroll">
      <div className="p-4 md:p-6 space-y-6">

      {/* ── Header ────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white font-semibold text-lg">AI Disaster Risk Forecast</h2>
          <p className="text-white/40 text-xs mt-0.5">Updated: {lastUpdated.toLocaleTimeString()}</p>
        </div>
        <button onClick={handleRefresh} disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl glass border border-white/10 text-white/50 hover:text-white transition-all text-sm disabled:opacity-50">
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* ── Risk Cards ────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {mockDisasterRisks.map((risk, i) => {
          const level = getRiskLevel(risk.riskPercent)
          const color = RISK_COLORS[risk.type]
          return (
            <motion.div key={risk.type}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass rounded-2xl p-4 border transition-all duration-300 hover:-translate-y-1"
              style={{ borderColor: `${color}25` }}>
              <div className="flex items-start justify-between mb-3">
                <span className="text-2xl">{RISK_ICONS[risk.type]}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${level.color}`}
                  style={{ background: `${color}15` }}>
                  {level.label}
                </span>
              </div>
              <div className="text-3xl font-bold font-orbitron mb-1" style={{ color }}>
                {risk.riskPercent}%
              </div>
              <p className="text-white/60 text-xs capitalize mb-3">{risk.type} Risk</p>

              {/* Bar */}
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden mb-2">
                <motion.div className="h-full rounded-full"
                  style={{ background: color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${risk.riskPercent}%` }}
                  transition={{ duration: 1, delay: i * 0.1 }} />
              </div>

              {/* Trend */}
              <div className="flex items-center gap-1">
                {risk.trend === 'increasing' ? (
                  <TrendingUp className="w-3 h-3 text-red-400" />
                ) : risk.trend === 'decreasing' ? (
                  <TrendingDown className="w-3 h-3 text-green-400" />
                ) : (
                  <Minus className="w-3 h-3 text-white/30" />
                )}
                <span className={`text-[10px] capitalize ${
                  risk.trend === 'increasing' ? 'text-red-400' :
                  risk.trend === 'decreasing' ? 'text-green-400' : 'text-white/30'
                }`}>{risk.trend}</span>
                {risk.nextPeak && <span className="text-white/20 text-[10px] ml-1 truncate">· {risk.nextPeak}</span>}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* ── Charts Row ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Weekly trend */}
        <div className="lg:col-span-2 glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-white font-semibold mb-4">7-Day Risk Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={riskTrendData}>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8 }} />
              <Line type="monotone" dataKey="flood" stroke="#0ea5e9" strokeWidth={2} dot={false} name="Flood" />
              <Line type="monotone" dataKey="fire"  stroke="#DC2626" strokeWidth={2} dot={false} name="Fire" />
              <Line type="monotone" dataKey="storm" stroke="#f59e0b" strokeWidth={2} dot={false} name="Storm" />
              <Line type="monotone" dataKey="chemical" stroke="#00FF88" strokeWidth={2} dot={false} name="Chemical" />
            </LineChart>
          </ResponsiveContainer>
          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-2">
            {[['flood','#0ea5e9'], ['fire','#DC2626'], ['storm','#f59e0b'], ['chemical','#00FF88']].map(([k, c]) => (
              <div key={k} className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 rounded" style={{ background: c }} />
                <span className="text-white/40 text-xs capitalize">{k}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Radar */}
        <div className="glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-white font-semibold mb-4">Risk Radar</h3>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.05)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
              <Radar name="Risk" dataKey="A" stroke="#00D4FF" fill="#00D4FF" fillOpacity={0.15} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Weather + Forecast ────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Current weather */}
        <div className="glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-white font-semibold mb-4">Current Weather Hazard</h3>
          <div className="flex items-center gap-4 mb-4">
            <div className="text-5xl">⛈️</div>
            <div>
              <p className="text-white text-2xl font-bold">{mockWeather.temperature}°C</p>
              <p className="text-amber-400 font-medium">{mockWeather.condition}</p>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
                {mockWeather.severity.toUpperCase()} RISK
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Droplets,    label: 'Humidity',   value: `${mockWeather.humidity}%` },
              { icon: Wind,        label: 'Wind Speed', value: `${mockWeather.windSpeed} km/h` },
              { icon: Eye,         label: 'Visibility', value: `${mockWeather.visibility} km` },
              { icon: Thermometer, label: 'Feels Like', value: `${mockWeather.temperature + 3}°C` },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 p-2.5 rounded-xl bg-white/3 border border-white/5">
                <item.icon className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                <div>
                  <p className="text-white/40 text-[10px]">{item.label}</p>
                  <p className="text-white text-sm font-medium">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5-day forecast */}
        <div className="glass rounded-2xl p-5 border border-white/5">
          <h3 className="text-white font-semibold mb-4">5-Day Forecast</h3>
          <div className="space-y-3">
            {mockWeather.forecast.map((day, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/3 transition-colors">
                <span className="text-white/50 text-sm w-12 flex-shrink-0">{day.day}</span>
                <span className="text-xl flex-shrink-0">
                  {day.condition.includes('Thunder') ? '⛈️' : day.condition.includes('Rain') ? '🌧️' : day.condition.includes('Cloud') ? '☁️' : '☀️'}
                </span>
                <span className="text-white/60 text-sm flex-1">{day.condition}</span>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-white text-sm font-medium">{day.high}°</span>
                  <span className="text-white/30 text-sm">{day.low}°</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    day.riskLevel === 'high' ? 'text-red-400 bg-red-500/10' :
                    day.riskLevel === 'medium' ? 'text-amber-400 bg-amber-500/10' : 'text-green-400 bg-green-500/10'
                  }`}>{day.riskLevel.toUpperCase()}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Affected Zones ────────────────────────────────────── */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <h3 className="text-white font-semibold mb-4">At-Risk Zones</h3>
        <div className="flex flex-wrap gap-3">
          {mockDisasterRisks.flatMap(r => r.affectedZones.map(zone => ({
            zone, type: r.type, risk: r.riskPercent, color: RISK_COLORS[r.type]
          }))).map((item, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border text-sm"
              style={{ borderColor: `${item.color}30`, background: `${item.color}08` }}>
              <span>{RISK_ICONS[item.type]}</span>
              <span className="text-white/70">{item.zone}</span>
              <span className="font-bold text-xs" style={{ color: item.color }}>{item.risk}%</span>
            </motion.div>
          ))}
        </div>
      </div>
      </div>
    </div>
  )
}
