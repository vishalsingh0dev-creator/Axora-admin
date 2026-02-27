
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
  XAxis, 
  YAxis, 
  CartesianGrid, 
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Tooltip
} from 'recharts'
import { 
  Server, 
  Users, 
  DollarSign, 
  Activity, 
  PlusCircle, 
  ShieldCheck, 
  Zap,
  Layers,
  Network,
  Terminal,
  Database,
  Monitor,
  Cpu
} from 'lucide-react'
import { useCollection, useDoc, useFirestore, useMemoFirebase, addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase'
import { collection, query, orderBy, limit, serverTimestamp, doc } from 'firebase/firestore'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'

const GaugeWidget = ({ value, label, color }: { value: number, label: string, color: string }) => {
  const data = [
    { value: value },
    { value: Math.max(0, 100 - value) }
  ]
  return (
    <div className="flex flex-col items-center group w-full">
      <div className="relative w-full h-24 overflow-hidden flex items-center justify-center">
        <ResponsiveContainer width="100%" height="160%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              startAngle={210}
              endAngle={-30}
              innerRadius="70%"
              outerRadius="95%"
              paddingAngle={0}
              dataKey="value"
              stroke="none"
              isAnimationActive={false}
            >
              <Cell fill={color} className="drop-shadow-[0_0_10px_var(--tw-shadow-color)]" style={{ '--tw-shadow-color': color } as any} />
              <Cell fill="rgba(255,255,255,0.03)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute top-10 flex flex-col items-center">
           <span className="text-xl font-black text-white tracking-tighter italic transition-transform group-hover:scale-110 duration-500">
             {value}<span className="text-[8px] ml-0.5 opacity-50 font-black">%</span>
           </span>
        </div>
      </div>
      <p className="text-[8px] text-muted-foreground font-black uppercase tracking-[0.2em] mt-1">{label}</p>
    </div>
  )
}

const ResourceBar = ({ label, value, color }: { label: string, value: number, color: string }) => (
  <div className="w-full space-y-2">
    <div className="flex justify-between items-center">
      <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{label}</span>
      <span className="text-[9px] font-mono text-white opacity-60 font-bold">{value.toFixed(1)}%</span>
    </div>
    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden relative shadow-inner p-[1px]">
      <div 
        className="h-full transition-all duration-1000 ease-out shadow-[0_0_8px_var(--tw-shadow-color)] rounded-full" 
        style={{ 
          width: `${value}%`, 
          backgroundColor: color,
          '--tw-shadow-color': color 
        } as any} 
      />
    </div>
  </div>
)

const AreaMiniChart = ({ color, data, title, value }: any) => (
  <Card className="glass-card overflow-hidden bg-black border-white/5 group hover:border-white/10 transition-all">
    <CardContent className="p-5">
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: color }} />
          <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{title}</span>
        </div>
        <span className="text-[11px] text-white font-mono font-bold tracking-tight">{value}</span>
      </div>
      <div className="h-16 -mx-5 -mb-5">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`grad-${title.replace(/\s+/g, '-')}`} x1="0" y1="0" x2="0" y2="1">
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

  const transactionsQuery = useMemoFirebase(() => query(collection(db, 'revenueTransactions')), [db]);
  const { data: transactions } = useCollection(transactionsQuery);

  const systemConfigRef = useMemoFirebase(() => doc(db, 'systemConfig', 'global'), [db]);
  const { data: config } = useDoc(systemConfigRef);

  const handleAddNode = async () => {
    if (!newNode.name || !newNode.ip) return;
    
    addDocumentNonBlocking(collection(db, 'servers'), {
      name: newNode.name,
      ipAddress: newNode.ip,
      port: parseInt(newNode.port),
      status: 'provisioning',
      lastStatusUpdate: new Date().toISOString(),
      createdAt: serverTimestamp()
    });

    setIsAddNodeOpen(false);
    setNewNode({ name: '', ip: '', port: '8080' });
    toast({
      title: "MCP BRIDGE INITIALIZED",
      description: `Targeting node ${newNode.name} at ${newNode.ip}:${newNode.port}`
    });
  }

  const toggleConfig = (key: string, currentVal: boolean) => {
    setDocumentNonBlocking(systemConfigRef, {
      [key]: !currentVal
    }, { merge: true });
  }

  if (!isMounted) return null;

  const latestSnapshot = snapshots?.[0] || {};
  const latestCpu = latestSnapshot.cpuUsagePercent || 0;
  const latestMemory = latestSnapshot.ramUsagePercent || 0;
  const latestGpu = latestSnapshot.gpuUsagePercent || 0;
  
  const miniData = snapshots?.map(s => ({ val: s.cpuUsagePercent || 0 })).reverse() || [];
  const saturationData = snapshots?.map((s, i) => ({ x: i, y: s.ramUsagePercent || 0 })) || [];
  const multiLineData = snapshots?.map((s, i) => ({ x: i, v1: s.cpuUsagePercent || 0, v2: s.gpuUsagePercent || 0 })) || [];

  const totalRevenue = transactions?.reduce((acc, curr) => acc + (curr.amount || 0), 0) || 0;

  const systemToggles = [
    { id: 'firewall', label: 'SENTINEL FIREWALL', icon: ShieldCheck, accent: 'bg-emerald-500' },
    { id: 'gpuAccel', label: 'GPU ACCELERATION', icon: Activity, accent: 'bg-primary' },
    { id: 'autoScale', label: 'AUTO-SCALE ENGINE', icon: Zap, accent: 'bg-secondary' },
    { id: 'maintenance', label: 'MAINTENANCE MODE', icon: Layers, accent: 'bg-accent' }
  ];

  return (
    <div className="grid grid-cols-12 gap-8 pb-10 animate-in fade-in duration-700">
      
      <div className="col-span-12 flex justify-between items-end mb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-4">
            <h1 className="text-5xl font-black font-headline tracking-tighter text-white uppercase italic">AXORA STATION CONTROL</h1>
            <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-1 rounded-full">
               <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_hsl(var(--primary))]" />
               <span className="text-[9px] font-black uppercase text-primary tracking-widest">REALTIME STREAM</span>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.5em] flex items-center gap-3">
            <Terminal className="w-3 h-3" /> NODE CLUSTER STATUS: {serversLoading ? 'INITIALIZING...' : (servers && servers.length > 0 ? 'SYNCHRONIZED' : 'AWAITING NODE')}
          </p>
        </div>
        
        <Dialog open={isAddNodeOpen} onOpenChange={setIsAddNodeOpen}>
          <DialogTrigger asChild>
            <Button className="bg-white text-black hover:bg-white/90 font-black uppercase tracking-[0.2em] px-8 h-14 rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-[10px] border-b-4 border-black/10">
              <PlusCircle className="w-5 h-5 mr-3" /> PROVISION NODE
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-white/10 text-white bg-black/95 max-w-lg p-10">
            <DialogHeader className="mb-8">
              <DialogTitle className="font-headline font-black uppercase tracking-widest text-2xl italic">BRIDGE CONFIGURATION</DialogTitle>
              <DialogDescription className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mt-2 opacity-70">Establish secure logical handshake protocol</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-3">
                <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5" /> NODE IDENTIFIER
                </Label>
                <Input 
                  placeholder="AX-NODE-PRIME" 
                  className="glass-card border-white/10 bg-black h-14 text-[12px] font-black uppercase px-6" 
                  value={newNode.name}
                  onChange={(e) => setNewNode({...newNode, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-8 space-y-3">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-2">
                    <Network className="w-3.5 h-3.5" /> NETWORK IPv4 / HOST
                  </Label>
                  <Input 
                    placeholder="127.0.0.1" 
                    className="glass-card border-white/10 bg-black h-14 text-[12px] font-mono px-6" 
                    value={newNode.ip}
                    onChange={(e) => setNewNode({...newNode, ip: e.target.value})}
                  />
                </div>
                <div className="col-span-4 space-y-3">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5" /> PORT
                  </Label>
                  <Input 
                    placeholder="8080" 
                    className="glass-card border-white/10 bg-black h-14 text-[12px] font-mono px-6" 
                    value={newNode.port}
                    onChange={(e) => setNewNode({...newNode, port: e.target.value})}
                  />
                </div>
              </div>
            </div>
            <DialogFooter className="gap-4 mt-10">
              <Button variant="ghost" onClick={() => setIsAddNodeOpen(false)} className="uppercase font-black text-[10px] text-white/40 tracking-[0.2em] h-14 px-8 hover:text-white">ABORT</Button>
              <Button onClick={handleAddNode} className="bg-primary hover:bg-primary/90 text-white uppercase font-black text-[10px] px-10 h-14 glow-primary tracking-[0.2em] rounded-xl border-b-4 border-black/20">INITIALIZE BRIDGE</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="col-span-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: Users, label: 'ACTIVE ENTITIES', value: users?.length.toLocaleString() || '0' },
          { icon: Server, label: 'CLUSTER FLEET', value: serversLoading ? '---' : `${servers?.length || 0} NODES` },
          { icon: DollarSign, label: 'FINANCIAL VOLUME', value: `$${totalRevenue.toLocaleString()}` }
        ].map((item, i) => (
          <Card key={i} className="glass-card bg-black border-white/5 group hover:border-primary/30 transition-all cursor-default">
            <CardContent className="p-8 flex items-center justify-between relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[60px] translate-x-16 -translate-y-16" />
               <div className="flex items-center gap-6 relative z-10">
                 <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/5 group-hover:border-primary/20 transition-all duration-500">
                    <item.icon className="w-6 h-6" />
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-muted-foreground group-hover:text-white transition-colors uppercase tracking-[0.3em]">{item.label}</p>
                    <p className="text-2xl font-black text-white tracking-tighter mt-1 italic uppercase">{item.value}</p>
                 </div>
               </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-8">
          <Card className="glass-card p-0 bg-black border-white/5 relative overflow-hidden flex flex-col">
             <div className="p-6 border-b border-white/5">
               <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">HARDWARE TELEMETRY</span>
             </div>
             <CardContent className="p-10 space-y-12">
                <div className="grid grid-cols-3 gap-6">
                  <GaugeWidget value={latestCpu} label="CPU" color="hsl(var(--primary))" />
                  <GaugeWidget value={latestMemory} label="MEMORY" color="hsl(var(--secondary))" />
                  <GaugeWidget value={latestGpu} label="GPU" color="hsl(var(--accent))" />
                </div>
                
                <div className="space-y-6 pt-6 border-t border-white/5">
                   <ResourceBar label="CPU COMPUTE" value={latestCpu} color="hsl(var(--primary))" />
                   <ResourceBar label="MEMORY BUFFER" value={latestMemory} color="hsl(var(--secondary))" />
                   <ResourceBar label="GPU ACCELERATION" value={latestGpu} color="hsl(var(--accent))" />
                </div>
             </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-6">
            <AreaMiniChart title="NETWORK INGRESS" color="hsl(var(--secondary))" data={miniData} value="0.00 MB/s" />
            <AreaMiniChart title="NODE THROUGHPUT" color="hsl(var(--accent))" data={miniData} value="0.00 GB/s" />
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <Card className="glass-card p-8 bg-black border-white/5">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
              <h3 className="text-[10px] font-black tracking-[0.5em] uppercase text-muted-foreground">LOGICAL POLICIES</h3>
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_hsl(var(--primary))]" />
            </div>
            <div className="space-y-4">
              {systemToggles.map((item) => {
                const status = config?.[item.id] || false;
                return (
                  <div key={item.id} className="flex items-center justify-between p-5 rounded-2xl bg-white/3 border border-white/5 hover:border-primary/20 hover:bg-primary/5 transition-all cursor-pointer group" onClick={() => toggleConfig(item.id, status)}>
                    <div className="flex items-center gap-5">
                      <div className={`w-3 h-3 rounded-full transition-all duration-500 ${status ? `${item.accent} shadow-[0_0_15px_${item.accent}]` : 'bg-white/10'}`} />
                      <div className="flex flex-col">
                        <span className="text-[11px] font-black tracking-[0.1em] uppercase text-white group-hover:text-primary transition-colors italic">{item.label}</span>
                        <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest mt-0.5">{status ? 'OPERATIONAL' : 'DEACTIVATED'}</span>
                      </div>
                    </div>
                    <Switch checked={status} onCheckedChange={() => toggleConfig(item.id, status)} className="data-[state=checked]:bg-primary h-6 w-11" />
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="glass-card p-8 h-[300px] flex flex-col bg-black border-white/5">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <Database className="w-5 h-5 text-secondary" />
                <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">MEMORY SATURATION</span>
              </div>
              <Badge className="bg-secondary/10 text-secondary border-none text-[8px] font-black uppercase px-2 py-0.5">STREAMING</Badge>
            </div>
            <div className="flex-1 -mx-4">
              {saturationData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={saturationData}>
                    <defs>
                      <linearGradient id="satGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.02)" />
                    <XAxis dataKey="x" hide />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: 'rgba(255,255,255,0.2)', fontSize: 10, fontWeight: 900}} />
                    <Area type="monotone" dataKey="y" stroke="hsl(var(--secondary))" strokeWidth={2} fill="url(#satGrad)" isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center gap-4 opacity-30">
                  <Activity className="w-10 h-10 animate-pulse" />
                  <span className="text-[10px] text-muted-foreground uppercase tracking-[0.5em]">SYNCHRONIZING...</span>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <Card className="glass-card p-10 h-[200px] bg-black border-white/5 flex items-center justify-center group overflow-hidden relative">
             <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
             <div className="text-center relative z-10">
                <Monitor className="w-10 h-10 text-muted-foreground/10 mx-auto mb-4 group-hover:text-primary transition-colors group-hover:scale-110 duration-500" />
                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.5em] italic">VISUALIZER ENGINE</p>
                <p className="text-[9px] text-primary font-black uppercase tracking-widest mt-2 animate-pulse">AWAITING BRIDGE SIGNAL</p>
             </div>
          </Card>

          <Card className="glass-card p-8 bg-black border-white/5">
            <div className="space-y-5">
              <div className="flex justify-between items-end">
                 <div className="flex flex-col">
                   <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">SIGNAL INTEGRITY</span>
                   <span className="text-[8px] text-primary uppercase font-black tracking-widest mt-1">MASTER HANDSHAKE</span>
                 </div>
                 <span className="text-xl font-black text-white italic">{servers && servers.length > 0 ? '100%' : '0%'}</span>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden p-[1px] border border-white/5 shadow-inner">
                 <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000 shadow-[0_0_15px_#10b981]" style={{ width: servers && servers.length > 0 ? `100%` : `0%` }} />
              </div>
            </div>
          </Card>

          <Card className="glass-card p-8 h-[280px] relative bg-black border-white/5 overflow-hidden">
            <div className="absolute top-8 left-1/2 -translate-x-1/2 text-center z-10">
               <span className="text-3xl font-black text-white tracking-tighter italic drop-shadow-md">{servers && servers.length > 0 ? '2.4ms' : '0.0ms'}</span>
               <p className="text-[9px] text-primary uppercase tracking-[0.4em] font-black mt-1">RESPONSE LATENCY</p>
            </div>
            <div className="h-full pt-16 -mx-4">
              {multiLineData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={multiLineData}>
                    <Line type="monotone" dataKey="v1" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey="v2" stroke="hsl(var(--secondary))" strokeWidth={1.5} strokeDasharray="4 4" dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-10">
                  <Zap className="w-12 h-12" />
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
