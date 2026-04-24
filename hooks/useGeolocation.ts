'use client'
import { useState, useEffect } from 'react'

interface LocationState {
  lat: number | null
  lng: number | null
  accuracy: number | null
  error: string | null
  loading: boolean
}

export function useGeolocation(watch = false) {
  const [location, setLocation] = useState<LocationState>({
    lat: null, lng: null, accuracy: null, error: null, loading: true,
  })

  useEffect(() => {
    if (!navigator?.geolocation) {
      setLocation(l => ({ ...l, loading: false, error: 'Geolocation not supported' }))
      return
    }

    const onSuccess = (pos: GeolocationPosition) => {
      setLocation({
        lat:      pos.coords.latitude,
        lng:      pos.coords.longitude,
        accuracy: pos.coords.accuracy,
        error:    null,
        loading:  false,
      })
    }

    const onError = (err: GeolocationPositionError) => {
      setLocation(l => ({
        ...l,
        loading: false,
        // Fallback to Delhi center if no permission
        lat: 28.6139,
        lng: 77.2090,
        error: err.message,
      }))
    }

    const opts: PositionOptions = { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }

    if (watch) {
      const id = navigator.geolocation.watchPosition(onSuccess, onError, opts)
      return () => navigator.geolocation.clearWatch(id)
    } else {
      navigator.geolocation.getCurrentPosition(onSuccess, onError, opts)
    }
  }, [watch])

  return location
}
