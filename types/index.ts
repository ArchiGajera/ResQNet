// ── User Types ─────────────────────────────────────────────────
export interface User {
  uid: string
  email: string
  displayName: string
  photoURL?: string
  role: 'citizen' | 'responder' | 'coordinator' | 'admin'
  location?: GeoPoint
  phone?: string
  createdAt: Date
  lastSeen: Date
}

// ── Emergency / Incident Types ──────────────────────────────────
export type EmergencyType =
  | 'fire'
  | 'flood'
  | 'earthquake'
  | 'medical'
  | 'accident'
  | 'chemical'
  | 'violence'
  | 'missing'
  | 'infrastructure'
  | 'other'

export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low'
export type IncidentStatus  = 'active' | 'responded' | 'resolved' | 'false_alarm'

export interface Emergency {
  id: string
  type: EmergencyType
  severity: SeverityLevel
  status: IncidentStatus
  title: string
  description: string
  location: GeoPoint
  address: string
  city: string
  reportedBy: string
  respondersAssigned: string[]
  createdAt: Date
  updatedAt: Date
  resolvedAt?: Date
  aiAnalysis?: AIAnalysis
  images?: string[]
}

export interface AIAnalysis {
  riskScore: number         // 0–100
  recommendedActions: string[]
  estimatedCasualties?: number
  resourcesNeeded: string[]
  summary: string
  confidence: number
}

// ── Volunteer / Responder Types ─────────────────────────────────
export type ResponderType = 'paramedic' | 'firefighter' | 'police' | 'rescue' | 'volunteer'
export type AvailabilityStatus = 'available' | 'on_mission' | 'off_duty' | 'training'

export interface Volunteer {
  id: string
  userId: string
  name: string
  type: ResponderType
  status: AvailabilityStatus
  location: GeoPoint
  skills: string[]
  missionsCompleted: number
  rating: number
  phone: string
  assignedMission?: string
  avatar?: string
}

// ── Alert Types ─────────────────────────────────────────────────
export type AlertType = 'emergency' | 'weather' | 'infrastructure' | 'evacuation' | 'drill'
export type AlertLevel = 'critical' | 'warning' | 'advisory' | 'info'

export interface Alert {
  id: string
  type: AlertType
  level: AlertLevel
  title: string
  message: string
  affectedArea: string
  issuedBy: string
  expiresAt?: Date
  createdAt: Date
  isActive: boolean
}

// ── Prediction Types ────────────────────────────────────────────
export interface DisasterRisk {
  type: 'flood' | 'fire' | 'earthquake' | 'storm' | 'chemical'
  riskPercent: number
  trend: 'increasing' | 'stable' | 'decreasing'
  nextPeak?: string
  affectedZones: string[]
  confidence: number
  lastUpdated: Date
}

export interface WeatherHazard {
  condition: string
  severity: SeverityLevel
  temperature: number
  humidity: number
  windSpeed: number
  visibility: number
  forecast: WeatherForecast[]
}

export interface WeatherForecast {
  day: string
  high: number
  low: number
  condition: string
  riskLevel: SeverityLevel
}

// ── Map / Location Types ────────────────────────────────────────
export interface GeoPoint {
  lat: number
  lng: number
}

export type ResourceType = 'hospital' | 'shelter' | 'fire_station' | 'police' | 'safe_zone'

export interface MapResource {
  id: string
  type: ResourceType
  name: string
  address: string
  location: GeoPoint
  capacity?: number
  currentOccupancy?: number
  phone?: string
  isOperational: boolean
}

// ── Chat / AI Types ─────────────────────────────────────────────
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  isLoading?: boolean
  isError?: boolean
  errorType?: 'quota' | 'auth' | 'connection' | 'other'
}

export interface SuggestedPrompt {
  icon: string
  text: string
  category: 'emergency' | 'guidance' | 'info' | 'prediction'
}

// ── Dashboard Stats ─────────────────────────────────────────────
export interface DashboardStats {
  activeAlerts: number
  nearbyEmergencies: number
  disasterRiskPercent: number
  volunteersActive: number
  safeZones: number
  responseAccuracy: number
  resolvedToday: number
}

// ── SOS Types ──────────────────────────────────────────────────
export interface SOSAlert {
  id: string
  userId: string
  userName: string
  location: GeoPoint
  address: string
  type: EmergencyType
  message?: string
  status: 'sent' | 'received' | 'responded' | 'resolved'
  respondersNotified: number
  createdAt: Date
}

// ── Report Types ────────────────────────────────────────────────
export interface Report {
  id: string
  title: string
  type: EmergencyType
  submittedBy: string
  location: GeoPoint
  description: string
  images?: string[]
  status: 'pending' | 'verified' | 'rejected'
  createdAt: Date
}

// ── Navigation ──────────────────────────────────────────────────
export interface NavItem {
  label: string
  href: string
  icon: string
  badge?: number
  isNew?: boolean
}

// ── Notification ────────────────────────────────────────────────
export type NotificationType = 'success' | 'error' | 'warning' | 'info'
export interface AppNotification {
  id: string
  type: NotificationType
  title: string
  message: string
  createdAt: Date
  isRead: boolean
}

// ── Command Center Types ────────────────────────────────────────
export interface CommandCenterFeedItem {
  id: number
  time: string
  type: string
  unit: string
  msg: string
}
// ── Timeline Types ──────────────────────────────────────────────
export interface TimelineEvent {
  id: string
  title: string
  description: string
  timestamp: Date
  type: 'incident' | 'dispatch' | 'resolution' | 'alert'
  level: 'critical' | 'high' | 'medium' | 'low'
  badges: { label: string, color: string }[]
}
