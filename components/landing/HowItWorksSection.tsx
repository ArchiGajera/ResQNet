'use client'
import { motion } from 'framer-motion'

const steps = [
  { num: '01', title: 'Detect & Report', desc: 'AI sensors and citizen reports detect emergencies in real-time. Automatic severity classification begins instantly.', icon: '📡', color: '#DC2626' },
  { num: '02', title: 'AI Analysis',     desc: 'Gemini AI analyzes the situation, predicts escalation risk, and generates recommended response actions.', icon: '🧠', color: '#00D4FF' },
  { num: '03', title: 'Smart Dispatch',  desc: 'Nearest available responders are automatically identified and dispatched with turn-by-turn routing.', icon: '🚑', color: '#00FF88' },
  { num: '04', title: 'Coordinate',      desc: 'Command Center coordinates all units on a live tactical map with real-time status updates.', icon: '🗺️', color: '#f59e0b' },
]

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 px-4 relative overflow-hidden">
      <div className="absolute inset-0 tactical-grid opacity-20" />
      <div className="max-w-6xl mx-auto relative">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} className="text-center mb-16">
          <span className="text-cyan-400 text-sm font-semibold tracking-widest uppercase">Process</span>
          <h2 className="text-4xl md:text-5xl font-bold text-white mt-3">
            How <span className="gradient-text-cyber">ResQNet</span> Works
          </h2>
        </motion.div>

        <div className="relative">
          {/* Line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-cyan-500/30 to-transparent hidden md:block" />

          <div className="space-y-12">
            {steps.map((s, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                className={`flex flex-col md:flex-row items-center gap-8 ${i % 2 === 1 ? 'md:flex-row-reverse' : ''}`}>

                <div className={`flex-1 ${i % 2 === 1 ? 'md:text-right' : ''}`}>
                  <div className="glass rounded-2xl p-6 border border-white/5 hover:border-cyan-500/20 transition-all duration-300">
                    <div className="text-3xl mb-3">{s.icon}</div>
                    <div className="font-orbitron text-xs tracking-widest mb-2" style={{ color: s.color }}>{s.num}</div>
                    <h3 className="text-white font-semibold text-xl mb-2">{s.title}</h3>
                    <p className="text-white/50 leading-relaxed">{s.desc}</p>
                  </div>
                </div>

                {/* Center dot */}
                <div className="hidden md:flex w-12 h-12 rounded-full border-2 items-center justify-center flex-shrink-0 z-10"
                  style={{ borderColor: s.color, background: `${s.color}15`, boxShadow: `0 0 20px ${s.color}40` }}>
                  <div className="w-3 h-3 rounded-full" style={{ background: s.color }} />
                </div>

                <div className="flex-1 hidden md:block" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
