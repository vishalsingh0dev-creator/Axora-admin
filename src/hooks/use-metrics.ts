
"use client"

import { useState, useEffect } from 'react'

export interface MetricData {
  time: string
  cpu: number
  ram: number
  gpu: number
}

export function useMetrics() {
  const [metrics, setMetrics] = useState<MetricData[]>([])
  const [current, setCurrent] = useState<MetricData | null>(null)

  useEffect(() => {
    const generateData = () => {
      const now = new Date()
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      
      const newPoint: MetricData = {
        time: timeStr,
        cpu: Math.floor(Math.random() * 40) + 20, // 20-60%
        ram: Math.floor(Math.random() * 30) + 40, // 40-70%
        gpu: Math.floor(Math.random() * 50) + 10, // 10-60%
      }

      setMetrics(prev => {
        const updated = [...prev, newPoint]
        return updated.slice(-20) // Keep last 20 points
      })
      setCurrent(newPoint)
    }

    // Initial data
    for (let i = 0; i < 20; i++) {
       // Just pre-fill with some silence if needed or let it grow
    }
    
    const interval = setInterval(generateData, 2000)
    return () => clearInterval(interval)
  }, [])

  return { metrics, current }
}
