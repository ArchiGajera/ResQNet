'use client'
import { motion } from 'framer-motion'
import { MapPin, Clock, Users } from 'lucide-react'
import { getSeverityColor, getEmergencyIcon, timeAgo } from '@/lib/utils'
import type { Emergency } from '@/types'
import Badge from './Badge'

interface EmergencyCardProps {
  emergency: Emergency
  onClick?: (e: Emergency) => void
  index?: number
  compact?: boolean
}

export default function EmergencyCard({ emergency, onClick, index = 0, compact = false }: EmergencyCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      whileHover={{ y: -3, scale: 1.01 }}
      onClick={() => onClick?.(emergency)}
      className={`glass rounded-2xl border border-white/5 transition-all duration-200 cursor-pointer group ${
        emergency.severity === 'critical'
          ? 'hover:border-red-500/30'
          : emergency.severity === 'high'
          ? 'hover:border-orange-500/30'
          : 'hover:border-cyan-500/20'
      } ${compact ? 'p-3' : 'p-5'}`}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`rounded-xl flex items-center justify-center flex-shrink-0 text-xl ${compact ? 'w-9 h-9' : 'w-12 h-12'}`}
          style={{ background: emergency.severity === 'critical' ? 'rgba(220,38,38,0.12)' : 'rgba(0,212,255,0.1)' }}>
          {getEmergencyIcon(emergency.type)}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`text-white font-semibold leading-tight line-clamp-1 ${compact ? 'text-sm' : 'text-base'}`}>
              {emergency.title}
            </h3>
            <Badge
              label={emergency.severity.toUpperCase()}
              variant={emergency.severity as any}
              pulse={emergency.status === 'active'}
            />
          </div>

          {!compact && (
            <p className="text-white/50 text-sm mt-1 line-clamp-2 leading-relaxed">
              {emergency.description}
            </p>
          )}

          <div className="flex items-center gap-3 mt-2 text-xs text-white/35">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              <span className="truncate max-w-[140px]">{emergency.address}</span>
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timeAgo(emergency.createdAt)}
            </span>
            {emergency.respondersAssigned.length > 0 && (
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {emergency.respondersAssigned.length}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* AI Risk Score bar */}
      {!compact && emergency.aiAnalysis && (
        <div className="mt-4 pt-3 border-t border-white/5">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-white/40">AI Risk Score</span>
            <span className="font-mono font-bold text-white/70">{emergency.aiAnalysis.riskScore}/100</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
            <motion.div className="h-full rounded-full"
              style={{ background: emergency.aiAnalysis.riskScore >= 80 ? '#DC2626' : emergency.aiAnalysis.riskScore >= 60 ? '#f97316' : '#fbbf24' }}
              initial={{ width: 0 }}
              animate={{ width: `${emergency.aiAnalysis.riskScore}%` }}
              transition={{ duration: 1, delay: index * 0.1 + 0.3 }}
            />
          </div>
        </div>
      )}
    </motion.div>
  )
}
