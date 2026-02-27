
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
  Loader2,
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
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-32 overflow-hidden flex items-center justify-center">
        <ResponsiveContainer width="100%" height="200%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              startAngle={180}
              endAngle={0}
              innerRadius={58}
              outerRadius={78}
              paddingAngle={0}
              dataKey="value"
              stroke="none"
            >
              <Cell fill={color} />
              <Cell fill="rgba(255,255,255,0.03)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute bottom-4 flex flex-col items-center">
           <span className="text-3xl font-black text-white tracking-tighter italic">{value}%</span>
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground font-black text-center uppercase tracking-[0.2em] mt-2">{label}</p>
    </div>
  )
}

const AreaMiniChart = ({ color, data, title, value }: any) => (
  <Card className="glass-card overflow-hidden bg-black/60 border-white/5">
    <CardContent className="p-4">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <div className="w-1 h-1 rounded-full bg-primary animate-pulse" />
          <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{title}</span>
        </div>
        <span className="text-[10px] text-white font-black">{value}</span>
      </div>
      <div className="h-16 -mx-4 -mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`grad-${title.replace(/\s+/g, '-')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area 
              type="stepAfter" 
              dataKey="val" 
              stroke={color} 
              strokeWidth={1.5}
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
    <div className="grid grid-cols-12 gap-6 pb-8 animate-in fade-in duration-700">
      
      <div className="col-span-12 flex justify-between items-center mb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-black font-headline tracking-tighter text-white uppercase italic">AXORA STATION CONTROL</h1>
            <Badge className="bg-primary/10 text-primary border-primary/20 text-[9px] font-black uppercase px-2 py-0.5">LIVE</Badge>
          </div>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.4em]">BRIDGE STATUS: {serversLoading ? 'SYNCING...' : 'OPERATIONAL'}</p>
        </div>
        
        <Dialog open={isAddNodeOpen} onOpenChange={setIsAddNodeOpen}>
          <DialogTrigger asChild>
            <Button className="bg-white text-black hover:bg-white/90 font-black uppercase tracking-widest px-6 h-12 rounded-xl shadow-xl transition-all hover:scale-105 active:scale-95 text-[10px]">
              <PlusCircle className="w-4 h-4 mr-2" /> PROVISION NODE
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-white/10 text-white bg-black/95 max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-headline font-black uppercase tracking-widest text-xl italic">BRIDGE CONFIGURATION</DialogTitle>
              <DialogDescription className="text-[9px] font-black text-primary uppercase tracking-[0.2em] mt-1">Initialize Logical Server Handshake</DialogDescription>
            </DialogHeader>
            <div className="space-y-5 py-4">
              <div className="space-y-2">
                <Label className="text-[9px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-2">
                  <Terminal className="w-3 h-3" /> NODE IDENTIFIER
                </Label>
                <Input 
                  placeholder="AX-NODE-PRIME" 
                  className="glass-card border-white/10 bg-black h-12 text-[11px] font-black uppercase" 
                  value={newNode.name}
                  onChange={(e) => setNewNode({...newNode, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-8 space-y-2">
                  <Label className="text-[9px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-2">
                    <Network className="w-3 h-3" /> NETWORK IPv4 / HOST
                  </Label>
                  <Input 
                    placeholder="127.0.0.1" 
                    className="glass-card border-white/10 bg-black h-12 text-[11px] font-mono" 
                    value={newNode.ip}
                    onChange={(e) => setNewNode({...newNode, ip: e.target.value})}
                  />
                </div>
                <div className="col-span-4 space-y-2">
                  <Label className="text-[9px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-2">
                    <Zap className="w-3 h-3" /> PORT
                  </Label>
                  <Input 
                    placeholder="8080" 
                    className="glass-card border-white/10 bg-black h-12 text-[11px] font-mono" 
                    value={newNode.port}
                    onChange={(e) => setNewNode({...newNode, port: e.target.value})}
                  />
                </div>
              </div>
            </div>
            <DialogFooter className="gap-3">
              <Button variant="ghost" onClick={() => setIsAddNodeOpen(false)} className="uppercase font-black text-[9px] text-white/50 tracking-widest h-12">ABORT</Button>
              <Button onClick={handleAddNode} className="bg-primary hover:bg-primary/90 text-white uppercase font-black text-[9px] px-8 h-12 glow-primary tracking-widest">INITIALIZE BRIDGE</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: Users, label: 'ACTIVE SESSIONS', value: users?.length.toLocaleString() || '0' },
          { icon: Server, label: 'FLEET NODES', value: serversLoading ? '...' : `${servers?.length || 0} CLUSTERS` },
          { icon: DollarSign, label: 'MONTHLY VOLUME', value: `$${totalRevenue.toLocaleString()}` }
        ].map((item, i) => (
          <Card key={i} className="glass-card bg-black/40 border-white/5 group hover:border-primary/20 transition-all">
            <CardContent className="p-6 flex items-center justify-between">
               <div className="flex items-center gap-4">
                 <div className="p-3 rounded-xl bg-white/5 text-muted-foreground group-hover:text-primary transition-all">
                    <item.icon className="w-5 h-5" />
                 </div>
                 <div>
                    <p className="text-[9px] font-black text-muted-foreground group-hover:text-white transition-colors uppercase tracking-[0.2em]">{item.label}</p>
                    <p className="text-[18px] font-black text-white tracking-tighter mt-1">{item.value}</p>
                 </div>
               </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-6">
          <Card className="glass-card p-6 bg-black/40 border-white/5">
             <div className="grid grid-cols-2 gap-6">
                <GaugeWidget value={latestCpu} label="CPU CLUSTER" color="hsl(var(--primary))" />
                <GaugeWidget value={latestMemory} label="MEMORY BUFFER" color="hsl(var(--secondary))" />
             </div>
             <div className="mt-8 flex justify-center">
                <GaugeWidget value={latestGpu} label="GPU COMPUTE" color="hsl(var(--accent))" />
             </div>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            <AreaMiniChart title="INGRESS TRAFFIC" color="#00d2ff" data={miniData} value="0.0 MB/s" />
            <AreaMiniChart title="DISK THROUGHPUT" color="#ff007a" data={miniData} value="0.0 GB/s" />
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="glass-card p-6 bg-black/40 border-white/5">
            <h3 className="text-[9px] font-black tracking-[0.4em] uppercase text-muted-foreground mb-6 pb-2 border-b border-white/10">SYSTEM POLICIES</h3>
            <div className="space-y-3">
              {systemToggles.map((item) => {
                const status = config?.[item.id] || false;
                return (
                  <div key={item.id} className="flex items-center justify-between p-4 rounded-xl bg-white/3 border border-white/5 hover:border-white/20 transition-all cursor-pointer group" onClick={() => toggleConfig(item.id, status)}>
                    <div className="flex items-center gap-4">
                      <div className={`w-2 h-2 rounded-full ${status ? `${item.accent} animate-pulse shadow-[0_0_8px_${item.accent}]` : 'bg-white/20'}`} />
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black tracking-[0.1em] uppercase text-white group-hover:text-primary transition-colors">{item.label}</span>
                        <span className="text-[8px] text-muted-foreground font-bold uppercase">{status ? 'ACTIVE' : 'OFFLINE'}</span>
                      </div>
                    </div>
                    <Switch checked={status} onCheckedChange={() => toggleConfig(item.id, status)} className="data-[state=checked]:bg-primary h-5 w-9" />
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="glass-card p-6 h-[250px] flex flex-col bg-black/40 border-white/5">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-secondary" />
                <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">MEMORY SATURATION</span>
              </div>
              <Badge className="bg-secondary/10 text-secondary border-none text-[8px] font-black uppercase">LIVE</Badge>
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
                    <YAxis axisLine={false} tickLine={false} tick={{fill: 'rgba(255,255,255,0.2)', fontSize: 9}} />
                    <Area type="stepBefore" dataKey="y" stroke="hsl(var(--secondary))" strokeWidth={1.5} fill="url(#satGrad)" isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-[9px] text-muted-foreground uppercase tracking-[0.4em]">Awaiting Node Handshake...</div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="glass-card p-6 h-[180px] bg-black/40 border-white/5 flex items-center justify-center">
             <div className="text-center">
                <Monitor className="w-8 h-8 text-muted-foreground/20 mx-auto mb-3" />
                <p className="text-[9px] text-muted-foreground font-black uppercase tracking-[0.4em]">VISUALIZER ENGINE</p>
                <p className="text-[8px] text-primary font-black uppercase tracking-widest mt-1">Awaiting Fleet Node</p>
             </div>
          </Card>

          <Card className="glass-card p-6 bg-black/40 border-white/5">
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                 <span className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground">BRIDGE INTEGRITY</span>
                 <span className="text-xs font-black text-white italic">{servers && servers.length > 0 ? '100%' : '0%'}</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden p-[1px] border border-white/5">
                 <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000 shadow-[0_0_10px_#10b981]" style={{ width: servers && servers.length > 0 ? `100%` : `0%` }} />
              </div>
            </div>
          </Card>

          <Card className="glass-card p-6 h-[250px] relative bg-black/40 border-white/5 overflow-hidden">
            <div className="absolute top-6 left-1/2 -translate-x-1/2 text-center z-10">
               <span className="text-2xl font-black text-white tracking-tighter italic">{servers && servers.length > 0 ? '2.4ms' : '0.0ms'}</span>
               <p className="text-[8px] text-primary uppercase tracking-[0.4em] font-black mt-1">LATENCY</p>
            </div>
            <div className="h-full pt-12 -mx-4">
              {multiLineData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={multiLineData}>
                    <Line type="stepAfter" dataKey="v1" stroke="hsl(var(--primary))" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                    <Line type="stepAfter" dataKey="v2" stroke="hsl(var(--secondary))" strokeWidth={1} strokeDasharray="3 3" dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-[9px] text-muted-foreground uppercase tracking-[0.4em]">SIGNAL MISSING</div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
