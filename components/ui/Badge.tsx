import { cn } from '@/lib/utils'

interface BadgeProps {
  label: string
  variant?: 'critical' | 'high' | 'medium' | 'low' | 'active' | 'resolved' | 'cyber' | 'ghost'
  className?: string
  pulse?: boolean
}

const VARIANTS = {
  critical: 'bg-red-500/15 text-red-400 border-red-500/30',
  high:     'bg-orange-500/15 text-orange-400 border-orange-500/30',
  medium:   'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  low:      'bg-green-500/15 text-green-400 border-green-500/30',
  active:   'bg-red-500/15 text-red-400 border-red-500/30',
  resolved: 'bg-green-500/15 text-green-400 border-green-500/30',
  cyber:    'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  ghost:    'bg-white/5 text-white/50 border-white/10',
}

export default function Badge({ label, variant = 'ghost', className, pulse }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border',
      VARIANTS[variant],
      className
    )}>
      {pulse && <span className={cn('w-1.5 h-1.5 rounded-full animate-pulse', {
        'bg-red-400':    variant === 'critical' || variant === 'active',
        'bg-orange-400': variant === 'high',
        'bg-yellow-400': variant === 'medium',
        'bg-green-400':  variant === 'low' || variant === 'resolved',
        'bg-cyan-400':   variant === 'cyber',
      })} />}
      {label}
    </span>
  )
}
