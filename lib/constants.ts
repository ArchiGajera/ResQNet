// ── App ──────────────────────────────────────────────────────────
export const APP_NAME    = 'ResQNet'
export const APP_TAGLINE = 'AI-Powered Emergency Intelligence Network'
export const APP_URL     = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

// ── Emergency ────────────────────────────────────────────────────
export const EMERGENCY_TYPES = [
  'fire', 'flood', 'earthquake', 'medical',
  'accident', 'chemical', 'violence', 'missing', 'other',
] as const

export const SEVERITY_LEVELS = ['critical', 'high', 'medium', 'low'] as const
export const INCIDENT_STATUSES = ['active', 'responded', 'resolved', 'false_alarm'] as const

// ── Map ──────────────────────────────────────────────────────────
export const DEFAULT_MAP_CENTER: [number, number] = [28.6139, 77.2090] // New Delhi
export const DEFAULT_MAP_ZOOM = 11

export const MAP_TILE_URL =
  'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
export const MAP_TILE_ATTRIBUTION =
  '© <a href="https://www.openstreetmap.org/">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>'

// ── Colors ───────────────────────────────────────────────────────
export const SEVERITY_COLORS = {
  critical: '#DC2626',
  high:     '#f97316',
  medium:   '#fbbf24',
  low:      '#00FF88',
} as const

export const RESOURCE_COLORS = {
  hospital:     '#00D4FF',
  shelter:      '#00FF88',
  fire_station: '#f59e0b',
  police:       '#8B5CF6',
  safe_zone:    '#06FFF5',
} as const

// ── Emergency Hotlines (India) ───────────────────────────────────
export const EMERGENCY_CONTACTS = [
  { label: 'National Emergency', number: '112',  color: '#DC2626' },
  { label: 'Police',             number: '100',  color: '#8B5CF6' },
  { label: 'Ambulance',          number: '102',  color: '#00D4FF' },
  { label: 'Fire Brigade',       number: '101',  color: '#f59e0b' },
  { label: 'Disaster Helpline',  number: '1078', color: '#00FF88' },
  { label: 'Women Helpline',     number: '1091', color: '#ec4899' },
] as const

// ── Polling intervals (ms) ───────────────────────────────────────
export const REFRESH_INTERVALS = {
  dashboard:     30_000,
  alerts:        15_000,
  map:           20_000,
  commandCenter:  5_000,
} as const

// ── Gemini ───────────────────────────────────────────────────────
export const GEMINI_MODEL        = 'gemini-1.5-flash'
export const GEMINI_MAX_TOKENS   = 1024
export const GEMINI_TEMPERATURE  = 0.7
