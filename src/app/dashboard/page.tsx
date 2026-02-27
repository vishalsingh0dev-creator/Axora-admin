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
  Tooltip,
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
  Terminal,
  Network,
  Database
} from 'lucide-react'
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking } from '@/firebase'
import { collection, query, orderBy, limit } from 'firebase/firestore'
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
           <span className="text-2xl font-black mb-1 text-white">{value}%</span>
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground font-bold text-center uppercase tracking-widest mt-2">{label}</p>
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
  const [newNode, setNewNode] = useState({ name: '', ip: '' });
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  // Real-time server fleet
  const serversQuery = useMemoFirebase(() => query(collection(db, 'servers'), limit(20)), [db]);
  const { data: servers, isLoading: serversLoading } = useCollection(serversQuery);

  // Real-time metrics
  const snapshotsQuery = useMemoFirebase(() => query(collection(db, 'serverMetricSnapshots'), orderBy('timestamp', 'desc'), limit(12)), [db]);
  const { data: snapshots } = useCollection(snapshotsQuery);

  // Stats
  const usersQuery = useMemoFirebase(() => query(collection(db, 'clientUsers')), [db]);
  const { data: users } = useCollection(usersQuery);

  const handleAddNode = async () => {
    if (!newNode.name || !newNode.ip) return;
    
    try {
      await addDocumentNonBlocking(collection(db, 'servers'), {
        name: newNode.name,
        ipAddress: newNode.ip,
        status: 'online',
        type: 'web',
        lastStatusUpdate: new Date().toISOString(),
        createdAt: new Date().toISOString()
      });

      setIsAddNodeOpen(false);
      setNewNode({ name: '', ip: '' });
      toast({
        title: "Node Initialized",
        description: `New server ${newNode.name} added to cluster.`
      });
    } catch (e) {
       toast({
        variant: "destructive",
        title: "Initialization Failed",
        description: "Verify administrative permissions."
      });
    }
  }

  if (!isMounted) return null;

  const latestCpu = snapshots?.[0]?.cpuUsagePercent || 0;
  const latestRam = snapshots?.[0]?.ramUsagePercent || 0;
  
  const miniData = snapshots?.map(s => ({ val: s.cpuUsagePercent || 0 })).reverse() || [];
  const growthData = snapshots?.map((s, i) => ({ x: i, y: s.ramUsagePercent || 0 })) || [];
  const multiLineData = snapshots?.map((s, i) => ({ x: i, v1: s.cpuUsagePercent || 0, v2: s.ramUsagePercent || 0 })) || [];

  return (
    <div className="grid grid-cols-12 gap-8 max-w-[1600px] mx-auto pb-8 animate-in fade-in duration-700">
      
      <div className="col-span-12 flex justify-between items-center mb-4">
        <div>
          <h1 className="text-3xl font-black font-headline tracking-tighter text-white uppercase">FLEET OVERVIEW</h1>
          <p className="text-[10px] text-primary font-black uppercase tracking-widest mt-1">Real-time Node Telemetry</p>
        </div>
        
        <Dialog open={isAddNodeOpen} onOpenChange={setIsAddNodeOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest px-6 glow-primary">
              <PlusCircle className="w-4 h-4 mr-2" /> Provision Node
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-card border-white/10 text-white">
            <DialogHeader>
              <DialogTitle className="font-headline font-black uppercase tracking-widest">New System Node</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest">Node Name</Label>
                <Input 
                  placeholder="AX-SENTINEL-NODE-02" 
                  className="glass-card border-white/10 bg-black/40" 
                  value={newNode.name}
                  onChange={(e) => setNewNode({...newNode, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest">IP Configuration</Label>
                <Input 
                  placeholder="192.168.1.102" 
                  className="glass-card border-white/10 bg-black/40" 
                  value={newNode.ip}
                  onChange={(e) => setNewNode({...newNode, ip: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsAddNodeOpen(false)} className="uppercase font-black text-[10px]">Cancel</Button>
              <Button onClick={handleAddNode} className="bg-primary hover:bg-primary/90 uppercase font-black text-[10px]">Initialize Node</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Top Stats */}
      <div className="col-span-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: Users, label: 'Active User Base', value: users?.length.toLocaleString() || '0' },
          { icon: Server, label: 'Fleet Capacity', value: serversLoading ? '...' : `${servers?.length || 0} Nodes` },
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
                    <p className="text-[10px] text-muted-foreground opacity-50 font-medium">Live Stream</p>
                 </div>
               </div>
               <Badge className="bg-primary/20 text-primary border-none rounded-lg px-3 py-1 text-xs font-black">{item.value}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Dashboard Grid */}
      <div className="col-span-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-8">
          <Card className="glass-card p-8">
             <div className="flex justify-around items-center">
                <GaugeWidget value={latestCpu} label="CPU CLUSTER" color="hsl(var(--primary))" />
                <GaugeWidget value={latestRam} label="RAM BUFFER" color="hsl(var(--accent))" />
             </div>
          </Card>

          <div className="grid grid-cols-1 gap-8">
            <AreaMiniChart title="NETWORK INGRESS" color="#00d2ff" data={miniData} value="Active Stream" />
            <AreaMiniChart title="DISK THROUGHPUT" color="#ff007a" data={miniData} value="MCP Linked" />
          </div>
        </div>

        <div className="space-y-8">
          <Card className="glass-card p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black tracking-widest uppercase text-muted-foreground">Sentinel Control</h3>
              <Badge variant="outline" className="text-[8px] uppercase">MCP Bridged</Badge>
            </div>
            {[
              { label: 'SENTINEL FIREWALL', status: true, icon: ShieldCheck },
              { label: 'AUTO-SCALE ENGINE', status: false, icon: Zap },
              { label: 'MAINTENANCE MODE', status: false, icon: Activity }
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${item.status ? 'bg-secondary animate-pulse glow-secondary' : 'bg-white/20'}`} />
                  <span className="text-[10px] font-black tracking-widest uppercase text-white">{item.label}</span>
                </div>
                <Switch checked={item.status} className="data-[state=checked]:bg-secondary" />
              </div>
            ))}
          </Card>

          <Card className="glass-card p-6 h-[300px] flex flex-col">
            <div className="flex justify-between items-center mb-4 px-2">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Resource Saturation Index</span>
            </div>
            <div className="flex-1 -mx-4">
              {growthData.length > 0 ? (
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
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-[10px] text-muted-foreground uppercase tracking-widest">Awaiting Snapshots...</div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="glass-card p-6 h-[220px]">
             <div className="h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[{n:'M',a:40,b:30,c:20},{n:'T',a:30,b:20,c:10},{n:'W',a:60,b:40,c:30},{n:'T',a:20,b:15,c:25},{n:'F',a:80,b:60,c:40}]}>
                    <Bar dataKey="a" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="b" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="c" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
             </div>
          </Card>

          <div className="space-y-6 px-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                 <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Local Node Integrity</span>
                 <span className="text-sm font-bold text-white">94%</span>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                 <div className="h-full bg-primary transition-all duration-1000" style={{ width: `94%` }} />
              </div>
            </div>
          </div>

          <Card className="glass-card p-6 h-[250px] relative">
            <div className="absolute top-4 left-1/2 -translate-x-1/2 text-center">
               <span className="text-2xl font-black text-primary">84.2ms</span>
               <p className="text-[8px] text-muted-foreground uppercase tracking-widest font-bold">AVG Bridge Latency</p>
            </div>
            <div className="h-full pt-8 -mx-4">
              {multiLineData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={multiLineData}>
                    <Line 
                      type="basis" 
                      dataKey="v1" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2} 
                      dot={{ fill: 'hsl(var(--primary))', r: 4, strokeWidth: 0 }}
                      isAnimationActive={false}
                    />
                    <Line 
                      type="basis" 
                      dataKey="v2" 
                      stroke="rgba(255,255,255,0.2)" 
                      strokeWidth={1} 
                      strokeDasharray="4 4"
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-[10px] text-muted-foreground uppercase tracking-widest">Connecting...</div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
