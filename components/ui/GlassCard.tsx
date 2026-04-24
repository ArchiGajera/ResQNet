'use client'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface GlassCardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  glow?: 'cyber' | 'red' | 'green' | 'none'
  animate?: boolean
  index?: number
  onClick?: () => void
}

const GLOW_CLASSES = {
  cyber: 'hover:border-cyan-500/40 hover:shadow-cyber',
  red:   'hover:border-red-500/40 hover:shadow-red-glow',
  green: 'hover:border-green-500/40 hover:shadow-green-glow',
  none:  '',
}

export default function GlassCard({
  children, className, hover = true, glow = 'cyber',
  animate = true, index = 0, onClick,
}: GlassCardProps) {
  const Wrapper = animate ? motion.div : 'div'
  const animProps = animate ? {
    initial:    { opacity: 0, y: 20 },
    animate:    { opacity: 1, y: 0 },
    transition: { delay: index * 0.08 },
    whileHover: hover ? { y: -4 } : undefined,
  } : {}

  return (
    <Wrapper
      {...(animProps as any)}
      onClick={onClick}
      className={cn(
        'glass rounded-2xl border border-white/5 transition-all duration-300',
        hover && 'cursor-pointer',
        GLOW_CLASSES[glow],
        className
      )}
    >
      {children}
    </Wrapper>
  )
}
