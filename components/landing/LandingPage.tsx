'use client'
import { useEffect, useState, memo } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Shield, Star } from 'lucide-react'
import ParticleBackground from './ParticleBackground'
import StatsSection from './StatsSection'
import FeaturesSection from './FeaturesSection'
import HowItWorksSection from './HowItWorksSection'

const TYPING_WORDS = ['Emergency Response', 'Disaster Intelligence', 'Crisis Management', 'Rescue Operations']

const MemoStats = memo(StatsSection)
const MemoFeatures = memo(FeaturesSection)
const MemoHowItWorks = memo(HowItWorksSection)

function TypewriterHeadline() {
  const [typedText, setTypedText] = useState('')
  const [wordIdx, setWordIdx] = useState(0)
  const [charIdx, setCharIdx] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const word = TYPING_WORDS[wordIdx]
    
    // Stay longer once the full word is typed
    if (!isDeleting && charIdx === word.length) {
      const timeout = setTimeout(() => setIsDeleting(true), 5000)
      return () => clearTimeout(timeout)
    }
    
    if (isDeleting && charIdx === 0) {
      setIsDeleting(false)
      setWordIdx((prev) => (prev + 1) % TYPING_WORDS.length)
      return
    }

    const speed = isDeleting ? 30 : 100
    const timeout = setTimeout(() => {
      setCharIdx((prev) => (isDeleting ? prev - 1 : prev + 1))
      setTypedText(word.slice(0, isDeleting ? charIdx - 1 : charIdx + 1))
    }, speed)

    return () => clearTimeout(timeout)
  }, [charIdx, isDeleting, wordIdx])

  return (
    <span className="relative inline-block min-h-[1.1em] text-transparent bg-clip-text gradient-text-cyber transition-all">
      {typedText}
    </span>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden relative">
      <div className="fixed inset-0 z-0">
        <ParticleBackground />
      </div>

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-[100] border-b border-white/[0.03] backdrop-blur-2xl bg-[#020817]/40">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-3 active:scale-95 transition-transform">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.3)]">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-black text-white tracking-tighter font-orbitron">ResQNet</span>
          </Link>

          <div className="hidden md:flex items-center gap-10">
            {['Features', 'How It Works'].map(item => (
              <a key={item} href={`#${item.toLowerCase().replaceAll(' ', '-')}`}
                className="text-white/40 hover:text-white transition-all text-xs font-bold uppercase tracking-widest">{item}</a>
            ))}
          </div>

          <div className="flex items-center gap-6">
            <Link href="/auth/login" className="text-white/50 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors">
              Sign In
            </Link>
            <Link href="/auth/signup"
              className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest text-white shadow-[0_0_20px_rgba(14,165,233,0.3)]"
              style={{ background: 'linear-gradient(135deg,#0ea5e9,#2563eb)' }}>
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 pt-20 pb-12 overflow-hidden bg-transparent">
        {/* Tactical Grid Background */}
        <div className="absolute inset-0 tactical-grid opacity-20 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#020817]/80 pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full blur-[120px] opacity-15 pointer-events-none bg-[radial-gradient(circle,#1d4ed8,transparent)]" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full blur-[100px] opacity-10 pointer-events-none bg-[radial-gradient(circle,#0369a1,transparent)]" />

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-10 flex flex-col items-center">
          


          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white leading-[1.1] max-w-5xl tracking-tight">
            AI-Powered <br className="hidden md:block" />
            <span className="gradient-text-cyber px-2">
              <TypewriterHeadline />
            </span>
            <br />
            <span className="text-white/80">for the Modern World</span>
          </h1>

          <motion.p initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3, duration:0.6 }}
            className="mt-8 text-base md:text-xl text-white/50 max-w-2xl leading-relaxed font-medium">
            ResQNet combines neural intelligence, real-time telemetry, and global 
            coordination to save lives when every microsecond counts.
          </motion.p>

          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.5, duration:0.6 }}
            className="mt-10 flex flex-col sm:flex-row items-center gap-4">
            <Link href="/auth/signup" 
              className="px-8 py-4 rounded-2xl font-bold text-white transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(14,165,233,0.3)] bg-gradient-to-br from-cyan-500 to-blue-600">
              Get Started Now
            </Link>
          </motion.div>


        </motion.div>

        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:1.2, duration:1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-20">
          <div className="w-[1px] h-12 bg-gradient-to-b from-transparent via-cyan-400 to-transparent shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
          <span className="text-[10px] font-bold text-cyan-400/60 uppercase tracking-[0.2em] drop-shadow-lg">Scroll to Discover</span>
        </motion.div>
      </section>

      <MemoStats />
      <MemoFeatures />
      <MemoHowItWorks />


      {/* CTA Banner */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="rounded-3xl p-12 border border-cyan-500/20 relative overflow-hidden bg-white/[0.03] backdrop-blur-[20px]">
            <h2 className="text-4xl font-bold text-white mb-4">Ready to Save Lives?</h2>
            <p className="text-white/60 mb-8 text-lg">Join 50,000+ emergency responders using ResQNet</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/signup" className="px-8 py-4 rounded-xl font-semibold text-white bg-gradient-to-br from-red-600 to-red-800 shadow-[0_8px_30px_rgba(220,38,38,0.4)]">
                Start for Free →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-6 bg-[#020817]/40 backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white">ResQNet</span>
          </div>
          <p className="text-white/30 text-sm">© 2025 ResQNet. AI-Powered Emergency Intelligence.</p>
          <div className="flex gap-6 text-sm text-white/40">
            <a href="#" className="hover:text-white/70 transition-colors">Privacy</a>
            <a href="#" className="hover:text-white/70 transition-colors">Terms</a>
            <a href="#" className="hover:text-white/70 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
