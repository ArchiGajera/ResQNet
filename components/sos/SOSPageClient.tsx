'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Radio, MapPin, Shield, CheckCircle, Search, Loader2, X, Globe } from 'lucide-react'
import toast from 'react-hot-toast'
import { playAlertSound } from '@/lib/utils'
import { Emergency } from '@/types'
import { mockEmergencies } from '@/data/mockData'

type SOSState = 'idle' | 'confirming' | 'active'
type EmergencyType = 'medical' | 'fire' | 'accident' | 'violence' | 'flood' | 'other'

const EMERGENCY_TYPES: { key: EmergencyType; label: string; icon: string }[] = [
  { key: 'medical', label: 'Medical', icon: '🏥' },
  { key: 'fire', label: 'Fire', icon: '🔥' },
  { key: 'accident', label: 'Accident', icon: '🚗' },
  { key: 'violence', label: 'Violence', icon: '🚨' },
  { key: 'flood', label: 'Flood', icon: '🌊' },
  { key: 'other', label: 'Other', icon: '⚠️' },
]

const AI_SEVERITY_MAP: Record<EmergencyType, { level: string; color: string; actions: string[]; resources: string[] }> = {
  medical: { level: 'HIGH', color: '#DC2626', actions: ['Call 112 immediately', 'Keep patient conscious', 'Do not move if spinal injury suspected'], resources: ['Ambulance', 'Trauma Team'] },
  fire: { level: 'CRITICAL', color: '#DC2626', actions: ['Evacuate building NOW', 'Pull nearest fire alarm', 'Stay low, avoid smoke'], resources: ['Fire Engine x2', 'Ambulance'] },
  accident: { level: 'HIGH', color: '#f59e0b', actions: ['Do not move casualties', 'Secure the scene', 'Warn oncoming traffic'], resources: ['Ambulance', 'Police', 'Fire Engine'] },
  violence: { level: 'CRITICAL', color: '#DC2626', actions: ['Move to safety immediately', 'Do not confront attacker', 'Find cover'], resources: ['Police Armed Unit', 'Ambulance'] },
  flood: { level: 'HIGH', color: '#f59e0b', actions: ['Move to higher ground', 'Avoid floodwater', 'Do not drive through water'], resources: ['Rescue Boat', 'Helicopter'] },
  other: { level: 'MEDIUM', color: '#00D4FF', actions: ['Stay calm', 'Describe situation clearly', 'Follow responder instructions'], resources: ['Emergency Response Team'] },
}

export default function SOSPageClient() {
  const [sosState, setSosState] = useState<SOSState>('idle')
  const [selectedType, setSelectedType] = useState<EmergencyType>('accident')
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [eta] = useState(Math.floor(Math.random() * 8) + 4)
  const [responders] = useState(Math.floor(Math.random() * 6) + 3)
  const [countdown, setCountdown] = useState(3)
  const [showConfirm, setShowConfirm] = useState(false)
  const [street, setStreet] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [country, setCountry] = useState('India')
  const [analyzing, setAnalyzing] = useState(false)

  // Suggestions state
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const suggestionRef = useRef<HTMLDivElement>(null)

  const activateSOS = useCallback(() => {
    setShowConfirm(false)
    setSosState('active')
    const timeStr = new Date().toLocaleTimeString()
    toast.success(`🆘 SOS Activated (${timeStr}) — Responders Notified`, { 
      duration: 5000,
      icon: '✅',
      style: { borderRadius: '15px', background: '#0a0f1c', color: '#fff', border: '1px solid #00FF8840' }
    })

    let finalLoc = location
    if (!finalLoc) {
      // Fallback only if no location found AND no address provided
      if (!street) {
        finalLoc = { lat: 23.0225, lng: 72.5714 } // Ahmedabad
      } else {
        // If we have an address but no coords, it's a critical failure
        toast.error("Could not verify location coordinates. Please try a more specific address.")
        setShowConfirm(false)
        setCountdown(3)
        return
      }
    }

    const newEmergency = {
      id: `SOS-${Date.now()}`,
      type: selectedType,
      severity: AI_SEVERITY_MAP[selectedType]?.level.toLowerCase() || 'high',
      status: 'active' as const,
      title: `SOS: ${selectedType.toUpperCase()}`,
      description: `Emergency reported via SOS button. Location: ${street}, ${city}, ${state}, ${country}`,
      location: finalLoc,
      address: `${street}, ${city}, ${state}, ${country}`,
      city: city || 'Unknown City',
      reportedBy: 'user_live',
      respondersAssigned: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      aiAnalysis: {
        riskScore: 85,
        recommendedActions: AI_SEVERITY_MAP[selectedType]?.actions || [],
        resourcesNeeded: AI_SEVERITY_MAP[selectedType]?.resources || [],
        summary: 'Live SOS signal initiated. Immediate response required.',
        confidence: 0.95,
      }
    }

    const stored = localStorage.getItem('resqnet_emergencies')
    const currentList = stored ? JSON.parse(stored) : mockEmergencies
    const updatedList = [newEmergency, ...currentList]
    
    localStorage.setItem('resqnet_emergencies', JSON.stringify(updatedList))
    localStorage.setItem('resqnet_new_sos', JSON.stringify({ ...newEmergency, timestamp: Date.now() }))
    localStorage.setItem('resqnet_alert_update', Date.now().toString())
  }, [location, selectedType, street, city, state, country])

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (showConfirm && countdown > 0) {
      timer = setTimeout(() => setCountdown(c => c - 1), 1000)
    } else if (showConfirm && countdown === 0) {
      activateSOS()
    }
    return () => clearTimeout(timer)
  }, [showConfirm, countdown, activateSOS])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    if (!street || street.length < 3 || !showSuggestions) {
      setSuggestions([])
      return
    }

    const timer = setTimeout(async () => {
      setIsSearching(true)
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(street)}&addressdetails=1&countrycodes=in&limit=8`)
        const data = await res.json()
        setSuggestions(data)
      } catch (e) {
        console.error('Autocomplete error', e)
      } finally {
        setIsSearching(false)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [street, showSuggestions])

  const selectSuggestion = (s: any) => {
    const addr = s.address
    setStreet(s.display_name.split(',')[0] || street)
    setCity(addr.city || addr.town || addr.village || addr.suburb || addr.district || '')
    setState(addr.state || '')
    setCountry(addr.country || 'India')
    setLocation({ lat: parseFloat(s.lat), lng: parseFloat(s.lon) })
    setSuggestions([])
    setShowSuggestions(false)
    toast.success('Location locked', { icon: '🎯', style: { borderRadius: '15px', background: '#0a0f1c', color: '#fff' } })
  }

  const handleSOSPress = async () => {
    if (!street) {
      toast.error('Please enter the location')
      return
    }

    if (!location) {
      try {
        const cleanStreet = street.split(',')[0].trim()
        const fullAddr = [cleanStreet, city, state, 'India'].filter(Boolean).join(', ')
        
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullAddr)}&countrycodes=in&limit=1`)
        const data = await res.json()
        if (data && data[0]) {
          const newLoc = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
          setLocation(newLoc)
        } else {
          const res2 = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cleanStreet + ', India')}&countrycodes=in&limit=1`)
          const data2 = await res2.json()
          if (data2 && data2[0]) {
            const newLoc = { lat: parseFloat(data2[0].lat), lng: parseFloat(data2[0].lon) }
            setLocation(newLoc)
          }
        }
      } catch (e) {
        console.error('Final search error', e)
      } finally {
        setAnalyzing(false)
      }
    }

    playAlertSound('sos')
    setShowConfirm(true)
    setCountdown(3)
  }



  const deactivate = () => {
    setSosState('idle')
    setLocation(null)
    setStreet('')
    setCity('')
    setState('')
    setCountry('India')
    toast.success('SOS Signal Deactivated')
  }

  return (
    <div className="min-h-full flex items-start justify-center p-4 md:p-6 bg-[#050510] overflow-y-auto custom-scrollbar">

      <div className="w-full max-w-7xl">

        <AnimatePresence mode="wait">
          {sosState === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch h-full pb-6"
            >
              {/* Left Column: Emergency Type */}
              <div className="glass rounded-[2rem] p-6 md:p-8 border border-white/5 flex flex-col gap-6 shadow-3xl relative overflow-hidden group min-h-[400px]">
                <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 blur-[100px] -mr-32 -mt-32" />

                <div>
                  <h2 className="text-white text-2xl md:text-3xl font-bold mb-2 font-orbitron tracking-tight">Report</h2>
                  <p className="text-white/40 text-xs md:text-sm">Select situation type</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 flex-1">
                  {EMERGENCY_TYPES.map(t => (
                    <button
                      key={t.key}
                      onClick={() => setSelectedType(t.key)}
                      className={`relative group/btn p-3 md:p-4 rounded-[1.5rem] border transition-all duration-300 flex flex-col items-center justify-center gap-2 ${selectedType === t.key
                          ? 'bg-red-500/20 border-red-500/50 text-white shadow-[0_0_40px_rgba(220,38,38,0.25)]'
                          : 'bg-white/3 border-white/5 text-white/40 hover:bg-white/8 hover:text-white hover:border-white/20'
                        }`}
                    >
                      <div className="text-3xl md:text-4xl transition-transform group-hover/btn:scale-110 duration-300 relative z-10">{t.icon}</div>
                      <div className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] relative z-10">{t.label}</div>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-4 px-6 py-3 rounded-xl bg-white/3 border border-white/5 mt-auto">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_#ef4444]" />
                  <p className="text-white/50 text-[9px] font-bold tracking-[0.1em] uppercase">Emergency Dispatch Active</p>
                </div>
              </div>

              {/* Right Column: Location Details */}
              <div className="glass rounded-[2rem] p-6 md:p-8 border border-white/5 flex flex-col gap-6 shadow-3xl relative overflow-hidden min-h-[500px]">
                <div className="absolute top-0 left-0 w-64 h-64 bg-cyan-500/5 blur-[100px] -ml-32 -mt-32" />

                <div>
                  <h3 className="text-white text-2xl md:text-3xl font-bold mb-2 font-orbitron tracking-tight">Dispatch</h3>
                  <p className="text-white/40 text-xs md:text-sm">Where do you need responders?</p>
                </div>

                <div className="flex-1 flex flex-col gap-6 justify-between">
                  <div className="space-y-4 relative">
                    <div className="relative group/input" ref={suggestionRef}>
                      <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400" />
                      <input
                        value={street}
                        onFocus={() => setShowSuggestions(true)}
                        onChange={e => { setStreet(e.target.value); setShowSuggestions(true) }}
                        placeholder="Type Landmark"
                        className="w-full pl-12 pr-12 py-4 rounded-xl bg-white/5 border border-white/10 text-white text-base outline-none focus:border-cyan-500/50 transition-all placeholder:text-white/20"
                      />
                      <div className="absolute right-5 top-1/2 -translate-y-1/2 flex items-center gap-2">
                        {street && <button onClick={() => setStreet('')} aria-label="Clear location" title="Clear location"><X className="w-4 h-4 text-white/20 hover:text-white" /></button>}
                        {isSearching ? <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" /> : <Search className="w-4 h-4 text-white/20" />}
                      </div>

                      <AnimatePresence>
                        {showSuggestions && (street.length >= 3) && (
                          <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="absolute z-[100] left-0 right-0 mt-2 bg-[#0a0f1c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-2xl"
                          >
                            {isSearching && suggestions.length === 0 && (
                              <div className="p-6 text-center text-white/30 text-xs animate-pulse flex flex-col items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Searching India...
                              </div>
                            )}
                            {suggestions.map((s, idx) => (
                              <button
                                key={idx}
                                onClick={() => selectSuggestion(s)}
                                className="w-full text-left px-5 py-3 hover:bg-white/5 border-b border-white/5 last:border-0 transition-colors flex items-start gap-3 group"
                              >
                                <MapPin className="mt-1 w-3.5 h-3.5 text-cyan-500/50 group-hover:text-cyan-400" />
                                <div className="flex-1">
                                  <p className="text-white text-xs font-bold line-clamp-1">{s.display_name.split(',')[0]}</p>
                                  <p className="text-white/40 text-[9px] line-clamp-1 mt-0.5">{s.display_name.split(',').slice(1).join(',')}</p>
                                </div>
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[8px] uppercase font-black text-white/20 ml-2 tracking-widest">City</label>
                        <input value={city} onChange={e => setCity(e.target.value)} placeholder="City"
                          className="w-full px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs outline-none focus:border-cyan-500/50" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] uppercase font-black text-white/20 ml-2 tracking-widest">State</label>
                        <input value={state} onChange={e => setState(e.target.value)} placeholder="State"
                          className="w-full px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs outline-none focus:border-cyan-500/50" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8px] uppercase font-black text-white/20 ml-2 tracking-widest">Country</label>
                      <div className="relative">
                        <Globe className="absolute left-5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/20" />
                        <input value={country} onChange={e => setCountry(e.target.value)} placeholder="Country"
                          className="w-full pl-12 pr-5 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs outline-none focus:border-cyan-500/50" />
                      </div>
                    </div>
                  </div>

                  <div className="relative flex items-center justify-center pt-2 pb-2">
                    <div className="absolute w-[16rem] h-[16rem] rounded-full border border-red-500/5 animate-ping pointer-events-none" />
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleSOSPress}
                      className="relative w-40 h-40 rounded-full flex flex-col items-center justify-center text-white font-bold z-10 animate-sos-pulse group/sos"
                      style={{
                        background: 'radial-gradient(circle at 35% 35%, #ff4d4d, #DC2626 75%, #991b1b)',
                        boxShadow: '0 0 40px rgba(220,38,38,0.3)'
                      }}>
                      <Radio className="w-8 h-8 mb-1" />
                      <span className="font-orbitron text-4xl font-black tracking-tighter">SOS</span>
                      <span className="text-[8px] font-black opacity-60 tracking-[0.4em] uppercase mt-1">Broadcast</span>
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {sosState === 'active' && (
            <div className="flex justify-center w-full py-6">
              <motion.div key="active" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-6 w-full max-w-lg glass p-8 md:p-10 rounded-[2.5rem] border border-green-500/20 shadow-2xl">
                <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 2 }}
                  className="w-24 h-24 rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center shadow-[0_0_50px_rgba(34,197,94,0.3)]">
                  <CheckCircle className="w-12 h-12 text-green-400" />
                </motion.div>
                <div className="text-center space-y-2">
                  <h2 className="text-white text-2xl md:text-3xl font-bold font-orbitron tracking-tight text-center uppercase">SOS Active</h2>
                  <p className="text-white/60 text-sm md:text-base leading-relaxed text-center">Dispatched to:<br />
                    <span className="text-red-400 font-bold">{street}, {city}</span>
                  </p>
                </div>
                <div className="w-full glass rounded-2xl p-5 md:p-6 border border-green-500/20 bg-green-500/5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center shadow-inner">
                    <Radio className="w-6 h-6 text-green-400 animate-pulse" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-base md:text-lg">Responders Live</p>
                    <p className="text-green-400 text-[10px] md:text-xs font-medium uppercase tracking-widest">ETA: {eta} minutes</p>
                  </div>
                </div>
                <button onClick={deactivate} className="w-full py-4 rounded-xl font-black text-white text-sm tracking-widest uppercase transition-all hover:brightness-110 active:scale-[0.98] bg-gradient-to-br from-red-600 to-red-800 shadow-[0_8px_30px_rgba(220,38,38,0.3)]">
                  Terminate Alert
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-2xl z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ scale: 0.8, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.8 }}
              className="glass rounded-[2rem] p-8 md:p-10 border border-red-500/30 max-w-sm w-full text-center">
              <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-6">
                <Radio className="w-8 h-8 text-red-400 animate-pulse" />
              </div>
              <h3 className="text-white text-2xl font-bold mb-2 font-orbitron uppercase">Confirm</h3>
              <p className="text-white/50 text-xs mb-8 leading-relaxed">Broadcast in <span className="text-red-400 font-black text-xl mx-1">{countdown}</span>s.</p>
              <div className="flex flex-col gap-3">
                <button onClick={activateSOS} className="w-full py-4 rounded-xl font-black text-white text-sm tracking-widest uppercase bg-gradient-to-br from-red-600 to-red-700">Confirm SOS</button>
                <button onClick={() => { setShowConfirm(false); setCountdown(3) }}
                  className="w-full py-3 rounded-xl border border-white/10 text-white/30 font-bold text-[10px] uppercase">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
