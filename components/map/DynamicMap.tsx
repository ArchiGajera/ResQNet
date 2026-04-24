'use client'
import dynamic from 'next/dynamic'
import { Loader2 } from 'lucide-react'

// Leaflet MUST be loaded client-side only — it accesses window/document
const MapPageClient = dynamic(
  () => import('./MapPageClient'),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center bg-[#0a0f1c]">
        <div className="text-center">
          <div className="relative mb-4">
            <div className="w-16 h-16 rounded-full border-2 border-cyan-500/20 animate-ping absolute inset-0 mx-auto" />
            <div className="w-12 h-12 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin mx-auto" />
          </div>
          <p className="text-white/40 text-sm font-mono mt-4">Loading tactical map...</p>
          <p className="text-white/20 text-xs mt-1">Acquiring satellite signal</p>
        </div>
      </div>
    ),
  }
)

export default MapPageClient
