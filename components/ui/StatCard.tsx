'use client'
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown, Minus, type LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'

interface StatCardProps {
  label: string
  value: string | number
  suffix?: string
  icon: LucideIcon
  color: string
  trend?: 'up' | 'down' | 'stable'
  trendValue?: string
  className?: string
  index?: number
}

export default function StatCard({
  label, value, suffix = '', icon: Icon,
  color, trend, trendValue, className, index = 0
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      whileHover={{ y: -3, scale: 1.01 }}
      className={cn('glass rounded-2xl p-5 border border-white/5 transition-all duration-300', className)}
      style={{ borderColor: `${color}15` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        {trend && (
          <div className={cn('flex items-center gap-1 text-xs font-medium', {
            'text-green-400': trend === 'up',
            'text-red-400':   trend === 'down',
            'text-white/30':  trend === 'stable',
          })}>
            {trend === 'up'     ? <TrendingUp   className="w-3.5 h-3.5" /> :
             trend === 'down'   ? <TrendingDown className="w-3.5 h-3.5" /> :
             <Minus className="w-3.5 h-3.5" />}
            {trendValue}
          </div>
        )}
      </div>
      <div className="text-3xl font-bold font-orbitron text-white mb-1">
        {value}{suffix}
      </div>
      <p className="text-white/45 text-sm">{label}</p>
    </motion.div>
  )
}
