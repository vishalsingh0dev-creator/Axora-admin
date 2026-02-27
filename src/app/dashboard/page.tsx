"use client"

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts'
import { Server, Users, DollarSign, Activity, Cpu, HardDrive, ShieldCheck, Zap } from 'lucide-react'

// Custom components to match the specific look
const GaugeWidget = ({ value, label, color }: { value: number, label: string, color: string }) => {
  const data = [
    { value: value },
    { value: 100 - value }
  ]
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-20 overflow-hidden">
        <ResponsiveContainer width="100%" height="200%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              startAngle={180}
              endAngle={0}
              innerRadius={55}
              outerRadius={75}
              paddingAngle={0}
              dataKey="value"
              stroke="none"
            >
              <Cell fill={color} />
              <Cell fill="rgba(255,255,255,0.05)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute bottom-0 left-0 right-0 flex justify-center items-end h-full">
           <span className="text-2xl font-black mb-1">{value}%</span>
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground font-bold text-center uppercase tracking-widest mt-2">{label}</p>
      <p className="text-[8px] text-muted-foreground/50 text-center uppercase tracking-tighter mt-1">Live Telemetry</p>
    </div>
  )
}

const AreaMiniChart = ({ color, data, title, value }: any) => (
  <Card className="glass-card overflow-hidden">
    <CardContent className="p-4">
      <div className="flex justify-between items-start mb-2">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{title}</span>
        <span className="text-[8px] text-muted-foreground opacity-50">{value}</span>
      </div>
      <div className="h-24 -mx-4 -mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`grad-${title}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.4}/>
                <stop offset="95%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area 
              type="monotone" 
              dataKey="val" 
              stroke={color} 
              strokeWidth={2}
              fillOpacity={1} 
              fill={`url(#grad-${title})`} 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </CardContent>
  </Card>
)

export default function DashboardPage() {
  const miniData = [
    { val: 20 }, { val: 40 }, { val: 35 }, { val: 60 }, { val: 55 }, { val: 80 }, { val: 70 }
  ]

  const barData = [
    { name: 'Mon', a: 40, b: 30, c: 20 },
    { name: 'Tue', a: 30, b: 20, c: 10 },
    { name: 'Wed', a: 60, b: 40, c: 30 },
    { name: 'Thu', a: 20, b: 15, c: 25 },
    { name: 'Fri', a: 80, b: 60, c: 40 },
  ]

  const growthData = [
    { x: 0, y: 10 }, { x: 5, y: 25 }, { x: 10, y: 40 }, { x: 15, y: 55 }, { x: 20, y: 80 }, { x: 25, y: 95 }
  ]

  const multiLineData = [
    { x: 0, v1: 30, v2: 40 },
    { x: 5, v1: 50, v2: 60 },
    { x: 10, v1: 40, v2: 30 },
    { x: 15, v1: 60, v2: 70 },
    { x: 20, v1: 50, v2: 40 },
    { x: 25, v1: 80, v2: 90 },
  ]

  return (
    <div className="grid grid-cols-12 gap-8 max-w-[1600px] mx-auto pb-8">
      
      {/* Top 3 Cards Row */}
      <div className="col-span-12 grid grid-cols-3 gap-8">
        {[
          { icon: Users, label: 'Active User Base', value: '14,282' },
          { icon: Server, label: 'Fleet Capacity', value: '128 Nodes' },
          { icon: DollarSign, label: 'Monthly Revenue', value: '$84.5k' }
        ].map((item, i) => (
          <Card key={i} className="glass-card bg-card/60 border-white/10 hover:border-primary/50 transition-colors group">
            <CardContent className="p-6 flex items-center justify-between">
               <div className="flex items-center gap-5">
                 <div className="p-3 rounded-2xl bg-white/5 text-muted-foreground group-hover:text-primary transition-colors">
                    <item.icon className="w-6 h-6" />
                 </div>
                 <div>
                    <p className="text-xs font-bold text-muted-foreground group-hover:text-foreground transition-colors uppercase tracking-widest">{item.label}</p>
                    <p className="text-[10px] text-muted-foreground opacity-50 font-medium">Real-time stats</p>
                 </div>
               </div>
               <Badge className="bg-primary/20 text-primary border-none rounded-lg px-3 py-1 text-xs font-black">{item.value}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid Area */}
      <div className="col-span-12 grid grid-cols-3 gap-8">
        
        {/* Left Column: Gauges & Area Charts */}
        <div className="col-span-1 space-y-8">
          <Card className="glass-card p-8">
             <div className="flex justify-around items-center">
                <GaugeWidget value={42} label="CPU CLUSTER" color="hsl(var(--primary))" />
                <GaugeWidget value={76} label="RAM BUFFER" color="hsl(var(--accent))" />
             </div>
          </Card>

          <div className="grid grid-cols-1 gap-8">
            <AreaMiniChart title="NETWORK INGRESS" color="#00d2ff" data={miniData} value="1.2 Gbps" />
            <AreaMiniChart title="DISK THROUGHPUT" color="#ff007a" data={miniData} value="840 MB/s" />
          </div>
        </div>

        {/* Center Column: Switches & Large Chart */}
        <div className="col-span-1 space-y-8">
          <Card className="glass-card p-6 space-y-6">
            {[
              { label: 'SENTINEL FIREWALL', status: true, icon: ShieldCheck },
              { label: 'AUTO-SCALE ENGINE', status: false, icon: Zap },
              { label: 'MAINTENANCE MODE', status: false, icon: Activity }
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${item.status ? 'bg-secondary animate-pulse glow-secondary' : 'bg-white/20'}`} />
                  <span className="text-[10px] font-black tracking-widest uppercase">{item.label}</span>
                </div>
                <Switch checked={item.status} className="data-[state=checked]:bg-secondary" />
              </div>
            ))}
          </Card>

          <Card className="glass-card p-6 h-[300px] flex flex-col">
            <div className="flex justify-between items-center mb-4 px-2">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Active Connection Growth</span>
            </div>
            <div className="flex-1 -mx-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthData}>
                  <defs>
                    <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="x" hide />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: 'rgba(255,255,255,0.3)', fontSize: 10}} />
                  <Area 
                    type="monotone" 
                    dataKey="y" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3} 
                    fill="url(#growthGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Right Column: Bars, Lines & Progress */}
        <div className="col-span-1 space-y-8">
          <Card className="glass-card p-6 h-[220px]">
             <div className="h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <Bar dataKey="a" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="b" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="c" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
             </div>
             <div className="flex justify-around mt-4">
                <div className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-tighter">
                   <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                   <span>Enterprise - 42%</span>
                </div>
                <div className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-tighter">
                   <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                   <span>Pro Fleet - 31%</span>
                </div>
                <div className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-tighter">
                   <div className="w-1.5 h-1.5 rounded-full bg-secondary" />
                   <span>Basic - 27%</span>
                </div>
             </div>
          </Card>

          <div className="space-y-6 px-4">
            {[
              { val: 88, color: 'bg-primary', label: 'Storage Cluster A' },
              { val: 64, color: 'bg-accent', label: 'Backup Integrity' }
            ].map((p, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                   <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{p.label}</span>
                   <span className="text-sm font-bold">{p.val}%</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                   <div className={`h-full ${p.color} transition-all duration-1000`} style={{ width: `${p.val}%` }} />
                </div>
              </div>
            ))}
          </div>

          <Card className="glass-card p-6 h-[250px] relative">
            <div className="absolute top-4 left-1/2 -translate-x-1/2 text-center">
               <span className="text-2xl font-black text-primary">84.2ms</span>
               <p className="text-[8px] text-muted-foreground uppercase tracking-widest font-bold">AVG Latency</p>
            </div>
            <div className="h-full pt-8 -mx-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={multiLineData}>
                  <Line 
                    type="basis" 
                    dataKey="v1" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2} 
                    dot={{ fill: 'hsl(var(--primary))', r: 4, strokeWidth: 0 }}
                  />
                  <Line 
                    type="basis" 
                    dataKey="v2" 
                    stroke="rgba(255,255,255,0.2)" 
                    strokeWidth={1} 
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

      </div>
    </div>
  )
}
