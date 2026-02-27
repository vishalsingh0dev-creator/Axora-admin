
"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { MetricData } from '@/hooks/use-metrics'

interface LiveMetricsProps {
  data: MetricData[]
}

export function LiveMetrics({ data }: LiveMetricsProps) {
  return (
    <Card className="glass-card lg:col-span-3 border-white/5">
      <CardHeader className="pb-8">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-black font-headline uppercase italic tracking-tighter">RESOURCE TELEMETRY</CardTitle>
            <CardDescription className="text-[10px] uppercase font-black tracking-[0.3em] text-muted-foreground">REAL-TIME BRIDGE SYNCHRONIZATION</CardDescription>
          </div>
          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-primary glow-primary" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white">CPU</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-secondary shadow-[0_0_10px_hsl(var(--secondary))]" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white">MEMORY</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-accent shadow-[0_0_10px_hsl(var(--accent))]" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white">GPU</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorMemory" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorGpu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
              <XAxis 
                dataKey="time" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: 'rgba(255,255,255,0.2)', fontSize: 10, fontWeight: 900}}
                minTickGap={30}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: 'rgba(255,255,255,0.2)', fontSize: 10, fontWeight: 900}}
                domain={[0, 100]}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#000', 
                  borderColor: 'rgba(255,255,255,0.1)',
                  borderRadius: '16px',
                  color: 'white',
                  textTransform: 'uppercase',
                  fontSize: '10px',
                  fontWeight: '900'
                }}
              />
              <Area 
                type="stepAfter" 
                dataKey="cpu" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorCpu)" 
                isAnimationActive={false}
              />
              <Area 
                type="stepAfter" 
                dataKey="memory" 
                stroke="hsl(var(--secondary))" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorMemory)" 
                isAnimationActive={false}
              />
              <Area 
                type="stepAfter" 
                dataKey="gpu" 
                stroke="hsl(var(--accent))" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorGpu)" 
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
