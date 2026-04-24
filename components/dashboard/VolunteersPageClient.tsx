'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Star, MapPin, ChevronRight, Users, Zap, CheckCircle, X } from 'lucide-react'
import { mockVolunteers } from '@/data/mockData'
import { getResponderTypeIcon, getStatusColor } from '@/lib/utils'
import toast from 'react-hot-toast'
import type { Volunteer } from '@/types'

type StatusFilter = 'all' | 'available' | 'on_mission'

const ALL_VOLUNTEERS: Volunteer[] = [
  ...mockVolunteers,
  {
    id: 'V011', userId: 'u011', name: 'Aisha Rahman', type: 'paramedic', status: 'on_mission',
    location: { lat: 28.614, lng: 77.210 }, skills: ['First Aid', 'CPR', 'Trauma Care'],
    missionsCompleted: 47, rating: 4.9, phone: '+91-99887-76655', assignedMission: 'E001',
  },
  {
    id: 'V012', userId: 'u012', name: 'David Park', type: 'rescue', status: 'available',
    location: { lat: 28.620, lng: 77.215 }, skills: ['SAR', 'Rappelling', 'Navigation'],
    missionsCompleted: 62, rating: 4.8, phone: '+91-88776-65544',
  },
  {
    id: 'V013', userId: 'u013', name: 'Maria Garcia', type: 'volunteer', status: 'on_mission',
    location: { lat: 28.629, lng: 77.218 }, skills: ['Radio Ops', 'Translation', 'Logistics'],
    missionsCompleted: 35, rating: 4.7, phone: '+91-77665-54433', assignedMission: 'E002',
  },
  {
    id: 'V014', userId: 'u014', name: 'James Wilson', type: 'firefighter', status: 'available',
    location: { lat: 28.610, lng: 77.225 }, skills: ['Firefighting', 'Hazmat', 'Mechanical'],
    missionsCompleted: 89, rating: 4.9, phone: '+91-66554-43322',
  },
  {
    id: 'V015', userId: 'u015', name: 'Elena Kowalski', type: 'paramedic', status: 'on_mission',
    location: { lat: 28.618, lng: 77.222 }, skills: ['Emergency Medicine', 'Pediatrics'],
    missionsCompleted: 54, rating: 4.85, phone: '+91-55443-32211', assignedMission: 'E003',
  },
  {
    id: 'V016', userId: 'u016', name: 'Ravi Sharma', type: 'rescue', status: 'available',
    location: { lat: 28.625, lng: 77.208 }, skills: ['Water Rescue', 'USAR', 'First Aid'],
    missionsCompleted: 31, rating: 4.75, phone: '+91-44332-21100',
  },
]

const TYPE_COLORS: Record<string, string> = {
  volunteer:   '#06FFF5',
}

const TYPE_TEXT_COLORS: Record<string, string> = {
  paramedic:   'text-cyan-400',
  firefighter: 'text-amber-500',
  police:      'text-purple-500',
  rescue:      'text-emerald-400',
  volunteer:   'text-teal-400',
}

const TYPE_BG_CLASSES: Record<string, string> = {
  paramedic:   'bg-cyan-500/10 border-cyan-500/30',
  firefighter: 'bg-amber-500/10 border-amber-500/30',
  police:      'bg-purple-500/10 border-purple-500/30',
  rescue:      'bg-emerald-500/10 border-emerald-500/30',
  volunteer:   'bg-teal-500/10 border-teal-500/30',
}

export default function VolunteersPageClient() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [selected, setSelected] = useState<Volunteer | null>(null)
  const [dispatching, setDispatching] = useState(false)
  
  // Volunteer Registration State
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [newSkills, setNewSkills] = useState('')
  
  const [allVolunteers, setAllVolunteers] = useState<Volunteer[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('resqnet_vols_extended')
      return stored ? JSON.parse(stored) : ALL_VOLUNTEERS
    }
    return ALL_VOLUNTEERS
  })

  const filtered = allVolunteers.filter(v => {
    const matchSearch = !search ||
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.type.toLowerCase().includes(search.toLowerCase()) ||
      v.skills.some(s => s.toLowerCase().includes(search.toLowerCase()))
    const matchFilter = filter === 'all' || v.status === filter
    return matchSearch && matchFilter
  })

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) {
       toast.error('Please enter your name')
       return
    }

    const newVol: Volunteer = {
      id: `V${Date.now()}`,
      userId: `u${Date.now()}`,
      name: newName,
      type: 'volunteer',
      status: 'available',
      location: { lat: 28.6139, lng: 77.2090 },
      skills: newSkills.split(',').map(s => s.trim()).filter(Boolean),
      missionsCompleted: 0,
      rating: 2.0,
      phone: '+91-XXXXX-XXXXX'
    }

    const updated = [newVol, ...allVolunteers]
    setAllVolunteers(updated)
    localStorage.setItem('resqnet_vols_extended', JSON.stringify(updated))
    
    setShowJoinModal(false)
    setNewName('')
    setNewSkills('')
    toast.success('Welcome to the ResQNet Team!', { icon: '👋', style: { borderRadius: '15px', background: '#0a0f1c', color: '#fff', border: '1px solid rgba(0,255,136,0.2)' } })
  }

  const handleDispatch = async (vol: Volunteer) => {
    setDispatching(true)
    await new Promise(r => setTimeout(r, 1500))
    setDispatching(false)
    toast.success(`${vol.name} dispatched to active incident`)
    setSelected(null)
  }

  const initials = (name: string) => name.split(' ').map(n => n[0]).join('')

  const stats = {
    total:     allVolunteers.length,
    available: allVolunteers.filter(v => v.status === 'available').length,
    deployed:  allVolunteers.filter(v => v.status === 'on_mission').length,
  }

  return (
    <div className="page-scroll">
      <div className="p-4 md:p-6 space-y-6">

        {/* ── Stats bar ─────────────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Volunteers', value: stats.total,     colorClass: 'text-cyan-400' },
            { label: 'Available',        value: stats.available, colorClass: 'text-emerald-400' },
            { label: 'On Mission',       value: stats.deployed,  colorClass: 'text-amber-500' },
          ].map((s, i) => (
            <div key={i} className="glass rounded-xl p-4 border border-white/5 text-center">
              <div className={`text-2xl font-bold font-orbitron ${s.colorClass}`}>{s.value}</div>
              <p className="text-white/50 text-xs mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* ── Search + Filter + Join ────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px] flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 focus-within:border-cyan-500/30">
            <Search className="w-4 h-4 text-white/30 flex-shrink-0" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, role, or skill..."
              className="bg-transparent text-white text-sm outline-none placeholder-white/30 w-full" />
          </div>

          <div className="flex gap-2">
            {(['all', 'available', 'on_mission'] as StatusFilter[]).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all capitalize ${
                  filter === f
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    : 'bg-white/5 text-white/50 border border-white/10 hover:text-white hover:bg-white/10'
                }`}>
                {f === 'on_mission' ? 'On Mission' : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <button 
            onClick={() => setShowJoinModal(true)}
            className="px-6 py-2.5 rounded-2xl text-sm font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98] bg-gradient-to-r from-emerald-500 to-teal-600 shadow-[0_8px_25px_rgba(16,185,129,0.3)]">
            <span className="flex items-center gap-2 uppercase tracking-wider"><Users className="w-4 h-4" /> Join as Volunteer</span>
          </button>
        </div>

        {/* ── Volunteer Grid ─────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <AnimatePresence>
            {filtered.map((vol, i) => {
              const typeColor = TYPE_COLORS[vol.type] ?? '#00D4FF'
              const isDeployed = vol.status === 'on_mission'

              return (
                <motion.div key={vol.id}
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.05 }}
                  onClick={() => setSelected(vol)}
                  className="glass rounded-[2rem] p-6 border border-white/5 hover:border-cyan-500/30 cursor-pointer transition-all duration-300 hover:-translate-y-1.5 group relative overflow-hidden">
                  
                  <div className="absolute top-0 right-0 w-24 h-24 bg-white/2 blur-2xl -mr-12 -mt-12 group-hover:bg-cyan-500/10 transition-colors" />

                  {/* Status badge */}
                  <div className={`absolute top-4 right-4 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${
                    isDeployed ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                  }`}>
                    {isDeployed ? 'Deployed' : 'Ready'}
                  </div>

                  {/* Avatar */}
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-5 border ${TYPE_BG_CLASSES[vol.type] || 'bg-cyan-500/10 border-cyan-500/30'}`}>
                    {initials(vol.name)}
                  </div>

                  {/* Name + role */}
                  <h3 className="text-white font-bold text-lg mb-1 leading-tight">{vol.name}</h3>
                  <p className={`text-xs font-bold uppercase tracking-widest mb-4 transition-colors ${TYPE_TEXT_COLORS[vol.type] || 'text-cyan-400'}`}>
                    {vol.type === 'volunteer' ? 'Field Responder' : vol.type}
                  </p>

                  <div className="flex items-center gap-1.5 mb-4 px-3 py-1.5 rounded-xl bg-white/5 w-fit border border-white/5">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-white text-xs font-black">{vol.rating}</span>
                    <span className="text-white/30 text-[10px] uppercase font-bold tracking-tighter">({vol.missionsCompleted} Exp)</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-6 min-h-[48px]">
                    {vol.skills.slice(0, 3).map((s, j) => (
                      <span key={j} className="text-[9px] px-2.5 py-1 rounded-lg bg-white/3 text-white/50 border border-white/5 font-medium uppercase tracking-tighter hover:text-white transition-colors">
                        {s}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div className="flex items-center gap-1.5 text-white/30 text-[10px] font-bold tracking-tight">
                      <MapPin className="w-3 h-3 text-cyan-500/40" />
                      <span>{vol.location.lat.toFixed(3)}, {vol.location.lng.toFixed(3)}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        {/* ── Detail Modal ─────────────────────────────────────────── */}
        <AnimatePresence>
          {selected && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-md"
              onClick={() => setSelected(null)}>
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
                onClick={e => e.stopPropagation()}
                className="glass rounded-[3rem] p-10 border border-cyan-500/20 max-w-lg w-full relative overflow-hidden">
                
                <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-[100px] -mr-32 -mt-32" />

                <div className="flex items-start justify-between mb-10">
                  <div className="flex items-center gap-6">
                    <div className={`w-20 h-20 rounded-[1.5rem] flex items-center justify-center text-white font-bold text-3xl border-2 ${TYPE_BG_CLASSES[selected.type] || 'bg-cyan-500/10 border-cyan-500/40'}`}>
                      {initials(selected.name)}
                    </div>
                    <div>
                      <h3 className="text-white text-3xl font-bold font-orbitron tracking-tight mb-1">{selected.name}</h3>
                      <p className="capitalize text-cyan-400 font-black tracking-[0.2em] text-xs">{selected.type.toUpperCase()}</p>
                    </div>
                  </div>
                  <button onClick={() => setSelected(null)} className="p-3 hover:bg-white/5 rounded-2xl transition-all" aria-label="Close">
                    <X className="w-6 h-6 text-white/30" />
                  </button>
                </div>

                <div className="space-y-8">
                  <div className="grid grid-cols-3 gap-5">
                    <div className="glass rounded-2xl p-5 border border-white/5 bg-white/2 text-center">
                      <p className="text-white text-2xl font-black font-orbitron">{selected.missionsCompleted}</p>
                      <p className="text-white/40 text-[9px] uppercase font-bold tracking-widest mt-1">Missions</p>
                    </div>
                    <div className="glass rounded-2xl p-5 border border-white/5 bg-white/2 text-center">
                      <p className="text-white text-2xl font-black font-orbitron">{selected.rating}</p>
                      <p className="text-white/40 text-[9px] uppercase font-bold tracking-widest mt-1">Rating</p>
                    </div>
                    <div className="glass rounded-2xl p-5 border border-white/5 bg-white/2 text-center">
                      <p className={`text-xs font-black mt-2 tracking-tighter ${selected.status === 'available' ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {selected.status === 'available' ? 'OPERATIONAL' : 'ACTIVE DUTY'}
                      </p>
                      <p className="text-white/40 text-[9px] uppercase font-bold tracking-widest mt-1">Status</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em] mb-4 ml-1">Specialized Proficiencies</h4>
                    <div className="flex flex-wrap gap-2.5">
                      {selected.skills.map((s, i) => (
                        <span key={i} className="text-[11px] px-4 py-2 rounded-2xl bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-bold uppercase tracking-wide">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-white/50 text-xs py-5 border-y border-white/5">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                       <MapPin className="w-5 h-5 text-cyan-500" />
                    </div>
                    <div>
                      <p className="text-white/30 font-bold uppercase tracking-tighter text-[9px]">Last Known Coordinates</p>
                      <p className="text-white text-sm font-medium">{selected.location.lat.toFixed(5)}° N, {selected.location.lng.toFixed(5)}° E</p>
                    </div>
                  </div>

                  {selected.status === 'available' && (
                    <button onClick={() => handleDispatch(selected)} disabled={dispatching}
                      className="w-full py-5 rounded-[1.5rem] font-black text-white text-base tracking-[0.2em] transition-all disabled:opacity-60 flex items-center justify-center gap-3 active:scale-[0.98] bg-gradient-to-br from-sky-500 to-blue-600 shadow-xl hover:shadow-cyan-500/20">
                      {dispatching ? (
                        <><div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" /> DISPATCHING UNIT</>
                      ) : (
                        <><Zap className="w-5 h-5 fill-white" /> CONFIRM DISPATCH</>
                      )}
                    </button>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Join Modal ─────────────────────────────────────────── */}
        <AnimatePresence>
          {showJoinModal && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/85 z-[110] flex items-center justify-center p-4 backdrop-blur-xl">
              <motion.div initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
                className="glass rounded-[3.5rem] p-12 border border-emerald-500/20 max-w-lg w-full relative overflow-hidden shadow-3xl">
                <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 blur-[100px] -mr-40 -mt-40" />
                
                <div className="mb-10 text-center">
                  <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/30">
                    <Users className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h3 className="text-white text-4xl font-black mb-2 font-orbitron tracking-tight">Join ResQNet</h3>
                  <p className="text-white/40 text-sm font-medium">Add yourself to the rapid response network</p>
                </div>

                <form onSubmit={handleJoin} className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-white/50 text-[10px] font-black uppercase tracking-[0.3em] ml-2">Operator Name</label>
                    <input autoFocus value={newName} onChange={e=>setNewName(e.target.value)}
                      placeholder="Enter full legal name"
                      className="w-full px-8 py-5 rounded-3xl bg-white/5 border border-white/10 text-white text-lg outline-none focus:border-emerald-500/50 focus:bg-white/8 transition-all placeholder:text-white/20" />
                  </div>

                  <div className="space-y-3">
                    <label className="text-white/50 text-[10px] font-black uppercase tracking-[0.3em] ml-2">Specialist Skills</label>
                    <input value={newSkills} onChange={e=>setNewSkills(e.target.value)}
                      placeholder="e.g. Paramedic, Diver, SAR, Drone Pilot"
                      className="w-full px-8 py-5 rounded-3xl bg-white/5 border border-white/10 text-white text-lg outline-none focus:border-emerald-500/50 focus:bg-white/8 transition-all placeholder:text-white/20" />
                    <p className="text-white/20 text-[10px] ml-2 tracking-wide font-medium">Use commas to list multiple proficiencies</p>
                  </div>

                  <div className="flex gap-5 pt-4">
                    <button type="button" onClick={()=>setShowJoinModal(false)}
                      className="flex-1 py-5 rounded-[1.5rem] border-2 border-white/10 text-white/40 font-black uppercase tracking-[0.2em] hover:text-white hover:bg-white/5 transition-all text-xs">
                      Abort
                    </button>
                    <button type="submit"
                      className="flex-1 py-5 rounded-[1.5rem] font-black text-white text-base tracking-[0.2em] transition-all shadow-2xl active:scale-[0.98] bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20">
                      REGISTER
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  )
}
