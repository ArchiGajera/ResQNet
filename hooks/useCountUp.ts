'use client'
import { useState, useEffect, useRef } from 'react'

export function useCountUp(target: number, duration = 2000, start = 0) {
  const [count, setCount]   = useState(start)
  const frameRef = useRef<number>()
  const startRef = useRef<number>()

  useEffect(() => {
    startRef.current = performance.now()

    const step = (now: number) => {
      const elapsed  = now - (startRef.current ?? now)
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(start + (target - start) * ease))
      if (progress < 1) frameRef.current = requestAnimationFrame(step)
    }

    frameRef.current = requestAnimationFrame(step)
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current) }
  }, [target, duration, start])

  return count
}
