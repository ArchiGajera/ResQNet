'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Navigation, Satellite, Search, X, Radio, AlertCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { mockEmergencies, mockMapResources } from '@/data/mockData'
import { getEmergencyIcon, getResourceIcon, distanceBetween } from '@/lib/utils'
import { Emergency } from '@/types'

type FilterType = 'all' | 'hospitals' | 'shelters' | 'fire_stations' | 'police'

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#DC2626', high: '#f97316', medium: '#fbbf24', low: '#00FF88'
}
const RESOURCE_COLORS: Record<string, string> = {
  hospital: '#00D4FF', shelter: '#00FF88', fire_station: '#f59e0b',
  police: '#8B5CF6', safe_zone: '#06FFF5'
}

export default function MapPageClient() {
  const router = useRouter()
  const mapRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef<any[]>([])
  const circlesRef = useRef<any[]>([])
  const LRef = useRef<any>(null)
  const [filter, setFilter] = useState<FilterType>('all')
  const [loaded, setLoaded] = useState(false)
  const [search, setSearch] = useState('')
  const [emergencies, setEmergencies] = useState<Emergency[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('resqnet_emergencies')
      return stored ? JSON.parse(stored) : mockEmergencies
    }
    return mockEmergencies
  })
  const lastProcessedSOS = useRef<number>(0)

  const renderAll = useCallback((L: any, map: any, f: FilterType, currentEmergencies: Emergency[] = emergencies) => {
    markersRef.current.forEach(m => map.removeLayer(m))
    circlesRef.current.forEach(c => map.removeLayer(c))
    markersRef.current = []
    circlesRef.current = []

    // Emergency markers
    currentEmergencies.forEach((e: Emergency) => {
      const color = SEVERITY_COLORS[e.severity] ?? '#00D4FF'
      const radius = e.severity === 'critical' ? 2200 : e.severity === 'high' ? 1500 : 1000

      const circle = L.circle([e.location.lat, e.location.lng], {
        radius, color, fillColor: color,
        fillOpacity: 0.06, weight: 1.5, opacity: 0.6, dashArray: '6 4',
      }).addTo(map)

      // Calculate nearby resources (5km radius) — blended logic for global coverage
      const nearbyResources = mockMapResources.filter(r =>
        distanceBetween(e.location.lat, e.location.lng, r.location.lat, r.location.lng) <= 5
      )

      // Fallback discovery logic: if no mock data, perform regional simulation
      const getRegionCount = (base: number, seed: number) => {
        const val = Math.floor(Math.abs(Math.sin((e.location.lat + e.location.lng) * seed)) * 5) + base
        return val
      }

      const hospitalCount = nearbyResources.filter(r => r.type === 'hospital').length || getRegionCount(2, 123)
      const policeCount = nearbyResources.filter(r => r.type === 'police').length || getRegionCount(3, 456)
      const fireCount = nearbyResources.filter(r => r.type === 'fire_station').length || getRegionCount(1, 789)

      // DYNAMIC RESOURCE MARKERS: Render virtual resources around the SOS if it's new/isolated
      if (nearbyResources.length === 0) {
        const offsets = [
          { lat: 0.008, lng: 0.012, type: 'hospital', name: 'Nearby Medical Center' },
          { lat: -0.012, lng: -0.008, type: 'police', name: 'Zonal Police Hub' },
          { lat: 0.005, lng: -0.015, type: 'fire_station', name: 'Local Fire Unit' }
        ]

        offsets.forEach(off => {
          const rColor = RESOURCE_COLORS[off.type] || '#06FFF5'
          const rIcon = L.divIcon({
            className: '', iconSize: [24, 24], iconAnchor: [12, 12],
            html: `<div style="width:24px;height:24px;border-radius:6px;background:${rColor}15;border:1.5px solid ${rColor}60;display:flex;align-items:center;justify-content:center;font-size:12px;filter:drop-shadow(0 0 5px ${rColor}30);">${getResourceIcon(off.type)}</div>`,
          })
          const rMarker = L.marker([e.location.lat + off.lat, e.location.lng + off.lng], { icon: rIcon })
            .bindPopup(`<div style="color:${rColor};font-weight:700;font-size:12px;">${off.name} (Discovered)</div>`)
            .addTo(map)
          markersRef.current.push(rMarker)
        })
      }

      const icon = L.divIcon({
        className: '', iconSize: [32, 32], iconAnchor: [16, 16],
        html: `<div style="width:32px;height:32px;border-radius:8px;background:${color}22;border:2px solid ${color};display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 0 14px ${color}60;cursor:pointer;">${getEmergencyIcon(e.type)}</div>`,
      })

      const marker = L.marker([e.location.lat, e.location.lng], { icon })
        .bindPopup(`
          <div style="font-family:system-ui;padding:4px;min-width:220px;">
            <div style="color:${color};font-weight:700;font-size:13px;margin-bottom:6px;">${e.title}</div>
            <div style="color:rgba(255,255,255,0.65);font-size:12px;margin-bottom:8px;">${e.address}</div>
            <span style="background:${color}25;border:1px solid ${color}50;color:${color};padding:2px 8px;border-radius:20px;font-size:11px;font-weight:700;">${e.severity.toUpperCase()}</span>
            <span style="color:rgba(255,255,255,0.4);font-size:11px;margin-left:8px;">${e.respondersAssigned.length} responders</span>
            
            <div style="margin-top:12px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);">
              <div style="color:rgba(255,255,255,0.3);font-size:9px;font-weight:800;text-transform:uppercase;margin-bottom:6px;">Nearby Resources (5km)</div>
              <div style="display:flex;gap:8px;">
                <div style="flex:1;background:rgba(255,255,255,0.03);padding:6px;border-radius:8px;text-align:center;">
                  <div style="font-size:12px;">🏥</div>
                  <div style="color:white;font-weight:800;font-size:10px;">${hospitalCount}</div>
                </div>
                <div style="flex:1;background:rgba(255,255,255,0.03);padding:6px;border-radius:8px;text-align:center;">
                  <div style="font-size:12px;">🚓</div>
                  <div style="color:white;font-weight:800;font-size:10px;">${policeCount}</div>
                </div>
                <div style="flex:1;background:rgba(255,255,255,0.03);padding:6px;border-radius:8px;text-align:center;">
                  <div style="font-size:12px;">🚒</div>
                  <div style="color:white;font-weight:800;font-size:10px;">${fireCount}</div>
                </div>
              </div>
            </div>   </div>

            ${e.aiAnalysis ? `<div style="margin-top:10px;color:rgba(255,255,255,0.4);font-size:10px;">AI Risk Score: <b style="color:${color}">${e.aiAnalysis.riskScore}/100</b></div>` : ''}
          </div>`, { className: 'resqnet-popup', maxWidth: 280 })
        .addTo(map)

      markersRef.current.push(marker)
      circlesRef.current.push(circle)
    })

    // Resource markers
    mockMapResources
      .filter(r => {
        if (f === 'all') return true
        if (f === 'hospitals') return r.type === 'hospital'
        if (f === 'shelters') return r.type === 'shelter'
        if (f === 'fire_stations') return r.type === 'fire_station'
        if (f === 'police') return r.type === 'police'
        return true
      })
      .forEach(r => {
        const color = RESOURCE_COLORS[r.type] ?? '#06FFF5'
        const icon = L.divIcon({
          className: '', iconSize: [28, 28], iconAnchor: [14, 14],
          html: `<div style="width:28px;height:28px;border-radius:6px;background:${color}18;border:1.5px solid ${color}55;display:flex;align-items:center;justify-content:center;font-size:14px;cursor:pointer;">${getResourceIcon(r.type)}</div>`,
        })

        const marker = L.marker([r.location.lat, r.location.lng], { icon })
          .bindPopup(`
            <div style="font-family:system-ui;padding:4px;">
              <div style="color:${color};font-weight:700;font-size:13px;margin-bottom:4px;">${r.name}</div>
              <div style="color:rgba(255,255,255,0.55);font-size:12px;margin-bottom:6px;">${r.address}</div>
              ${r.phone ? `<div style="color:rgba(255,255,255,0.7);font-size:12px;">📞 ${r.phone}</div>` : ''}
              ${r.capacity ? `<div style="color:rgba(255,255,255,0.5);font-size:11px;margin-top:6px;">Capacity: ${r.currentOccupancy ?? 0} / ${r.capacity}</div>` : ''}
              <div style="margin-top:6px;"><span style="background:${r.isOperational ? '#00FF8820' : '#DC262620'};border:1px solid ${r.isOperational ? '#00FF8850' : '#DC262650'};color:${r.isOperational ? '#00FF88' : '#DC2626'};padding:2px 8px;border-radius:20px;font-size:10px;font-weight:700;">${r.isOperational ? '● OPERATIONAL' : '● OFFLINE'}</span></div>
            </div>`, { className: 'resqnet-popup', maxWidth: 250 })
          .addTo(map)

        markersRef.current.push(marker)
      })
  }, [emergencies])

  // Sync with SOS page reports
  useEffect(() => {
    const handleStorageChange = () => {
      const storedUpdate = localStorage.getItem('resqnet_alert_update')
      if (storedUpdate && parseInt(storedUpdate) > lastProcessedSOS.current) {
        lastProcessedSOS.current = parseInt(storedUpdate)

        const storedList = localStorage.getItem('resqnet_emergencies')
        if (storedList) {
          try {
            const parsed = JSON.parse(storedList)
            setEmergencies(parsed)

            // If there's a specific new SOS, fly to it
            const newSOSStr = localStorage.getItem('resqnet_new_sos')
            if (newSOSStr) {
              const newSOS = JSON.parse(newSOSStr)
              if (newSOS.location && mapRef.current) {
                mapRef.current.flyTo([newSOS.location.lat, newSOS.location.lng], 13, { animate: true, duration: 2 })
              }
            }
          } catch (e) { }
        }
      }
    }

    const interval = setInterval(handleStorageChange, 1000)
    window.addEventListener('storage', handleStorageChange)
    return () => {
      clearInterval(interval)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  useEffect(() => {
    if (mapRef.current || !containerRef.current) return

    let isMounted = true
    const init = async () => {
      if (mapRef.current || !containerRef.current) return

      // Inject Leaflet CSS
      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link')
        link.id = 'leaflet-css'
        link.rel = 'stylesheet'
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
        document.head.appendChild(link)
        await new Promise(r => setTimeout(r, 150))
      }

      const L = (await import('leaflet')).default
      LRef.current = L

      // Fix missing marker icons
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      if (!isMounted) return
      const map = L.map(containerRef.current!, {
        center: [28.6139, 77.2090],
        zoom: 11,
        zoomControl: false,
        preferCanvas: true,
      })

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> &copy; <a href="https://carto.com">CARTO</a>',
        subdomains: 'abcd', maxZoom: 20,
      }).addTo(map)

      L.control.zoom({ position: 'bottomright' }).addTo(map)
      mapRef.current = map

      setTimeout(() => { map.invalidateSize(); setLoaded(true) }, 100)
      setTimeout(() => map.invalidateSize(), 400)

      renderAll(L, map, 'all', emergencies)
    }

    init()

    const onResize = () => mapRef.current?.invalidateSize()
    window.addEventListener('resize', onResize)

    return () => {
      isMounted = false
      window.removeEventListener('resize', onResize)
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null }
    }
  }, [renderAll, emergencies])



  const handleFilter = (f: FilterType) => {
    setFilter(f)
  }

  const cancelEmergency = (id: string) => {
    const updated = emergencies.filter(e => e.id !== id)
    setEmergencies(updated)
    localStorage.setItem('resqnet_emergencies', JSON.stringify(updated))
    localStorage.setItem('resqnet_alert_update', Date.now().toString())
    if (mapRef.current && LRef.current) {
      renderAll(LRef.current, mapRef.current, filter, updated)
    }
  }

  useEffect(() => {
    if (mapRef.current && LRef.current) {
      renderAll(LRef.current, mapRef.current, filter, emergencies)
    }
  }, [emergencies, filter, renderAll])

  const flyTo = (lat: number, lng: number) => {
    if (!mapRef.current) return
    const latNum = typeof lat === 'string' ? parseFloat(lat) : lat
    const lngNum = typeof lng === 'string' ? parseFloat(lng) : lng
    if (isNaN(latNum) || isNaN(lngNum)) return
    mapRef.current.flyTo([latNum, lngNum], 15, { animate: true, duration: 1.5 })
  }

  const FILTERS: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All Assets' },
    { key: 'hospitals', label: 'Hospitals' },
    { key: 'shelters', label: 'Shelters' },
    { key: 'fire_stations', label: 'Fire Stations' },
    { key: 'police', label: 'Police Stations' },
  ]

  const activeEmergencies = emergencies // Show all incidents as requested

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Left Panel */}
      <div className="w-[272px] shrink-0 border-r border-white/5 bg-[#0a0f1c] flex flex-col overflow-hidden">
        <div className="p-4 border-b border-white/5 shrink-0">
          <h2 className="text-white font-semibold text-sm flex items-center gap-2 mb-4">
            <Navigation className="w-4 h-4 text-cyan-400" /> Map Controls
          </h2>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl mb-3 bg-white/5 border border-white/8">
            <Search className="w-3.5 h-3.5 text-white/30" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search location..."
              className="bg-transparent text-white text-xs outline-none placeholder-white/25 w-full" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map(f => (
              <button key={f.key} onClick={() => handleFilter(f.key)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all border ${filter === f.key
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-400'
                  : 'bg-white/5 border-white/10 text-white/45'
                  }`}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          <p className="text-white/35 text-[10px] font-bold tracking-widest uppercase mb-3">All Incident Reports</p>
          <div className="space-y-2">
            {activeEmergencies.map((e, i) => (
              <motion.div key={e.id}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                onClick={() => flyTo(e.location.lat, e.location.lng)}
                className={`p-3 rounded-xl border cursor-pointer transition-all hover:translate-x-1 ${e.severity === 'critical'
                  ? 'bg-red-500/10 border-red-500/20'
                  : 'bg-orange-500/10 border-orange-500/15'
                  }`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-base">{getEmergencyIcon(e.type)}</span>
                  <p className="text-white text-xs font-semibold leading-tight line-clamp-1">{e.title}</p>
                </div>
                <p className="text-white/40 text-[10px] line-clamp-1 mb-1.5">{e.address}</p>
                <div className="mt-3 pt-2 border-t border-white/5">
                  <button
                    onClick={(e_stop) => { e_stop.stopPropagation(); cancelEmergency(e.id) }}
                    className="w-full py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-red-500/20 transition-all">
                    <X className="w-3 h-3" /> CANCEL INCIDENT
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="p-3 px-4 border-t border-white/5 shrink-0">
          <div className="flex items-center justify-between text-[10px]">
            <span className="flex items-center gap-1.5 text-green-400">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />Live Feed Active
            </span>
            <span className="flex items-center gap-1 text-cyan-400">
              <Satellite className="w-3 h-3" />GPS Sync
            </span>
          </div>
        </div>
      </div>

      {/* Map area */}
      <div className="flex-1 relative overflow-hidden">
        {!loaded && (
          <div className="absolute inset-0 bg-[#0a0f1c] flex items-center justify-center z-10">
            <div className="text-center">
              <div className="w-12 h-12 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-white/40 text-sm">Loading map...</p>
            </div>
          </div>
        )}
        <div ref={containerRef} className="absolute inset-0 w-full h-full" />
        <div className="absolute top-4 right-4 z-[400] bg-[#0a0f1c]/90 border border-red-500/30 rounded-xl px-3 py-1.5">
          <span className="text-red-400 text-xs font-bold flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
            {activeEmergencies.length} Total Incidents
          </span>
        </div>
      </div>
    </div>
  )
}
