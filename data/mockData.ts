import type {
  Emergency, Volunteer, Alert, DisasterRisk,
  MapResource, DashboardStats, ChatMessage, Report,
  WeatherHazard, CommandCenterFeedItem, TimelineEvent
} from '@/types'

// ── Dashboard Stats ──────────────────────────────────────────────
export const mockStats: DashboardStats = {
  activeAlerts: 7,
  nearbyEmergencies: 3,
  disasterRiskPercent: 34,
  volunteersActive: 142,
  safeZones: 18,
  responseAccuracy: 98,
  resolvedToday: 12,
}

// ── Active Emergencies ───────────────────────────────────────────
export const mockEmergencies: Emergency[] = [
  {
    id: 'E001',
    type: 'fire',
    severity: 'critical',
    status: 'active',
    title: 'Building Fire — Downtown District',
    description: 'Multi-story commercial building on fire. 3rd and 4th floor fully engulfed. Evacuation underway.',
    location: { lat: 28.6139, lng: 77.2090 },
    address: '12, Connaught Place, New Delhi',
    city: 'New Delhi',
    reportedBy: 'citizen_user_001',
    respondersAssigned: ['V001', 'V002', 'V003'],
    createdAt: new Date(Date.now() - 22 * 60 * 1000),
    updatedAt: new Date(Date.now() - 5 * 60 * 1000),
    aiAnalysis: {
      riskScore: 92,
      recommendedActions: [
        'Evacuate all occupants within 500m radius',
        'Deploy 4+ fire engines immediately',
        'Establish command post at north perimeter',
        'Alert nearest hospital for potential burn victims',
      ],
      estimatedCasualties: 3,
      resourcesNeeded: ['Fire Engine x4', 'Ambulance x3', 'Police x6'],
      summary: 'High-risk structural fire with active spread. Immediate multi-agency response required.',
      confidence: 0.94,
    },
  },
  {
    id: 'E002',
    type: 'flood',
    severity: 'high',
    status: 'active',
    title: 'Flash Flood Warning — Sector 14',
    description: 'Heavy rainfall causing rapid water accumulation. Several vehicles stranded.',
    location: { lat: 28.4595, lng: 77.0266 },
    address: 'Sector 14, Gurugram',
    city: 'Gurugram',
    reportedBy: 'citizen_user_042',
    respondersAssigned: ['V004', 'V005'],
    createdAt: new Date(Date.now() - 45 * 60 * 1000),
    updatedAt: new Date(Date.now() - 10 * 60 * 1000),
    aiAnalysis: {
      riskScore: 76,
      recommendedActions: [
        'Deploy flood rescue boats',
        'Set up evacuation route via NH-48',
        'Alert downstream communities',
      ],
      resourcesNeeded: ['Rescue Boat x2', 'Ambulance x2', 'Relief Camp Setup'],
      summary: 'Flash flood with trapped civilians. Rescue coordination needed within 2 hours.',
      confidence: 0.88,
    },
  },
]

// ── Volunteers ───────────────────────────────────────────────────
export const mockVolunteers: Volunteer[] = [
  {
    id: 'V001', userId: 'u001',
    name: 'Arjun Sharma', type: 'firefighter', status: 'on_mission',
    location: { lat: 28.6139, lng: 77.2090 },
    skills: ['Fire Suppression', 'Rescue Operations', 'First Aid'],
    missionsCompleted: 87, rating: 4.9, phone: '+91-98765-43210',
    assignedMission: 'E001',
  },
]

// ── Map Resources ─────────────────────────────────────────────────
export const mockMapResources: MapResource[] = [
  // DELHI
  { id: 'R001', type: 'hospital', name: 'AIIMS Delhi', address: 'Ansari Nagar, New Delhi', location: { lat: 28.5672, lng: 77.2100 }, capacity: 2500, currentOccupancy: 1870, phone: '011-26588500', isOperational: true },
  { id: 'R002', type: 'hospital', name: 'Safdarjung Hospital', address: 'Ansari Nagar West', location: { lat: 28.5681, lng: 77.2065 }, capacity: 1500, currentOccupancy: 1100, phone: '011-26165060', isOperational: true },
  { id: 'R004', type: 'fire_station', name: 'Delhi Fire HQ', address: 'Connaught Place', location: { lat: 28.6289, lng: 77.2065 }, isOperational: true },
  
  // AHMEDABAD
  { id: 'R101', type: 'hospital', name: 'Civil Hospital Ahmedabad', address: 'Asarwa, Ahmedabad', location: { lat: 23.0505, lng: 72.6015 }, capacity: 2000, currentOccupancy: 1400, phone: '079-22683721', isOperational: true },
  { id: 'R102', type: 'hospital', name: 'SVP Hospital', address: 'Ellisbridge, Ahmedabad', location: { lat: 23.0238, lng: 72.5714 }, capacity: 1500, currentOccupancy: 900, phone: '079-26576100', isOperational: true },
  { id: 'R103', type: 'hospital', name: 'Apollo Hospitals', address: 'Bhat, Ahmedabad', location: { lat: 23.0905, lng: 72.6289 }, capacity: 500, currentOccupancy: 350, isOperational: true },
  { id: 'R104', type: 'fire_station', name: 'Ahmedabad Fire HQ', address: 'Danapidth', location: { lat: 23.0257, lng: 72.5872 }, isOperational: true },
  { id: 'R105', type: 'police', name: 'Ahmedabad City Police HQ', address: 'Shahibaug', location: { lat: 23.0534, lng: 72.5934 }, isOperational: true },
  { id: 'R106', type: 'shelter', name: 'Gujarat University Shelter', address: 'Navrangpura', location: { lat: 23.0373, lng: 72.5452 }, capacity: 1000, isOperational: true },
]

export const mockAlerts: Alert[] = [
  {
    id: 'A001', type: 'emergency', level: 'critical',
    title: 'CHEMICAL HAZARD — NOIDA SECTOR 62',
    message: 'Chlorine gas leak detected. Evacuate immediately.',
    affectedArea: 'NOIDA Sector 58–65', issuedBy: 'EMA',
    createdAt: new Date(Date.now() - 12 * 60 * 1000), isActive: true,
  },
]

export const mockDisasterRisks: DisasterRisk[] = [
  { type: 'flood', riskPercent: 72, trend: 'increasing', nextPeak: 'Next 6 hours', affectedZones: ['Yamuna'], confidence: 0.88, lastUpdated: new Date() },
  { type: 'fire', riskPercent: 45, trend: 'stable', affectedZones: ['Downtown District', 'Industrial Park'], confidence: 0.92, lastUpdated: new Date() },
  { type: 'earthquake', riskPercent: 18, trend: 'decreasing', affectedZones: ['Seismic Zone 4'], confidence: 0.75, lastUpdated: new Date() },
  { type: 'storm', riskPercent: 58, trend: 'increasing', nextPeak: 'Tonight', affectedZones: ['Coastal Region', 'Sector 14'], confidence: 0.85, lastUpdated: new Date() },
  { type: 'chemical', riskPercent: 31, trend: 'stable', affectedZones: ['NOIDA Sector 62'], confidence: 0.95, lastUpdated: new Date() },
]

export const mockWeather: WeatherHazard = {
  condition: 'Thunderstorm', severity: 'high', temperature: 34, humidity: 82, windSpeed: 48, visibility: 3.2,
  forecast: [
    { day: 'Mon', condition: 'Stormy', high: 32, low: 26, riskLevel: 'high' },
    { day: 'Tue', condition: 'Heavy Rain', high: 30, low: 25, riskLevel: 'medium' },
    { day: 'Wed', condition: 'Cloudy', high: 28, low: 24, riskLevel: 'low' },
    { day: 'Thu', condition: 'Thunder', high: 33, low: 27, riskLevel: 'high' },
    { day: 'Fri', condition: 'Sunny', high: 35, low: 28, riskLevel: 'low' },
  ],
}

export const tickerMessages = [
  '🔴 CRITICAL: Resource sync status — All cities active',
  '🟡 ALERT: Local landmark detection activated for Gujarat region',
]

// ── Chart Data ────────────────────────────────────────────────────
export const emergencyTrendData = [
  { hour: '00:00', incidents: 2, resolved: 1 },
  { hour: '02:00', incidents: 1, resolved: 1 },
  { hour: '04:00', incidents: 3, resolved: 2 },
  { hour: '06:00', incidents: 5, resolved: 4 },
  { hour: '08:00', incidents: 8, resolved: 6 },
  { hour: '10:00', incidents: 12, resolved: 10 },
  { hour: '12:00', incidents: 9, resolved: 7 },
  { hour: '14:00', incidents: 14, resolved: 11 },
  { hour: '16:00', incidents: 11, resolved: 8 },
  { hour: '18:00', incidents: 16, resolved: 12 },
  { hour: '20:00', incidents: 10, resolved: 9 },
  { hour: '22:00', incidents: 7, resolved: 6 },
]

export const riskTrendData = [
  { day: 'Mon', flood: 30, fire: 40, chemical: 20, seismic: 10 },
  { day: 'Tue', flood: 45, fire: 38, chemical: 25, seismic: 12 },
  { day: 'Wed', flood: 55, fire: 42, chemical: 18, seismic: 11 },
  { day: 'Thu', flood: 70, fire: 45, chemical: 30, seismic: 15 },
  { day: 'Fri', flood: 72, fire: 44, chemical: 31, seismic: 18 },
  { day: 'Sat', flood: 65, fire: 48, chemical: 28, seismic: 14 },
  { day: 'Sun', flood: 60, fire: 50, chemical: 32, seismic: 16 },
]

export const responseTimeData = []

export const suggestedPrompts = [
  { icon: '🔥', text: 'Safety steps for fire', category: 'emergency' as const },
]

export const commandCenterFeed: CommandCenterFeedItem[] = [
  { id: 1, time: '12:40:15', type: 'UPDATE', unit: 'AI-SYS', msg: 'Tactical link established with Delhi HQ' },
  { id: 2, time: '12:42:04', type: 'DISPATCH', unit: 'BRAVO-2', msg: 'Units moving to Connaught Place' },
  { id: 3, time: '12:44:11', type: 'INCOMING', unit: 'CIVIL-9', msg: 'Visual confirmation of smoke in Sector 14' }
]
export const mockTimelineEvents: TimelineEvent[] = [
  {
    id: 'T001',
    title: 'Building Fire Reported — Connaught Place',
    description: 'Citizen report received via ResQNet app. AI classified severity as CRITICAL. 3 units auto-dispatched.',
    timestamp: new Date(Date.now() - 2 * 60 * 1000),
    type: 'incident',
    level: 'critical',
    badges: [
      { label: 'Auto-AI', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
      { label: 'Auto-Dispatch', color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
    ]
  },
  {
    id: 'T002',
    title: 'Road Accident — NH-44 Hyderabad',
    description: 'SOS alert triggered by motorist. Paramedic Priya Nair dispatched. Location: Chenna Reddy Nagar.',
    timestamp: new Date(Date.now() - 8 * 60 * 1000),
    type: 'incident',
    level: 'high',
    badges: [
      { label: 'User-Triggered', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
      { label: 'Paramedic Dispatched', color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
    ]
  },
  {
    id: 'T003',
    title: 'Flash Flood Alert — Surat Railway Station',
    description: 'Sensor-based detection. Risk level: HIGH. Pre-emptive warning issued to nearby residents.',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    type: 'alert',
    level: 'high',
    badges: [
      { label: 'AI-Detected', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
      { label: 'Alert Broadcast', color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
    ]
  },
  {
    id: 'T004',
    title: 'Unit Alpha-2 Dispatched to Fire Zone',
    description: 'Arjun Sharma and Rahul Singh en route to Connaught Place. ETA 4 minutes. Tactical comms established.',
    timestamp: new Date(Date.now() - 27 * 60 * 1000),
    type: 'dispatch',
    level: 'medium',
    badges: [
      { label: 'Dispatch', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
      { label: 'AI-Optimized Route', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    ]
  },
  {
    id: 'T005',
    title: 'Medical Emergency Resolved — Karol Bagh',
    description: 'Patient stabilized and transported to AIIMS. Incident closed. Response time: 6.2 minutes.',
    timestamp: new Date(Date.now() - 32 * 60 * 1000),
    type: 'resolution',
    level: 'low',
    badges: [
      { label: 'Resolved', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
      { label: 'AIIMS Notified', color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
    ]
  }
]
