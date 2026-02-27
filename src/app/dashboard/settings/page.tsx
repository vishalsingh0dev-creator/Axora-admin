
"use client"

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Settings, 
  Shield, 
  Cpu, 
  Database, 
  BellRing, 
  Key, 
  Save, 
  RotateCcw,
  Network,
  Radio
} from 'lucide-react'
import { Slider } from '@/components/ui/slider'

export default function SettingsPage() {
  const [cpuThreshold, setCpuThreshold] = useState([85])
  const [memoryThreshold, setMemoryThreshold] = useState([90])

  return (
    <div className="space-y-8 max-w-[1200px] mx-auto animate-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black font-headline tracking-tighter text-white uppercase italic">AXORA STATION CONTROL</h1>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.3em] mt-1">Global Station Matrix Configuration</p>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" className="hover:bg-white/5 border border-white/5 text-[10px] font-black uppercase tracking-widest h-11 px-6">
            <RotateCcw className="w-4 h-4 mr-2" /> Abort
          </Button>
          <Button className="bg-white text-black hover:bg-white/90 font-black uppercase tracking-widest h-11 px-8 rounded-xl shadow-xl">
            <Save className="w-4 h-4 mr-2" /> Commit
          </Button>
        </div>
      </div>

      <Tabs defaultValue="infrastructure" className="w-full">
        <TabsList className="bg-white/3 border border-white/5 p-1 rounded-xl mb-8 h-14">
          <TabsTrigger value="infrastructure" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:text-black transition-all font-black uppercase text-[9px] tracking-widest h-full">
            <Network className="w-4 h-4 mr-2" /> Bridge config
          </TabsTrigger>
          <TabsTrigger value="general" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:text-black transition-all font-black uppercase text-[9px] tracking-widest h-full">
            <Settings className="w-4 h-4 mr-2" /> Fleet Policy
          </TabsTrigger>
          <TabsTrigger value="performance" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:text-black transition-all font-black uppercase text-[9px] tracking-widest h-full">
            <Cpu className="w-4 h-4 mr-2" /> Thresholds
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:text-black transition-all font-black uppercase text-[9px] tracking-widest h-full">
            <Shield className="w-4 h-4 mr-2" /> Shield-X
          </TabsTrigger>
        </TabsList>

        <TabsContent value="infrastructure" className="space-y-6">
           <Card className="glass-card p-10 bg-black/60 border-white/5 rounded-3xl">
              <div className="flex items-center gap-4 mb-10">
                 <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <Radio className="w-6 h-6 text-primary" />
                 </div>
                 <div>
                    <h3 className="text-lg font-black uppercase tracking-widest text-white italic">MCP Bridge Architecture</h3>
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Targeting local and remote node clusters</p>
                 </div>
              </div>
              <div className="space-y-8 max-w-2xl">
                 <div className="grid grid-cols-2 gap-8">
                   <div className="space-y-3">
                      <Label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">Primary Bridge Endpoint</Label>
                      <Input defaultValue="wss://mcp.axora.io/v2/stream" className="glass-card bg-black h-12 border-white/10 font-mono text-xs text-white" />
                   </div>
                   <div className="space-y-3">
                      <Label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">Local Node IP/Port</Label>
                      <Input defaultValue="127.0.0.1:8080" className="glass-card bg-black h-12 border-white/10 font-mono text-xs text-white" />
                   </div>
                 </div>
                 <div className="space-y-3">
                    <Label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">Logical Cluster ID</Label>
                    <Input defaultValue="AX-SENTINEL-PRIMARY-CLUSTER" className="glass-card bg-black h-12 border-white/10 font-black uppercase text-white" />
                 </div>
                 <div className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]" />
                       <div className="flex flex-col">
                          <span className="text-xs font-black text-white uppercase italic">Bridge Connected</span>
                          <span className="text-[9px] text-emerald-500 font-black uppercase tracking-widest">Latency: 2.4ms</span>
                       </div>
                    </div>
                    <Button size="sm" variant="outline" className="glass-card border-white/10 text-[9px] font-black uppercase px-6 h-10">Force Handshake</Button>
                 </div>
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="general" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="glass-card p-8 bg-black/60 border-white/5 rounded-3xl">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-8">Core Operational Modes</h3>
              <div className="space-y-8">
                <div className="flex items-center justify-between group">
                  <div className="space-y-1">
                    <Label className="text-sm font-black uppercase italic text-white">Global Maintenance</Label>
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Signal client traffic to hold nodes</p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between group">
                  <div className="space-y-1">
                    <Label className="text-sm font-black uppercase italic text-white">Auto-Scale Acceleration</Label>
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Predictive node initialization</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between group">
                  <div className="space-y-1">
                    <Label className="text-sm font-black uppercase italic text-white">GPU Compute Priority</Label>
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Allocate P0 tasks to specialized hardware</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </Card>

            <Card className="glass-card p-8 bg-black/60 border-white/5 rounded-3xl">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-secondary mb-8">Node Identifier</h3>
              <div className="space-y-6">
                <div className="space-y-3">
                  <Label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">Root node ID</Label>
                  <Input defaultValue="AX-SENTINEL-PRIME-V4" className="glass-card bg-black h-12 border-white/10 font-black uppercase text-white" />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">System Locale</Label>
                  <Input defaultValue="GLOBAL-ENG-US" className="glass-card bg-black h-12 border-white/10 font-black uppercase text-white" />
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
           <Card className="glass-card p-10 bg-black/60 border-white/5 rounded-3xl">
              <div className="max-w-2xl space-y-16">
                <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <div className="space-y-1">
                      <h4 className="font-black text-lg uppercase italic flex items-center gap-3 text-white">
                        <Cpu className="w-5 h-5 text-primary" /> CPU Saturation Trigger
                      </h4>
                      <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Auto-initialize failover nodes at limit</p>
                    </div>
                    <span className="text-3xl font-black text-primary italic">{cpuThreshold}%</span>
                  </div>
                  <Slider 
                    value={cpuThreshold} 
                    onValueChange={setCpuThreshold} 
                    max={100} 
                    step={1} 
                    className="py-4"
                  />
                </div>

                <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <div className="space-y-1">
                      <h4 className="font-black text-lg uppercase italic flex items-center gap-3 text-white">
                        <Database className="w-5 h-5 text-secondary" /> MEMORY Buffer Overflow
                      </h4>
                      <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Engage auxiliary pool upon reaching limit</p>
                    </div>
                    <span className="text-3xl font-black text-secondary italic">{memoryThreshold}%</span>
                  </div>
                  <Slider 
                    value={memoryThreshold} 
                    onValueChange={setMemoryThreshold} 
                    max={100} 
                    step={1} 
                    className="py-4"
                  />
                </div>
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="glass-card p-8 bg-black/60 border-white/5 rounded-3xl">
                <div className="flex items-center gap-4 mb-10">
                  <Key className="w-6 h-6 text-primary" />
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Logical Access Tokens</h3>
                </div>
                <div className="space-y-6">
                   <div className="p-6 rounded-2xl bg-white/3 border border-white/10">
                      <p className="text-[10px] uppercase font-black text-muted-foreground mb-3 tracking-widest">Sentinel Bridge Key</p>
                      <div className="flex gap-3">
                        <Input value="********************************" readOnly className="font-mono text-xs bg-black border-white/10 h-11 text-white" />
                        <Button variant="outline" size="sm" className="glass-card px-6 font-black uppercase text-[9px] h-11 border-white/10 text-white hover:bg-white/5">Rotate</Button>
                      </div>
                   </div>
                </div>
              </Card>

              <Card className="glass-card p-8 bg-black/60 border-white/5 rounded-3xl">
                <div className="flex items-center gap-4 mb-10">
                  <BellRing className="w-6 h-6 text-secondary" />
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Emergency Signal Distribution</h3>
                </div>
                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-black uppercase italic text-white">P0 Logic Alerts</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-black uppercase italic text-white">Webhook Telemetry</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-black uppercase italic text-white">Critical SMS Bridge</Label>
                    <Switch />
                  </div>
                </div>
              </Card>
           </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
