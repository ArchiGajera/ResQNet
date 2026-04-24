import { Shield } from 'lucide-react'

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#020817] flex items-center justify-center">
      <div className="text-center">
        <div className="relative w-16 h-16 mx-auto mb-6">
          <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20 animate-ping" />
          <div className="absolute inset-2 rounded-full border-2 border-cyan-500/40 animate-ping" style={{ animationDelay: '0.2s' }} />
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center">
            <Shield className="w-7 h-7 text-cyan-400 animate-pulse" />
          </div>
        </div>
        <p className="font-orbitron text-cyan-400 text-sm tracking-widest animate-pulse">RESQNET LOADING...</p>
        <div className="mt-4 w-40 h-0.5 bg-white/5 rounded-full mx-auto overflow-hidden">
          <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full animate-shimmer"
            style={{ backgroundSize: '200% 100%' }} />
        </div>
      </div>
    </div>
  )
}
