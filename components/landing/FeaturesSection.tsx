'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, Bell, TrendingUp, Users, MapPin, Shield, X, Zap, Info, Sparkles } from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'AI Guidance',
    desc: 'Real-time AI-powered emergency guidance and triage analysis using advanced language models.',
    color: '#00D4FF',
    details: {
      howItWorks: 'Uses Gemini Pro to analyze incident descriptions and provide immediate first-aid instructions while responders are en route.',
      innovation: 'Proprietary triage algorithms developed specifically for high-stress emergency communication contexts.',
      extra: 'Available offline via compressed model deployment for dead-zone operations.'
    }
  },
  {
    icon: Bell,
    title: 'SOS Alerts',
    desc: 'One-tap emergency broadcast with GPS location sharing to all nearby responders instantly.',
    color: '#DC2626',
    details: {
      howItWorks: 'Leverages ultra-low latency mesh networking to broadcast distress signals even when cellular networks are congested.',
      innovation: 'Multi-path signal propagation ensuring delivery through secondary radio frequencies if primary data fails.',
      extra: 'Automatic activation via wearable biometric sensors detecting sudden trauma.'
    }
  },
  {
    icon: TrendingUp,
    title: 'Smart Predictions',
    desc: 'AI-driven disaster risk prediction using environmental data, weather, and historical patterns.',
    color: '#f59e0b',
    details: {
      howItWorks: 'Aggregates global weather feeds and local geological sensors to run real-time Monte Carlo simulations of disaster scenarios.',
      innovation: 'Predictive risk layering that identifies secondary cascading failures (e.g., floods leading to dam breaches).',
      extra: 'Early warning windows increased by 40% compared to traditional meteorological models.'
    }
  },
  {
    icon: Users,
    title: 'Rescue Coordination',
    desc: 'Real-time volunteer tracking, deployment management, and mission assignment dashboard.',
    color: '#00FF88',
    details: {
      howItWorks: 'Dynamic resource allocation engine that matches volunteer skillsets with incident requirements in real-time.',
      innovation: 'Game-theory based incentive structures to maximize responder distribution across high-need areas.',
      extra: 'Biometric health monitoring of rescuers to prevent exhaustion and fatigue-related errors.'
    }
  },
  {
    icon: MapPin,
    title: 'Live Tracking',
    desc: 'Interactive tactical map with hospitals, shelters, fire stations, and active emergency zones.',
    color: '#8B5CF6',
    details: {
      howItWorks: 'Real-time GIS data integration combined with IoT telemetry from emergency vehicles and infrastructure sensors.',
      innovation: '3D AR-ready mapping layers for interior search and rescue in dense urban environments.',
      extra: 'Dynamic routing that bypasses blocked roads or high-risk zones automatically.'
    }
  },
  {
    icon: Shield,
    title: 'Command Center',
    desc: 'Military-grade tactical dashboard with radar, live drone feeds, and incident command systems.',
    color: '#06FFF5',
    details: {
      howItWorks: 'Unified operational picture aggregating drone optics, social media sentiment, and agency reports into one UI.',
      innovation: 'AI-assisted decision support that flags critical bottlenecks in complex multi-agency operations.',
      extra: 'Zero-trust architecture ensures secure communication across municipal boundary lines.'
    }
  },
]

export default function FeaturesSection() {
  const [selectedFeature, setSelectedFeature] = useState<typeof features[0] | null>(null)

  return (
    <section id="features" className="py-24 px-4 relative">
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} className="text-center mb-16">
          <span className="text-cyan-400 text-sm font-semibold tracking-widest uppercase">Capabilities</span>
          <h2 className="text-4xl md:text-5xl font-bold text-white mt-3 mb-4">
            Everything You Need in a <span className="gradient-text-cyber">Crisis</span>
          </h2>
          <p className="text-white/50 text-lg max-w-2xl mx-auto">
            A complete emergency intelligence ecosystem — from prediction to response to recovery.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              whileHover={{ y: -6, scale: 1.01 }}
              onClick={() => setSelectedFeature(f)}
              className="glass rounded-2xl p-6 border border-white/5 group cursor-pointer transition-all duration-300 hover:border-cyan-500/30"
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110"
                style={{ background: `${f.color}15`, border: `1px solid ${f.color}30` }}>
                <f.icon className="w-6 h-6" style={{ color: f.color }} />
              </div>
              <h3 className="text-white font-semibold text-lg mb-2 group-hover:text-cyan-400 transition-colors">{f.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed mb-4">{f.desc}</p>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400/60 group-hover:text-cyan-400 transition-colors">
                <Info className="w-3.5 h-3.5" />
                <span>View Details</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedFeature && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedFeature(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl glass rounded-3xl border border-white/10 overflow-hidden shadow-2xl shadow-cyan-500/10"
            >
              {/* Header */}
              <div className="p-8 pb-0 flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                    style={{ background: `${selectedFeature.color}20`, border: `1px solid ${selectedFeature.color}40` }}>
                    <selectedFeature.icon className="w-7 h-7" style={{ color: selectedFeature.color }} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">{selectedFeature.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: selectedFeature.color }} />
                      <span className="text-xs font-bold uppercase tracking-widest opacity-40">System Active</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => setSelectedFeature(null)} className="p-2 rounded-full bg-white/5 text-white/40 hover:text-white transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Content */}
              <div className="p-8 space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-3 text-cyan-400 font-bold text-sm uppercase tracking-wider">
                    <Zap className="w-4 h-4" />
                    How It Works
                  </div>
                  <p className="text-white/70 leading-relaxed text-lg">
                    {selectedFeature.details.howItWorks}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-white/5">
                  <div>
                    <div className="flex items-center gap-2 mb-2 text-[#00FF88] font-bold text-xs uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5" />
                      Innovation
                    </div>
                    <p className="text-white/50 text-sm leading-relaxed">
                      {selectedFeature.details.innovation}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2 text-[#f59e0b] font-bold text-xs uppercase tracking-wider">
                      <Info className="w-3.5 h-3.5" />
                      Operational Advantage
                    </div>
                    <p className="text-white/50 text-sm leading-relaxed">
                      {selectedFeature.details.extra}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedFeature(null)}
                  className="w-full py-4 rounded-xl font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{ background: `linear-gradient(135deg, ${selectedFeature.color}, ${selectedFeature.color}88)` }}
                >
                  Close Specification
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}
