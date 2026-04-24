import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDistanceToNow, format } from 'date-fns'

// ── ShadCN cn Utility ────────────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ── Severity / Status Helpers ────────────────────────────────────
export function getSeverityColor(severity: string): string {
  const map: Record<string, string> = {
    critical: 'text-red-400 border-red-500/50 bg-red-500/10',
    high:     'text-orange-400 border-orange-500/50 bg-orange-500/10',
    medium:   'text-yellow-400 border-yellow-500/50 bg-yellow-500/10',
    low:      'text-green-400 border-green-500/50 bg-green-500/10',
  }
  return map[severity] ?? 'text-gray-400 border-gray-500/50 bg-gray-500/10'
}

export function getSeverityGlow(severity: string): string {
  const map: Record<string, string> = {
    critical: 'shadow-red-500/30',
    high:     'shadow-orange-500/30',
    medium:   'shadow-yellow-500/30',
    low:      'shadow-green-500/30',
  }
  return map[severity] ?? ''
}

export function getSeverityDot(severity: string): string {
  const map: Record<string, string> = {
    critical: 'bg-red-500',
    high:     'bg-orange-500',
    medium:   'bg-yellow-400',
    low:      'bg-green-400',
  }
  return map[severity] ?? 'bg-gray-500'
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    active:      'text-red-400 bg-red-500/10 border-red-500/30',
    responded:   'text-orange-400 bg-orange-500/10 border-orange-500/30',
    resolved:    'text-green-400 bg-green-500/10 border-green-500/30',
    false_alarm: 'text-gray-400 bg-gray-500/10 border-gray-500/30',
    available:   'text-green-400 bg-green-500/10 border-green-500/30',
    on_mission:  'text-orange-400 bg-orange-500/10 border-orange-500/30',
    off_duty:    'text-gray-400 bg-gray-500/10 border-gray-500/30',
    training:    'text-blue-400 bg-blue-500/10 border-blue-500/30',
  }
  return map[status] ?? 'text-gray-400 bg-gray-500/10'
}

export function getAlertLevelColor(level: string): string {
  const map: Record<string, string> = {
    critical: 'text-red-400 bg-red-500/15 border-red-500/40',
    warning:  'text-orange-400 bg-orange-500/15 border-orange-500/40',
    advisory: 'text-yellow-400 bg-yellow-500/15 border-yellow-500/40',
    info:     'text-cyan-400 bg-cyan-500/15 border-cyan-500/40',
  }
  return map[level] ?? ''
}

// ── Emergency Type Icons ──────────────────────────────────────────
export function getEmergencyIcon(type: string): string {
  const map: Record<string, string> = {
    fire:          '🔥',
    flood:         '🌊',
    earthquake:    '🏔️',
    medical:       '🏥',
    accident:      '🚗',
    chemical:      '☣️',
    violence:      '🚨',
    missing:       '🔍',
    infrastructure:'🏗️',
    other:         '⚠️',
  }
  return map[type] ?? '⚠️'
}

export function getResponderTypeIcon(type: string): string {
  const map: Record<string, string> = {
    paramedic:   '🚑',
    firefighter: '🔥',
    police:      '👮',
    rescue:      '⛑️',
    volunteer:   '🙋',
  }
  return map[type] ?? '👤'
}

export function getResourceIcon(type: string): string {
  const map: Record<string, string> = {
    hospital:     '🏥',
    shelter:      '🏠',
    fire_station: '🚒',
    police:       '🚔',
    safe_zone:    '🛡️',
  }
  return map[type] ?? '📍'
}

// ── Time Helpers ─────────────────────────────────────────────────
export function timeAgo(date: Date): string {
  return formatDistanceToNow(date, { addSuffix: true })
}

export function formatTime(date: Date): string {
  return format(date, 'HH:mm:ss')
}

export function formatDate(date: Date): string {
  return format(date, 'MMM dd, yyyy')
}

export function formatDateTime(date: Date): string {
  return format(date, 'MMM dd, yyyy HH:mm')
}

// ── Risk Level ───────────────────────────────────────────────────
export function getRiskLevel(percent: number): {
  label: string
  color: string
  bg: string
} {
  if (percent >= 80) return { label: 'CRITICAL', color: 'text-red-400',    bg: 'bg-red-500' }
  if (percent >= 60) return { label: 'HIGH',     color: 'text-orange-400', bg: 'bg-orange-500' }
  if (percent >= 40) return { label: 'MODERATE', color: 'text-yellow-400', bg: 'bg-yellow-400' }
  if (percent >= 20) return { label: 'LOW',      color: 'text-green-400',  bg: 'bg-green-500' }
  return                     { label: 'MINIMAL', color: 'text-cyan-400',   bg: 'bg-cyan-500' }
}

// ── Number Formatting ────────────────────────────────────────────
export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

// ── Random ID ────────────────────────────────────────────────────
export function generateId(prefix = 'ID'): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
}

// ── Geolocation ──────────────────────────────────────────────────
export function getCurrentLocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'))
      return
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    })
  })
}

export function distanceBetween(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 6371 // Earth's radius km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

// ── Capacity Percentage ──────────────────────────────────────────
export function capacityPercent(current: number, total: number): number {
  return Math.round((current / total) * 100)
}

export function getCapacityColor(percent: number): string {
  if (percent >= 90) return 'bg-red-500'
  if (percent >= 70) return 'bg-orange-500'
  if (percent >= 50) return 'bg-yellow-400'
  return 'bg-green-500'
}

// ── Debounce ─────────────────────────────────────────────────────
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  ms: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }
}

// ── Play Sound ───────────────────────────────────────────────────
export function playAlertSound(type: 'sos' | 'alert' | 'notification' = 'notification') {
  if (typeof window === 'undefined') return
  if (process.env.NEXT_PUBLIC_ENABLE_SOUNDS !== 'true') return

  const frequencies: Record<string, number[]> = {
    sos:          [880, 880, 880, 440, 440, 440, 880, 880, 880],
    alert:        [660, 0, 660, 0, 880],
    notification: [523, 659],
  }

  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
  const freqs = frequencies[type]

  freqs.forEach((freq, i) => {
    if (freq === 0) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = freq
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.1, ctx.currentTime + i * 0.15)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.1)
    osc.start(ctx.currentTime + i * 0.15)
    osc.stop(ctx.currentTime + i * 0.15 + 0.15)
  })
}
