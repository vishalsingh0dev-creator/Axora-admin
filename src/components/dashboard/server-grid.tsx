"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Power, Globe, Database, Terminal, ShieldAlert, Loader2 } from 'lucide-react'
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
      case 'web': return <Globe className="w-4 h-4" />
      case 'db': return <Database className="w-4 h-4" />
      case 'auth': return <ShieldAlert className="w-4 h-4" />
      default: return <Terminal className="w-4 h-4" />
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    )
  }

  if (!servers || servers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 glass-card rounded-3xl border-dashed">
        <Terminal className="w-12 h-12 text-muted-foreground mb-4" />
        <p className="text-muted-foreground font-headline uppercase tracking-widest text-xs">No active nodes detected in cluster.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {servers.map(server => (
        <Card key={server.id} className="glass-card group hover:border-primary/30 transition-all">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={cn(
                  "p-2 rounded-lg",
                  server.status === 'online' ? "bg-emerald-500/10 text-emerald-500" : "bg-muted text-muted-foreground"
                )}>
                  {getTypeIcon(server.type || 'web')}
                </div>
                <div>
                  <CardTitle className="text-sm font-headline">{server.name}</CardTitle>
                  <CardDescription className="text-[10px] uppercase tracking-wider">{server.ipAddress}</CardDescription>
                </div>
              </div>
              <Badge variant={server.status === 'online' ? 'default' : 'secondary'} className={cn(
                "text-[9px] font-black uppercase tracking-tighter",
                server.status === 'online' ? "bg-emerald-500 text-white" : ""
              )}>
                {server.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-[10px] uppercase font-bold tracking-widest">
              <span className="text-muted-foreground">Load Index</span>
              <span className="text-primary">Healthy</span>
            </div>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-primary" style={{ width: server.status === 'online' ? '45%' : '0%' }} />
            </div>
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <Power className={cn("w-4 h-4", server.status === 'online' ? "text-emerald-500" : "text-muted-foreground")} />
                <span className="text-xs font-black uppercase tracking-widest">Power Control</span>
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
