'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Clock, Download } from 'lucide-react'
import { mockTimelineEvents } from '@/data/mockData'
import { timeAgo } from '@/lib/utils'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import type { TimelineEvent } from '@/types'

export default function TimelinePageClient() {
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>(mockTimelineEvents)

  useEffect(() => {
    const refreshTimeline = () => {
      const storedEmergencies = localStorage.getItem('resqnet_emergencies')
      if (storedEmergencies) {
        try {
          const emergencies = JSON.parse(storedEmergencies)
          const sosEvents: TimelineEvent[] = emergencies.map((e: any) => ({
            id: e.id || `sos-${Math.random()}`,
            timestamp: new Date(e.createdAt || Date.now()),
            title: e.title || 'SOS Alert',
            description: e.description || 'Emergency SOS signal received.',
            type: 'incident',
            level: e.severity === 'critical' ? 'critical' :
              e.severity === 'high' ? 'high' :
                e.severity === 'medium' ? 'medium' : 'low',
            badges: [
              { label: 'SOS ALERT', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
              { label: 'LIVE SIGNAL', color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
            ]
          }))

          // Merge and sort by timestamp desc
          const merged = [...sosEvents, ...mockTimelineEvents].sort(
            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          )
          setTimelineEvents(merged)
        } catch (err) {
          console.error('Error parsing stored emergencies:', err)
        }
      }
    }

    refreshTimeline()
    
    // Listen for updates from other tabs
    window.addEventListener('storage', refreshTimeline)
    
    // Poll for changes from the same tab (SOS reporting happens on the same tab in some flows)
    const interval = setInterval(() => {
      const update = localStorage.getItem('resqnet_alert_update')
      if (update) refreshTimeline()
    }, 2000)

    return () => {
      window.removeEventListener('storage', refreshTimeline)
      clearInterval(interval)
    }
  }, [])

  const handleDownloadPDF = async () => {
    const element = document.getElementById('timeline-content')
    if (!element) return

    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#020817',
        scale: 2,
        useCORS: true,
        logging: false
      })

      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
      pdf.save(`ResQNet-Timeline-${new Date().getTime()}.pdf`)
    } catch (error) {
      console.error('PDF Generation Error:', error)
    }
  }

  return (
    <div className="page-scroll">
      <div className="p-4 md:p-6 space-y-6 pb-20">

        {/* ── Header Actions ─────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <Clock className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-white font-bold font-orbitron text-lg tracking-tight">Incident Timeline</h2>
              <p className="text-white/40 text-[10px] uppercase font-bold tracking-widest mt-1 italic">Chronological log of all emergency events</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPDF}
              className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/50 text-[10px] font-black tracking-widest hover:bg-white/10 hover:text-white transition-all flex items-center gap-2 uppercase">
              <Download className="w-3.5 h-3.5" /> Export PDF
            </button>
          </div>
        </div>

        {/* ── Timeline Container ────────────────────────────────────────── */}
        <div id="timeline-content" className="relative pl-8 md:pl-12 space-y-10 mt-8 p-4 bg-[#020817]">

          {/* Vertical Line */}
          <div className="absolute left-[15px] md:left-[23px] top-4 bottom-4 w-px bg-gradient-to-b from-cyan-500/50 via-purple-500/50 to-emerald-500/50 rounded-full opacity-30" />

          {/* Timeline Items */}
          <div className="space-y-12">
            {timelineEvents.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="relative group"
              >
                {/* Timeline Dot */}
                <div className={`absolute -left-[25px] md:-left-[33px] top-7 w-4 h-4 rounded-full border-4 border-[#020817] z-10 shadow-[0_0_15px_rgba(0,0,0,0.5)] ${event.level === 'critical' ? 'bg-red-500' :
                  event.level === 'high' ? 'bg-amber-500' :
                    event.level === 'medium' ? 'bg-cyan-500' : 'bg-emerald-500'
                  }`} />

                {/* Pulsing Aura for Critical/High */}
                {(event.level === 'critical' || event.level === 'high') && (
                  <div className={`absolute -left-[25px] md:-left-[33px] top-7 w-4 h-4 rounded-full animate-ping opacity-20 ${event.level === 'critical' ? 'bg-red-500' : 'bg-amber-500'
                    }`} />
                )}

                {/* Event Card */}
                <div className="glass rounded-[2rem] p-6 md:p-8 border border-white/5 hover:border-cyan-500/20 transition-all duration-300 group relative overflow-hidden shadow-2xl">

                  {/* Subtle Background Glow */}
                  <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl -mr-16 -mt-16 opacity-[0.03] transition-opacity group-hover:opacity-[0.08] ${event.level === 'critical' ? 'bg-red-500' :
                    event.level === 'high' ? 'bg-amber-500' :
                      event.level === 'medium' ? 'bg-cyan-500' : 'bg-emerald-500'
                    }`} />

                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <h3 className="text-white font-bold text-lg md:text-xl tracking-tight transition-colors group-hover:text-cyan-400">
                          {event.title}
                        </h3>
                      </div>
                      <p className="text-white/50 text-sm md:text-base leading-relaxed max-w-3xl">
                        {event.description}
                      </p>
                    </div>

                    <div className="flex flex-col items-start lg:items-end gap-4 flex-shrink-0">
                      <div className="flex items-center gap-2 text-white/30 text-[11px] font-black uppercase tracking-[0.2em] bg-white/3 px-3 py-1.5 rounded-lg border border-white/5">
                        <Clock className="w-3.5 h-3.5" />
                        {timeAgo(event.timestamp)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 mt-6 relative z-10">
                    {event.badges && event.badges.map((badge: any, j: number) => (
                      <span key={j} className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border transition-all hover:bg-opacity-30 ${badge.color}`}>
                        {badge.label}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
