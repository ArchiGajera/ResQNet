'use client'
import { useEffect } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error('ResQNet error:', error)
  }, [error])

  return (
    <div className="min-h-screen bg-[#020817] flex items-center justify-center text-center px-4">
      <div>
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/25 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-red-400" />
        </div>
        <h2 className="text-xl font-bold text-white mb-3">System Error</h2>
        <p className="text-white/40 max-w-sm mx-auto mb-8 text-sm leading-relaxed">
          {error.message ?? 'An unexpected error occurred. Our team has been notified.'}
        </p>
        <button onClick={reset}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white text-sm"
          style={{ background: 'linear-gradient(135deg, #DC2626, #b91c1c)' }}>
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    </div>
  )
}
