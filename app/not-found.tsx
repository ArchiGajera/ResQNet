import Link from 'next/link'
import { Shield } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#020817] flex items-center justify-center text-center px-4">
      {/* Grid bg */}
      <div className="absolute inset-0 bg-grid-cyber bg-grid opacity-20 pointer-events-none" />

      <div className="relative z-10">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/25 flex items-center justify-center mx-auto mb-8">
          <Shield className="w-10 h-10 text-cyan-400" />
        </div>

        <div className="font-orbitron text-8xl font-black text-white/5 select-none mb-2">404</div>
        <h1 className="text-2xl font-bold text-white mb-3">Sector Not Found</h1>
        <p className="text-white/40 max-w-sm mx-auto mb-8 leading-relaxed">
          The tactical coordinates you requested do not exist in our system. Return to base.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="px-6 py-3 rounded-xl font-semibold text-white text-sm"
            style={{ background: 'linear-gradient(135deg, #0ea5e9, #2563eb)' }}>
            Return Home
          </Link>
          <Link href="/dashboard" className="px-6 py-3 rounded-xl font-semibold text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/10 transition-colors text-sm">
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
