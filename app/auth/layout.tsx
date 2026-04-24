'use client'
import { motion } from 'framer-motion'
import { Shield, Lock } from 'lucide-react'
import ParticleBackground from '@/components/landing/ParticleBackground'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#020408]">
      
      {/* Dynamic Particle Background */}
      <div className="absolute inset-0 z-0 opacity-40">
        <ParticleBackground />
      </div>

      {/* Tactical Circuit Background */}
      <div className="absolute inset-0 z-[1] tactical-circuit-bg opacity-[0.03]" />
      
      <div className="absolute inset-0 z-[1]">
        {/* Animated Scanning Lines */}
        <motion.div 
          animate={{ y: ['0%', '100%'] }} 
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent z-10" />
          
        <motion.div 
          animate={{ opacity: [0.1, 0.3, 0.1] }} 
          transition={{ duration: 5, repeat: Infinity }}
          className="absolute inset-x-0 bottom-0 h-[50vh] bg-gradient-to-t from-cyan-950/20 to-transparent z-0" />
      </div>

      {/* Floating Tactical Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
        <div className="absolute top-[10%] left-[5%] text-[100px] font-black text-white/[0.02] rotate-90 select-none">RESQNET</div>
        <div className="absolute bottom-[10%] right-[5%] text-[100px] font-black text-white/[0.02] -rotate-90 select-none">RESQNET</div>
        
        {/* DNA or Pulse line */}
        <div className="absolute top-1/2 left-0 w-full h-px bg-white/5" />
        <div className="absolute top-0 left-1/2 w-px h-full bg-white/5" />
      </div>

      {/* Hexagon Pattern */}
      <div className="absolute inset-0 z-[1] hexagon-pattern-bg opacity-[0.02] pointer-events-none" />

      <div className="relative z-20 w-full max-w-md px-4 py-12">
        <div className="flex flex-col items-center mb-4 opacity-40">
           <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-[0.3em] text-cyan-500 mb-2">
             <Lock className="w-3 h-3" /> Secure Access Portal
           </div>
        </div>
        {children}
        
        <div className="mt-8 text-center text-[9px] uppercase font-bold tracking-[0.4em] text-white/10">
          ResQNet Command Center • System Version 2.0.4-SEC
        </div>
      </div>
    </div>
  )
}
