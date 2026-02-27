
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
  Network
} from 'lucide-react'
import { Slider } from '@/components/ui/slider'

export default function SettingsPage() {
  const [cpuThreshold, setCpuThreshold] = useState([85])
  const [ramThreshold, setRamThreshold] = useState([90])

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black font-headline tracking-tighter text-white uppercase">System Matrix</h1>
          <p className="text-muted-foreground text-sm font-medium">Global Axora Sentinel configuration and fleet policy</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" className="hover:bg-white/5 border border-white/10">
            <RotateCcw className="w-4 h-4 mr-2" /> Revert
          </Button>
          <Button className="bg-primary hover:bg-primary/90 text-white font-bold px-8 glow-primary">
            <Save className="w-4 h-4 mr-2" /> Commit Changes
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="bg-white/5 border border-white/10 p-1 rounded-2xl mb-8">
          <TabsTrigger value="general" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
            <Settings className="w-4 h-4 mr-2" /> Fleet Policy
          </TabsTrigger>
          <TabsTrigger value="performance" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
            <Cpu className="w-4 h-4 mr-2" /> Thresholds
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
            <Shield className="w-4 h-4 mr-2" /> Shield-X
          </TabsTrigger>
          <TabsTrigger value="infrastructure" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
            <Database className="w-4 h-4 mr-2" /> MCP Bridge
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="glass-card p-6">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-primary mb-6">Core Operational Modes</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between group">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold">Global Maintenance Mode</Label>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">Redirects all client traffic to maintenance splash</p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between group">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold">Auto-Scale Acceleration</Label>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">Predictive node instantiation based on ingress trends</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between group">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold">Stealth Deployment</Label>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">Canary releases for select enterprise nodes</p>
                  </div>
                  <Switch />
                </div>
              </div>
            </Card>

            <Card className="glass-card p-6">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-primary mb-6">Regional Identity</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs uppercase font-bold text-muted-foreground">Sentinel Node Identifier</Label>
                  <Input defaultValue="AX-SENTINEL-01-PRIME" className="glass-card bg-white/5 border-white/10" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs uppercase font-bold text-muted-foreground">Command Center Language</Label>
                  <Input defaultValue="Universal En-US" className="glass-card bg-white/5 border-white/10" />
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
           <Card className="glass-card p-8">
              <div className="max-w-2xl space-y-12">
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div className="space-y-1">
                      <h4 className="font-bold text-lg flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-primary" /> CPU Utilization Alert
                      </h4>
                      <p className="text-xs text-muted-foreground">Triggers P1 incident when cluster average exceeds limit</p>
                    </div>
                    <span className="text-2xl font-black text-primary">{cpuThreshold}%</span>
                  </div>
                  <Slider 
                    value={cpuThreshold} 
                    onValueChange={setCpuThreshold} 
                    max={100} 
                    step={1} 
                    className="py-4"
                  />
                </div>

                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div className="space-y-1">
                      <h4 className="font-bold text-lg flex items-center gap-2">
                        <Database className="w-4 h-4 text-secondary" /> RAM Saturation Limit
                      </h4>
                      <p className="text-xs text-muted-foreground">Initializes backup buffer pool upon reaching threshold</p>
                    </div>
                    <span className="text-2xl font-black text-secondary">{ramThreshold}%</span>
                  </div>
                  <Slider 
                    value={ramThreshold} 
                    onValueChange={setRamThreshold} 
                    max={100} 
                    step={1} 
                    className="py-4"
                  />
                </div>
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="glass-card p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Key className="w-5 h-5 text-primary" />
                  <h3 className="text-[10px] font-black uppercase tracking-widest">API Command Keys</h3>
                </div>
                <div className="space-y-4">
                   <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground mb-2">Primary MCP Key</p>
                      <div className="flex gap-2">
                        <Input value="********************************" readOnly className="font-mono text-xs bg-black/40 border-white/5" />
                        <Button variant="outline" size="sm" className="glass-card">Rotate</Button>
                      </div>
                   </div>
                   <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground mb-2">Sentinel Webhook Secret</p>
                      <div className="flex gap-2">
                        <Input value="sk_axora_live_9921_xX99" readOnly className="font-mono text-xs bg-black/40 border-white/5" />
                        <Button variant="outline" size="sm" className="glass-card">Copy</Button>
                      </div>
                   </div>
                </div>
              </Card>

              <Card className="glass-card p-6">
                <div className="flex items-center gap-3 mb-6">
                  <BellRing className="w-5 h-5 text-secondary" />
                  <h3 className="text-[10px] font-black uppercase tracking-widest">Incident Notification</h3>
                </div>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-bold">Email Alerts (P0)</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-bold">Webhook Web Pushover</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-bold">SMS Critical Failover</Label>
                    <Switch />
                  </div>
                </div>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="infrastructure" className="space-y-6">
           <Card className="glass-card p-6">
              <div className="flex items-center gap-3 mb-8">
                 <Network className="w-5 h-5 text-primary" />
                 <h3 className="text-[10px] font-black uppercase tracking-widest">MCP Bridge Configuration</h3>
              </div>
              <div className="space-y-6 max-w-xl">
                 <div className="space-y-2">
                    <Label className="text-xs uppercase font-bold text-muted-foreground">FastAPI Bridge Endpoint</Label>
                    <Input defaultValue="wss://mcp.axora.io/v2/stream" className="glass-card bg-white/5 border-white/10" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-xs uppercase font-bold text-muted-foreground">MongoDB Cluster Connection</Label>
                    <Input defaultValue="mongodb+srv://sentinel-cluster-01.mongodb.net/axora" className="glass-card bg-white/5 border-white/10" />
                 </div>
                 <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
                       <span className="text-sm font-bold">Bridge Connected & Healthy</span>
                    </div>
                    <Button size="sm" variant="outline" className="glass-card">Test Connection</Button>
                 </div>
              </div>
           </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
