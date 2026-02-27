
"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Power, Globe, Database, Terminal, ShieldAlert, Loader2, Activity, Cpu } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase'
import { collection, query, doc } from 'firebase/firestore'

export function ServerGrid() {
  const db = useFirestore()
  const serversRef = useMemoFirebase(() => collection(db, 'servers'), [db])
  const { data: servers, isLoading } = useCollection(serversRef)

  const toggleServer = (serverId: string, currentStatus: string) => {
    const serverDocRef = doc(db, 'servers', serverId)
    const newStatus = currentStatus === 'online' ? 'offline' : 'online'
    updateDocumentNonBlocking(serverDocRef, { 
      status: newStatus,
      lastStatusUpdate: new Date().toISOString()
    })
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'web': return <Globe className="w-5 h-5" />
      case 'db': return <Database className="w-5 h-5" />
      case 'auth': return <ShieldAlert className="w-5 h-5" />
      default: return <Terminal className="w-5 h-5" />
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    )
  }

  if (!servers || servers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-20 glass-card rounded-[32px] border-dashed bg-white/[0.01]">
        <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mb-8 transform -rotate-12 border border-white/5">
          <Activity className="w-10 h-10 text-muted-foreground opacity-20" />
        </div>
        <p className="text-muted-foreground font-black uppercase tracking-[0.5em] text-[10px] text-center max-w-xs leading-loose">
          AWAITING FLEET PROVISIONING. INITIALIZE BRIDGE TO SYNC NODES.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
      {servers.map(server => (
        <Card key={server.id} className="glass-card group hover:border-primary/40 transition-all duration-500 overflow-hidden bg-black/40">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "p-3 rounded-2xl transition-all duration-500 group-hover:scale-110",
                  server.status === 'online' ? "bg-emerald-500/10 text-emerald-500" : "bg-muted/10 text-muted-foreground"
                )}>
                  {getTypeIcon(server.type || 'web')}
                </div>
                <div>
                  <CardTitle className="text-base font-black font-headline uppercase italic italic tracking-tighter">{server.name}</CardTitle>
                  <CardDescription className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground font-mono mt-1">{server.ipAddress}:{server.port || '8080'}</CardDescription>
                </div>
              </div>
              <Badge variant={server.status === 'online' ? 'default' : 'secondary'} className={cn(
                "text-[9px] font-black uppercase tracking-widest px-3 py-1",
                server.status === 'online' ? "bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]" : "bg-white/10 text-white/40"
              )}>
                {server.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 pt-4">
            <div className="space-y-3">
              <div className="flex justify-between text-[10px] uppercase font-black tracking-[0.2em]">
                <span className="text-muted-foreground">CLUSTER SATURATION</span>
                <span className={server.status === 'online' ? "text-primary" : "text-muted-foreground/30"}>
                  {server.status === 'online' ? 'OPTIMAL' : 'OFFLINE'}
                </span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden p-[1px] border border-white/5">
                <div className={cn(
                  "h-full rounded-full transition-all duration-1000",
                  server.status === 'online' ? "bg-primary shadow-[0_0_10px_hsl(var(--primary))]" : "bg-transparent"
                )} style={{ width: server.status === 'online' ? '32%' : '0%' }} />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-xl bg-white/3 border border-white/5 flex items-center gap-3">
                <Cpu className="w-4 h-4 text-primary opacity-50" />
                <div className="flex flex-col">
                  <span className="text-[8px] font-black text-muted-foreground uppercase">CPU</span>
                  <span className="text-[11px] font-black text-white italic">{server.status === 'online' ? '24%' : '---'}</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/3 border border-white/5 flex items-center gap-3">
                <Database className="w-4 h-4 text-secondary opacity-50" />
                <div className="flex flex-col">
                  <span className="text-[8px] font-black text-muted-foreground uppercase">MEMORY</span>
                  <span className="text-[11px] font-black text-white italic">{server.status === 'online' ? '1.2 GB' : '---'}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/5">
              <div className="flex items-center gap-3">
                <Power className={cn("w-5 h-5 transition-all duration-500", server.status === 'online' ? "text-emerald-500 glow-emerald" : "text-muted-foreground/30")} />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50 group-hover:text-white transition-colors">POWER SYSTEM</span>
              </div>
              <Switch 
                checked={server.status === 'online'} 
                onCheckedChange={() => toggleServer(server.id, server.status)}
                className="data-[state=checked]:bg-emerald-500"
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
