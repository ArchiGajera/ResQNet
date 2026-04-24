'use client'
import { useState, useEffect } from 'react'

export function useRealTimeClock() {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  return {
    time,
    timeString:     time.toLocaleTimeString('en-GB'),
    dateString:     time.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }),
    utcString:      time.toUTCString().slice(0, 25),
    iso:            time.toISOString(),
  }
}
