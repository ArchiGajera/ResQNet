'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, AlertTriangle, Info, CheckCircle, Zap } from 'lucide-react'
import type { Alert } from '@/types'
import { timeAgo } from '@/lib/utils'

interface AlertBannerProps {
  alert: Alert
  onDismiss?: (id: string) => void
}

const LEVEL_CONFIG = {
  critical: { bg: 'bg-red-500/10',    border: 'border-red-500/30',    text: 'text-red-400',    icon: AlertTriangle },
  warning:  { bg: 'bg-amber-500/10',  border: 'border-amber-500/30',  text: 'text-amber-400',  icon: Zap },
  advisory: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', text: 'text-yellow-400', icon: Info },
  info:     { bg: 'bg-cyan-500/10',   border: 'border-cyan-500/30',   text: 'text-cyan-400',   icon: Info },
}

export default function AlertBanner({ alert, onDismiss }: AlertBannerProps) {
  const [dismissed, setDismissed] = useState(false)
  const config = LEVEL_CONFIG[alert.level] ?? LEVEL_CONFIG.info
  const Icon = config.icon

  const handleDismiss = () => {
    setDismissed(true)
    setTimeout(() => onDismiss?.(alert.id), 300)
  }

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className={`rounded-xl border px-4 py-3 flex items-start gap-3 ${config.bg} ${config.border}`}
        >
          <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${config.text}`} />
          <div className="flex-1 min-w-0">
            <p className={`font-semibold text-sm ${config.text}`}>{alert.title}</p>
            <p className="text-white/55 text-xs mt-0.5 line-clamp-2">{alert.message}</p>
            <p className="text-white/25 text-[10px] mt-1">{alert.affectedArea} · {timeAgo(alert.createdAt)}</p>
          </div>
          {onDismiss && (
            <button onClick={handleDismiss}
              className="text-white/25 hover:text-white/60 transition-colors flex-shrink-0 mt-0.5">
              <X className="w-4 h-4" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
