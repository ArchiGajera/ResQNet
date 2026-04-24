'use client'
import { motion } from 'framer-motion'

interface ThreatMeterProps {
  value: number
  label?: string
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const SEGMENTS = [
  { threshold: 20,  color: '#00FF88', label: 'Minimal' },
  { threshold: 40,  color: '#a3e635', label: 'Low' },
  { threshold: 60,  color: '#fbbf24', label: 'Moderate' },
  { threshold: 80,  color: '#f97316', label: 'High' },
  { threshold: 100, color: '#DC2626', label: 'Critical' },
]

function getLevelColor(value: number): string {
  if (value >= 80) return '#DC2626'
  if (value >= 60) return '#f97316'
  if (value >= 40) return '#fbbf24'
  if (value >= 20) return '#a3e635'
  return '#00FF88'
}

function getLevelLabel(value: number): string {
  if (value >= 80) return 'CRITICAL'
  if (value >= 60) return 'HIGH'
  if (value >= 40) return 'MODERATE'
  if (value >= 20) return 'LOW'
  return 'MINIMAL'
}

export default function ThreatMeter({ value, label, showLabel = true, size = 'md' }: ThreatMeterProps) {
  const heights   = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' }
  const textSizes = { sm: 'text-[10px]', md: 'text-xs', lg: 'text-sm' }
  const color     = getLevelColor(value)
  const levelText = getLevelLabel(value)

  return (
    <div className="space-y-1.5">
      {showLabel && (
        <div className="flex items-center justify-between">
          <span className="text-white/50 text-xs">{label ?? 'Threat Level'}</span>
          <span className={`font-bold font-orbitron ${textSizes[size]}`} style={{ color }}>
            {value}% — {levelText}
          </span>
        </div>
      )}
      <div className={`flex gap-0.5 ${heights[size]} rounded-full overflow-hidden bg-white/5`}>
        {SEGMENTS.map((seg, i) => {
          const segMin   = i === 0 ? 0 : SEGMENTS[i - 1].threshold
          const segMax   = seg.threshold
          const segRange = segMax - segMin
          const filled   = Math.max(0, Math.min(value - segMin, segRange)) / segRange
          const active   = value >= segMin

          return (
            <div key={i} className="flex-1 bg-white/5 rounded-sm overflow-hidden">
              <motion.div
                className="h-full rounded-sm"
                style={{ background: seg.color, opacity: active ? 1 : 0.12, originX: 0 }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: filled }}
                transition={{ duration: 0.8, delay: i * 0.08, ease: 'easeOut' }}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
