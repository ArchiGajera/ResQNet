'use client'
import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CommandCenterFeedItem, Emergency } from '@/types'
import { commandCenterFeed, mockEmergencies } from '@/data/mockData'

interface RadarBlip { id: number; angle: number; dist: number; color: string; label: string }

const CHANNELS = [
  { id: 'CMD_ALPHA', status: 'ENCRYPTED', color: '#00FF88', fill: 85 },
  { id: 'MED_EVAC_1', status: 'ENCRYPTED', color: '#00D4FF', fill: 70 },
  { id: 'CIVIL_FREQ_9', status: 'OPEN', color: '#f59e0b', fill: 40 },
]

const FEED_TYPE_COLORS: Record<string, string> = {
  CRITICAL: '#DC2626',
  DISPATCH: '#00D4FF',
  UPDATE: '#00FF88',
  RESOLVED: '#8B5CF6',
  INCOMING: '#f59e0b',
}

const CLASS_MAPS = {
  bg: {
    '#DC2626': 'bg-red-600',
    '#f59e0b': 'bg-amber-500',
    '#00D4FF': 'bg-cyan-400',
    '#00FF88': 'bg-emerald-400',
    '#8B5CF6': 'bg-violet-500',
  },
  text: {
    '#DC2626': 'text-red-600',
    '#f59e0b': 'text-amber-500',
    '#00D4FF': 'text-cyan-400',
    '#00FF88': 'text-emerald-400',
    '#8B5CF6': 'text-violet-500',
  },
  border: {
    '#DC2626': 'border-red-600/30',
    '#f59e0b': 'border-amber-500/30',
    '#00D4FF': 'border-cyan-400/30',
    '#00FF88': 'border-emerald-400/30',
    '#8B5CF6': 'border-violet-500/30',
  }
}

export default function CommandCenterClient() {
  const [time, setTime] = useState(new Date())
  const [scanAngle, setScanAngle] = useState(0)
  const [feedItems, setFeedItems] = useState<CommandCenterFeedItem[]>(commandCenterFeed)
  const [signaturesCount] = useState(14)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const droneCanvasRef = useRef<HTMLCanvasElement>(null)

  const blips: RadarBlip[] = useMemo(() => [
    { id: 1, angle: 45, dist: 0.55, color: '#DC2626', label: 'INC-01' },
    { id: 2, angle: 160, dist: 0.72, color: '#f59e0b', label: 'INC-02' },
    { id: 3, angle: 280, dist: 0.38, color: '#00D4FF', label: 'UNIT-A' },
  ], [])

  // Clock
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  // Live feed ticker
  useEffect(() => {
    const t = setInterval(() => {
      const newEntry = {
        id: Date.now(),
        time: new Date().toLocaleTimeString('en-GB'),
        type: ['CRITICAL', 'DISPATCH', 'UPDATE', 'INCOMING'][Math.floor(Math.random() * 4)],
        unit: ['ALPHA-1', 'BRAVO-2', 'AI-SYS', 'DELTA-4', 'ECHO-5'][Math.floor(Math.random() * 5)],
        msg: [
          'Perimeter scan complete — sector clear',
          'New SOS received — coordinates logged',
          'Unit requested backup — sector 7',
          'Medical convoy ETA 3 minutes',
          'Flood waters receding — safe passage restored',
        ][Math.floor(Math.random() * 5)],
      }
      setFeedItems(prev => [newEntry, ...prev].slice(0, 14))
    }, 4000)
    return () => clearInterval(t)
  }, [])

  // Radar rotation & drawing using requestAnimationFrame
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const size = canvas.width
    const cx = size / 2, cy = size / 2, r = size / 2 - 8
    
    let angle = 0
    let animationFrameId: number

    const draw = () => {
      angle = (angle + 1.2) % 360
      setScanAngle(angle)

      ctx.clearRect(0, 0, size, size)
      // BG
      ctx.fillStyle = '#040c18'
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill()

      // Rings
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath()
        ctx.arc(cx, cy, r * (i / 4), 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(0,212,255,${i === 4 ? 0.25 : 0.12})`
        ctx.lineWidth = i === 4 ? 1.5 : 0.8
        ctx.stroke()
      }

      // Cross hairs
      ctx.strokeStyle = 'rgba(0,212,255,0.15)'
      ctx.lineWidth = 0.8
      ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke()

      // Sweep gradient
      const sweepRad = (angle * Math.PI) / 180
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(sweepRad)
      const g = ctx.createLinearGradient(0, 0, r, 0)
      g.addColorStop(0, 'rgba(0,212,255,0.0)')
      g.addColorStop(0.6, 'rgba(0,212,255,0.15)')
      g.addColorStop(1, 'rgba(0,212,255,0.35)')
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, r, -Math.PI / 6, 0)
      ctx.closePath()
      ctx.fillStyle = g
      ctx.fill()
      ctx.restore()

      // Sweep line
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(sweepRad)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(r, 0)
      ctx.strokeStyle = 'rgba(0,212,255,0.9)'
      ctx.lineWidth = 1.5
      ctx.shadowColor = '#00D4FF'
      ctx.shadowBlur = 8
      ctx.stroke()
      ctx.restore()

      // Blips
      blips.forEach(blip => {
        const bAngle = (blip.angle * Math.PI) / 180
        const bx = cx + Math.cos(bAngle) * r * blip.dist
        const by = cy + Math.sin(bAngle) * r * blip.dist

        ctx.beginPath()
        ctx.arc(bx, by, 4, 0, Math.PI * 2)
        ctx.fillStyle = blip.color
        ctx.shadowColor = blip.color
        ctx.shadowBlur = 12
        ctx.fill()
        ctx.shadowBlur = 0
      })

      // Center dot
      ctx.beginPath()
      ctx.arc(cx, cy, 4, 0, Math.PI * 2)
      ctx.fillStyle = '#00D4FF'
      ctx.shadowColor = '#00D4FF'
      ctx.shadowBlur = 15
      ctx.fill()

      animationFrameId = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(animationFrameId)
  }, [blips])

  // Draw drone feed simulation overlay
  useEffect(() => {
    const canvas = droneCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const w = canvas.width, h = canvas.height
    let frame = 0

    const draw = () => {
      ctx.clearRect(0,0,w,h)

      // Tactical Crosshair Overlay
      ctx.strokeStyle = 'rgba(0,212,255,0.6)'
      ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(w / 2 - 60, h / 2); ctx.lineTo(w / 2 - 10, h / 2); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(w / 2 + 60, h / 2); ctx.lineTo(w / 2 + 10, h / 2); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(w / 2, h / 2 - 60); ctx.lineTo(w / 2, h / 2 - 10); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(w / 2, h / 2 + 60); ctx.lineTo(w / 2, h / 2 + 10); ctx.stroke()
      
      // Target Brackets
      const tSize = 15
      ctx.beginPath(); ctx.moveTo(w/2 - tSize, h/2 - tSize + 5); ctx.lineTo(w/2 - tSize, h/2 - tSize); ctx.lineTo(w/2 - tSize + 5, h/2 - tSize); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(w/2 + tSize, h/2 - tSize + 5); ctx.lineTo(w/2 + tSize, h/2 - tSize); ctx.lineTo(w/2 + tSize - 5, h/2 - tSize); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(w/2 - tSize, h/2 + tSize - 5); ctx.lineTo(w/2 - tSize, h/2 + tSize); ctx.lineTo(w/2 - tSize + 5, h/2 + tSize); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(w/2 + tSize, h/2 + tSize - 5); ctx.lineTo(w/2 + tSize, h/2 + tSize); ctx.lineTo(w/2 + tSize - 5, h/2 + tSize); ctx.stroke()

      // Central indicator
      ctx.beginPath(); ctx.arc(w / 2, h / 2, 3, 0, Math.PI * 2); ctx.fillStyle = '#00D4FF'; ctx.fill()

      // Scan lines & Noise
      const scanY = ((frame * 2) % h)
      ctx.fillStyle = `rgba(0,212,255,${0.03 + Math.random() * 0.02})`
      ctx.fillRect(0, scanY, w, 1)

      // Corner data brackets
      const bSize = 30
      ctx.strokeStyle = 'rgba(0, 255, 136, 0.4)'
      ctx.lineWidth = 1.5
        ;[[30, 30], [w - 30 - bSize, 30], [30, h - 30 - bSize], [w - 30 - bSize, h - 30 - bSize]].forEach(([x, y]) => {
          ctx.beginPath()
          ctx.moveTo(x, y + bSize); ctx.lineTo(x, y); ctx.lineTo(x + bSize, y)
          ctx.stroke()
        })

      // Randomized telemetry data
      ctx.font = 'bold 9px Orbitron, monospace'
      ctx.fillStyle = '#00D4FF'
      ctx.fillText(`ALT: ${(1200 + Math.sin(frame * 0.1) * 2).toFixed(1)}m`, 40, 50)
      ctx.fillText(`GS: ${(42 + Math.cos(frame * 0.05) * 1).toFixed(1)}kts`, 40, 62)
      ctx.fillText(`BAT: ${84 - Math.floor(frame/1000)}%`, 40, 74)
      
      ctx.fillStyle = '#f59e0b'
      ctx.fillText(`TARGET_LOCK: CONFIRMED`, w - 160, 50)
      ctx.fillText(`COORDS: 28°36'N 77°12'E`, w - 160, 62)
      ctx.fillText(`SIGNAL: ${Math.random() > 0.95 ? 'WEAK' : 'STABLE'}`, w - 160, 74)

      frame++
    }

    const animId = setInterval(draw, 40)
    return () => clearInterval(animId)
  }, [])

  const criticalIncidents = mockEmergencies.filter(e => e.status === 'active' && e.severity === 'critical')

  return (
    <div className="h-full flex flex-col overflow-hidden bg-[#020817] CommandCenter_Grid">

      {/* ── Top status bar ─────────────────────────────────────── */}
      <div className="flex items-center justify-between px-6 py-2 border-b border-cyan-500/10 bg-[#020817]/80 backdrop-blur-sm flex-shrink-0">
        <div className="flex items-center gap-6 font-mono text-xs">
          <span className="text-cyan-400 font-bold">SYS_STATUS: <span className="text-green-400">ONLINE</span></span>
          <span className="text-white/30">THREAT_LEVEL: <span className="text-amber-400">MODERATE</span></span>
          <span className="text-white/30">UNITS_ACTIVE: <span className="text-cyan-400">14</span></span>
        </div>
        <div className="font-mono text-cyan-400 text-sm font-bold">
          {time.toLocaleTimeString('en-GB')} UTC+5:30
        </div>
        <div className="flex items-center gap-4 font-mono text-xs text-white/30">
          <span>LAT: 28.6139 N</span>
          <span>LNG: 77.2090 E</span>
          <span className="text-green-400 animate-pulse">● LIVE</span>
        </div>
      </div>

      {/* ── Main Grid ───────────────────────────────────────────── */}
      <div className="flex-1 grid grid-cols-12 grid-rows-2 gap-4 p-4 overflow-hidden min-h-0">

        {/* ── Radar Panel (col 1-4, row 1-2) ─────────────────── */}
        <div className="col-span-4 row-span-2 glass rounded-2xl border border-cyan-500/15 p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3 flex-shrink-0">
            <span className="font-mono text-xs text-cyan-400 font-bold tracking-widest">RADAR_SCAN</span>
            <span className="font-mono text-[10px] text-white/30">ACTIVE</span>
          </div>

          {/* Radar canvas */}
          <div className="flex-1 flex items-center justify-center">
            <canvas ref={canvasRef} width={260} height={260} className="rounded-full" />
          </div>

          {/* Radar stats */}
          <div className="mt-4 space-y-2 flex-shrink-0">
            <div className="flex justify-between font-mono text-xs border-t border-cyan-500/10 pt-3">
              <span className="text-cyan-400/70">SCAN RADIUS</span>
              <span className="text-cyan-400 font-bold">50.0 KM</span>
            </div>
            <div className="flex justify-between font-mono text-xs">
              <span className="text-cyan-400/70">SIGNATURES</span>
              <span className="text-red-400 font-bold">{signaturesCount} DETECTED</span>
            </div>
            <div className="flex justify-between font-mono text-xs">
              <span className="text-cyan-400/70 italic animate-pulse">SCANNING_ACTIVE...</span>
              <span className="text-green-400 font-bold">3.0 RPM</span>
            </div>
          </div>

          {/* Blip legend */}
          <div className="mt-3 space-y-1 flex-shrink-0">
            {blips.map(b => (
              <div key={b.id} className="flex items-center gap-2 font-mono text-[10px]">
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${(CLASS_MAPS.bg as any)[b.color] || 'bg-white'}`} />
                <span className="text-white/40">{b.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Drone Feed (col 5-9, row 1) ─────────────────────── */}
        <div className="col-span-5 glass rounded-2xl border border-cyan-500/15 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-cyan-500/10 flex-shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="font-mono text-xs text-green-400 font-bold">LIVE_DRONE_01</span>
            </div>
            <span className="font-mono text-[10px] text-white/30">FLR_ON // OPTICS: NOM</span>
          </div>
          <div className="flex-1 relative bg-black">
            <div 
              className="absolute inset-0 opacity-60 bg-cover bg-center mix-blend-screen bg-[url('/tactical_thermal_drone_feed_1776938579607.png')]"
            />
            {/* Dynamic Vignette & Scanlines */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40 pointer-events-none" />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] pointer-events-none opacity-20" />
            
            <canvas ref={droneCanvasRef} width={520} height={240} className="w-full h-full object-cover relative z-10" />
            
            {/* HUD Noise Texture */}
            <div className="absolute inset-0 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] mix-blend-overlay" />
          </div>
        </div>

        {/* ── Critical Incidents (col 10-12, row 1) ──────────── */}
        <div className="col-span-3 glass rounded-2xl border border-red-500/20 bg-red-500/3 flex flex-col p-4 overflow-hidden">
          <div className="flex items-center gap-2 mb-4 flex-shrink-0">
            <span className="text-red-400 font-mono text-xs font-bold">⚡ CRITICAL INCIDENTS</span>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto custom-scrollbar pr-2">
            {mockEmergencies.filter(e => e.status === 'active').map((e, i) => (
              <motion.div key={e.id} 
                initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`border-l-2 pl-3 py-1 ${e.severity === 'critical' ? 'border-red-500/60 bg-red-500/5' : 'border-amber-500/60 bg-amber-500/5'}`}>
                <p className="text-white text-[13px] font-bold leading-tight line-clamp-2 uppercase tracking-tight">{e.title}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className={`${e.severity === 'critical' ? 'text-red-400/60' : 'text-amber-400/60'} text-[9px] font-mono font-black`}>{e.severity.toUpperCase()}</span>
                  <span className="text-white/20 text-[9px]">•</span>
                  <span className="text-white/40 text-[9px] font-mono">{e.respondersAssigned.length * 4} UNITS DEPLOYED</span>
                </div>
                <div className="mt-2 h-1 rounded-full bg-white/5 overflow-hidden">
                  <motion.div className={`h-full rounded-full bg-gradient-to-r ${e.severity === 'critical' ? 'from-red-600 to-red-400' : 'from-amber-600 to-amber-400'}`}
                    initial={{ width: 0 }} animate={{ width: `${e.aiAnalysis?.riskScore ?? 70}%` }}
                    transition={{ duration: 1.5, delay: i * 0.15 }} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── COM LINK Feed (col 5-9, row 2) ──────────────────── */}
        <div className="col-span-5 glass rounded-2xl border border-cyan-500/15 flex flex-col overflow-hidden p-4">
          <div className="flex items-center gap-2 mb-3 flex-shrink-0">
            <span className="text-white/50 font-mono text-xs">&gt;_</span>
            <span className="font-mono text-xs text-cyan-400 font-bold">COM_LINK::FEED</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 font-mono text-xs">
            <AnimatePresence>
              {feedItems.map((item, i) => (
                <motion.div key={item.id}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-3 py-1.5 border-b border-white/3">
                  <span className="text-white/30 flex-shrink-0 text-[10px]">[{item.time}]</span>
                  <span className={`flex-shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded ${(CLASS_MAPS.text as any)[FEED_TYPE_COLORS[item.type]] || 'text-white'} ${(CLASS_MAPS.bg as any)[FEED_TYPE_COLORS[item.type]] || 'bg-white'}/15`}>
                    {item.type}
                  </span>
                  <span className="text-cyan-400/70 flex-shrink-0 text-[10px]">{item.unit}</span>
                  <span className="text-white/60 text-[10px] leading-relaxed">{item.msg}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* ── Channels (col 10-12, row 2) ─────────────────────── */}
        <div className="col-span-3 glass rounded-2xl border border-amber-500/15 bg-amber-500/3 flex flex-col p-4 overflow-hidden">
          <div className="flex items-center gap-2 mb-4 flex-shrink-0">
            <span className="w-2 h-2 rounded-sm bg-amber-400 flex-shrink-0" />
            <span className="text-amber-400 font-mono text-xs font-bold leading-tight">ACTIVE CHANNELS &amp; AI DISPATCH</span>
          </div>
          <div className="space-y-4 flex-1">
            {CHANNELS.map((ch, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-white/70">{ch.id}</span>
                  <span className={`text-[10px] font-bold ${(CLASS_MAPS.text as any)[ch.color] || 'text-white'}`}>{ch.status}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <motion.div className={`h-full rounded-full ${(CLASS_MAPS.bg as any)[ch.color] || 'bg-white'}`}
                    initial={{ width: 0 }} animate={{ width: `${ch.fill}%` }}
                    transition={{ duration: 1.2, delay: i * 0.2 }} />
                </div>
              </div>
            ))}
          </div>

          {/* AI Dispatch Button */}
          <button className="mt-4 w-full py-2.5 rounded-xl font-mono text-xs font-bold text-white transition-all hover:opacity-90 flex-shrink-0 bg-gradient-to-br from-cyan-500/15 to-cyan-500/5 border border-cyan-500/30">
            <span className="animate-pulse">&gt;</span> RUN_AI_DISPATCH_PROTOCOL
          </button>
        </div>
      </div>
    </div>
  )
}
