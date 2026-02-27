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
    <Card className="glass-card lg:col-span-3 border-white/5 bg-black/40">
      <CardHeader className="pb-10 p-10">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <CardTitle className="text-3xl font-black font-headline uppercase italic tracking-tighter text-white">RESOURCE TELEMETRY</CardTitle>
            <CardDescription className="text-[10px] uppercase font-black tracking-[0.5em] text-muted-foreground opacity-60 italic">REAL-TIME BRIDGE SYNCHRONIZATION STREAM</CardDescription>
          </div>
          <div className="flex gap-10">
            <div className="flex items-center gap-3 group cursor-default">
              <div className="w-3 h-3 rounded-full bg-primary shadow-[0_0_12px_hsl(var(--primary))] transition-transform group-hover:scale-125" />
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white italic">CPU</span>
            </div>
            <div className="flex items-center gap-3 group cursor-default">
              <div className="w-3 h-3 rounded-full bg-secondary shadow-[0_0_12px_hsl(var(--secondary))] transition-transform group-hover:scale-125" />
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white italic">MEMORY</span>
            </div>
            <div className="flex items-center gap-3 group cursor-default">
              <div className="w-3 h-3 rounded-full bg-accent shadow-[0_0_12px_hsl(var(--accent))] transition-transform group-hover:scale-125" />
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white italic">GPU</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-10 pb-10">
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorMemory" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorGpu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
              <XAxis 
                dataKey="time" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: 'rgba(255,255,255,0.2)', fontSize: 11, fontWeight: 900}}
                minTickGap={40}
                className="font-mono"
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: 'rgba(255,255,255,0.2)', fontSize: 11, fontWeight: 900}}
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                className="font-mono"
              />
              <Tooltip 
                cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }}
                contentStyle={{ 
                  backgroundColor: '#000', 
                  borderColor: 'rgba(255,255,255,0.1)',
                  borderRadius: '16px',
                  color: 'white',
                  textTransform: 'uppercase',
                  fontSize: '11px',
                  fontWeight: '900',
                  boxShadow: '0 10px 40px -10px rgba(0,0,0,0.5)',
                  padding: '16px'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="cpu" 
                stroke="hsl(var(--primary))" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorCpu)" 
                isAnimationActive={false}
              />
              <Area 
                type="monotone" 
                dataKey="memory" 
                stroke="hsl(var(--secondary))" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorMemory)" 
                isAnimationActive={false}
              />
              <Area 
                type="monotone" 
                dataKey="gpu" 
                stroke="hsl(var(--accent))" 
                strokeWidth={3}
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
