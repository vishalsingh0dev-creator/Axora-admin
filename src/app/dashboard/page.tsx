
"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts'
import { 
  Server, 
  Users, 
  DollarSign, 
  Activity, 
  Cpu, 
  PlusCircle, 
  ShieldCheck, 
  Zap,
  Loader2,
  Layers
} from 'lucide-react'
import { useCollection, useDoc, useFirestore, useMemoFirebase, addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase'
import { collection, query, orderBy, limit, serverTimestamp, doc } from 'firebase/firestore'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'

const GaugeWidget = ({ value, label, color }: { value: number, label: string, color: string }) => {
  const data = [
    { value: value },
    { value: Math.max(0, 100 - value) }
  ]
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-28 h-20 overflow-hidden">
        <ResponsiveContainer width="100%" height="200%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              startAngle={180}
              endAngle={0}
              innerRadius={45}
              outerRadius={65}
              paddingAngle={0}
              dataKey="value"
              stroke="none"
            >
              <Cell fill={color} />
              <Cell fill="rgba(255,255,255,0.03)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute bottom-0 left-0 right-0 flex justify-center items-end h-full">
           <span className="text-xl font-black mb-1 text-white">{value}%</span>
        </div>
      </div>
      <p className="text-[9px] text-muted-foreground font-black text-center uppercase tracking-[0.2em] mt-2">{label}</p>
    </div>
  )
}

const AreaMiniChart = ({ color, data, title, value }: any) => (
  <Card className="glass-card overflow-hidden bg-black/60">
    <CardContent className="p-4">
      <div className="flex justify-between items-start mb-2">
        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{title}</span>
        <span className="text-[9px] text-primary font-bold">{value}</span>
      </div>
      <div className="h-20 -mx-4 -mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`grad-${title.replace(/\s+/g, '-')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area 
              type="monotone" 
              dataKey="val" 
              stroke={color} 
              strokeWidth={2}
              fillOpacity={1} 
              fill={`url(#grad-${title.replace(/\s+/g, '-')})`} 
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </CardContent>
  </Card>
)

export default function DashboardPage() {
  const db = useFirestore();
  const { toast } = useToast();
  const [isAddNodeOpen, setIsAddNodeOpen] = useState(false);
  const [newNode, setNewNode] = useState({ name: '', ip: '', port: '8080' });
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  const serversQuery = useMemoFirebase(() => query(collection(db, 'servers'), limit(20)), [db]);
  const { data: servers, isLoading: serversLoading } = useCollection(serversQuery);

  const snapshotsQuery = useMemoFirebase(() => query(collection(db, 'serverMetricSnapshots'), orderBy('timestamp', 'desc'), limit(15)), [db]);
  const { data: snapshots } = useCollection(snapshotsQuery);

  const usersQuery = useMemoFirebase(() => query(collection(db, 'clientUsers')), [db]);
  const { data: users } = useCollection(usersQuery);

  const systemConfigRef = useMemoFirebase(() => doc(db, 'systemConfig', 'global'), [db]);
  const { data: config } = useDoc(systemConfigRef);

  const handleAddNode = async () => {
    if (!newNode.name || !newNode.ip) return;
    
    addDocumentNonBlocking(collection(db, 'servers'), {
      name: newNode.name,
      ipAddress: newNode.ip,
      port: parseInt(newNode.port),
      status: 'online',
      lastStatusUpdate: new Date().toISOString(),
      createdAt: serverTimestamp()
    });

    setIsAddNodeOpen(false);
    setNewNode({ name: '', ip: '', port: '8080' });
    toast({
      title: "Node Provisioned",
      description: `SaaS Bridge linked via ${newNode.ip}:${newNode.port}`
    });
  }

  const toggleConfig = (key: string, currentVal: boolean) => {
    // Use setDocumentNonBlocking with merge: true to handle non-existent documents gracefully
    setDocumentNonBlocking(systemConfigRef, {
      [key]: !currentVal
    }, { merge: true });
  }

  if (!isMounted) return null;

  const latestCpu = snapshots?.[0]?.cpuUsagePercent || 0;
  const latestRam = snapshots?.[0]?.ramUsagePercent || 0;
  const latestGpu = snapshots?.[0]?.gpuUsagePercent || 0;
  
  const miniData = snapshots?.map(s => ({ val: s.cpuUsagePercent || 0 })).reverse() || [];
  const saturationData = snapshots?.map((s, i) => ({ x: i, y: s.ramUsagePercent || 0 })) || [];
  const multiLineData = snapshots?.map((s, i) => ({ x: i, v1: s.cpuUsagePercent || 0, v2: s.gpuUsagePercent || 0 })) || [];

  const systemToggles = [
    { id: 'firewall', label: 'SaaS FIREWALL', icon: ShieldCheck, accent: 'bg-emerald-500' },
    { id: 'gpuAccel', label: 'GPU ACCELERATION', icon: Activity, accent: 'bg-primary' },
    { id: 'autoScale', label: 'AUTO-SCALE ENGINE', icon: Zap, accent: 'bg-secondary' },
    { id: 'maintenance', label: 'MAINTENANCE MODE', icon: Layers, accent: 'bg-accent' }
  ];

  return (
    <div className="grid grid-cols-12 gap-6 max-w-[1600px] mx-auto pb-8 animate-in fade-in duration-700">
      
      <div className="col-span-12 flex justify-between items-center mb-6">
        <div>
          <h1 className="text-4xl font-black font-headline tracking-tighter text-white uppercase italic">SENTINEL CORE</h1>
          <div className="flex items-center gap-2 mt-1">
             <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_hsl(var(--primary))]" />
             <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.4em]">SaaS SaaS Telemetry v1.0</p>
          </div>
        </div>
        
        <Dialog open={isAddNodeOpen} onOpenChange={setIsAddNodeOpen}>
          <DialogTrigger asChild>
            <Button className="bg-white text-black hover:bg-white/90 font-black uppercase tracking-widest px-8 h-12 rounded-2xl shadow-xl transition-all hover:scale-105 active:scale-95">
              <PlusCircle className="w-5 h-5 mr-3" /> Link SaaS Node
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-white/10 text-white bg-black/95">
            <DialogHeader>
              <DialogTitle className="font-headline font-black uppercase tracking-widest text-xl">SaaS Node Configuration</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Logical Identifier</Label>
                <Input 
                  placeholder="SAAS-NODE-01" 
                  className="glass-card border-white/10 bg-black h-12" 
                  value={newNode.name}
                  onChange={(e) => setNewNode({...newNode, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Network IPv4 / Host</Label>
                  <Input 
                    placeholder="127.0.0.1" 
                    className="glass-card border-white/10 bg-black h-12" 
                    value={newNode.ip}
                    onChange={(e) => setNewNode({...newNode, ip: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Bridge Port</Label>
                  <Input 
                    placeholder="8080" 
                    className="glass-card border-white/10 bg-black h-12" 
                    value={newNode.port}
                    onChange={(e) => setNewNode({...newNode, port: e.target.value})}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsAddNodeOpen(false)} className="uppercase font-black text-[10px] text-white/50">Abort</Button>
              <Button onClick={handleAddNode} className="bg-primary hover:bg-primary/90 text-white uppercase font-black text-[10px] px-8 h-12 glow-primary">Initialize Bridge</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: Users, label: 'Active SaaS Pulse', value: users?.length.toLocaleString() || '0' },
          { icon: Server, label: 'SaaS Node Fleet', value: serversLoading ? '---' : `${servers?.length || 0} ACTIVE` },
          { icon: DollarSign, label: 'Monthly Volume', value: '$0.00' }
        ].map((item, i) => (
          <Card key={i} className="glass-card bg-black/40 border-white/5 hover:border-primary/40 group overflow-hidden">
            <CardContent className="p-6 flex items-center justify-between relative">
               <div className="flex items-center gap-5 relative z-10">
                 <div className="p-3.5 rounded-2xl bg-white/5 text-muted-foreground group-hover:text-primary transition-all duration-500 transform group-hover:rotate-12">
                    <item.icon className="w-6 h-6" />
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-muted-foreground group-hover:text-white transition-colors uppercase tracking-[0.2em]">{item.label}</p>
                    <p className="text-[8px] text-primary font-black uppercase tracking-widest mt-0.5 animate-pulse">Syncing Bridge</p>
                 </div>
               </div>
               <Badge className="bg-white/5 text-white border-white/10 rounded-xl px-4 py-1.5 text-xs font-black shadow-inner relative z-10">{item.value}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-6">
          <Card className="glass-card p-6 bg-black/40">
             <div className="grid grid-cols-2 gap-4">
                <GaugeWidget value={latestCpu} label="CPU CLUSTER" color="hsl(var(--primary))" />
                <GaugeWidget value={latestRam} label="RAM BUFFER" color="hsl(var(--accent))" />
             </div>
             <div className="mt-6 flex justify-center">
                <GaugeWidget value={latestGpu} label="GPU COMPUTE" color="hsl(var(--secondary))" />
             </div>
          </Card>

          <div className="grid grid-cols-1 gap-6">
            <AreaMiniChart title="INGRESS TRAFFIC" color="#00d2ff" data={miniData} value="SaaS Linked" />
            <AreaMiniChart title="DISK THROUGHPUT" color="#ff007a" data={miniData} value="0.0 GB/s" />
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="glass-card p-6 space-y-5 bg-black/40">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <h3 className="text-[10px] font-black tracking-[0.3em] uppercase text-muted-foreground">SaaS Sentinel</h3>
              <Badge variant="outline" className="text-[8px] uppercase font-black border-primary text-primary">Bridge Active</Badge>
            </div>
            {systemToggles.map((item) => {
              const status = config?.[item.id] || false;
              return (
                <div key={item.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/3 border border-white/5 hover:border-white/10 transition-all cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className={`w-2 h-2 rounded-full ${status ? `${item.accent} animate-pulse shadow-[0_0_8px_${item.accent}]` : 'bg-white/20'}`} />
                    <span className="text-[10px] font-black tracking-widest uppercase text-white group-hover:text-primary transition-colors">{item.label}</span>
                  </div>
                  <Switch 
                    checked={status} 
                    onCheckedChange={() => toggleConfig(item.id, status)}
                    className="data-[state=checked]:bg-primary" 
                  />
                </div>
              );
            })}
          </Card>

          <Card className="glass-card p-6 h-[280px] flex flex-col bg-black/40">
            <div className="flex justify-between items-center mb-6">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">SaaS Saturation</span>
              <Badge className="bg-primary/10 text-primary border-none text-[8px] font-black">LIVE</Badge>
            </div>
            <div className="flex-1 -mx-4">
              {saturationData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={saturationData}>
                    <defs>
                      <linearGradient id="satGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.02)" />
                    <XAxis dataKey="x" hide />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: 'rgba(255,255,255,0.2)', fontSize: 9}} />
                    <Area 
                      type="monotone" 
                      dataKey="y" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3} 
                      fill="url(#satGrad)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-[10px] text-muted-foreground uppercase tracking-widest gap-3">
                   <Loader2 className="w-5 h-5 animate-spin" />
                   Awaiting Telemetry...
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="glass-card p-6 h-[200px] bg-black/40">
             <div className="h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[{n:'M',a:0,b:0,c:0}]}>
                    <Bar dataKey="a" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="b" fill="hsl(var(--accent))" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="c" fill="hsl(var(--secondary))" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
             </div>
          </Card>

          <Card className="glass-card p-6 bg-black/40">
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                   <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">SaaS Bridge Integrity</span>
                   <span className="text-xs font-black text-white">0.0%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                   <div className="h-full bg-emerald-500 transition-all duration-1000 shadow-[0_0_10px_#10b981]" style={{ width: `0%` }} />
                </div>
              </div>
            </div>
          </Card>

          <Card className="glass-card p-6 h-[260px] relative bg-black/40">
            <div className="absolute top-6 left-1/2 -translate-x-1/2 text-center z-10">
               <span className="text-3xl font-black text-white tracking-tighter">0.0ms</span>
               <p className="text-[8px] text-primary uppercase tracking-[0.3em] font-black mt-1">BRIDGE LATENCY</p>
            </div>
            <div className="h-full pt-10 -mx-4">
              {multiLineData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={multiLineData}>
                    <Line 
                      type="stepAfter" 
                      dataKey="v1" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2} 
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line 
                      type="stepAfter" 
                      dataKey="v2" 
                      stroke="hsl(var(--secondary))" 
                      strokeWidth={1} 
                      strokeDasharray="5 5"
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-[10px] text-muted-foreground uppercase tracking-widest">
                  Initializing...
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
