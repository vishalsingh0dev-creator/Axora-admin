
"use client"

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Power, Globe, Database, Terminal, ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Server {
  id: string
  name: string
  status: 'online' | 'offline'
  uptime: string
  ip: string
  region: string
  type: 'web' | 'db' | 'auth'
}

const mockServers: Server[] = [
  { id: '1', name: 'Axora-Prod-01', status: 'online', uptime: '14d 2h', ip: '10.0.4.12', region: 'US-East', type: 'web' },
  { id: '2', name: 'Mongo-Cluster-A', status: 'online', uptime: '8d 11h', ip: '10.0.5.2', region: 'US-East', type: 'db' },
  { id: '3', name: 'Auth-Node-Primary', status: 'online', uptime: '45d 6h', ip: '10.0.1.5', region: 'EU-West', type: 'auth' },
  { id: '4', name: 'Sentinel-Backup', status: 'offline', uptime: '0s', ip: '192.168.1.100', region: 'Internal', type: 'auth' },
]

export function ServerGrid() {
  const [servers, setServers] = useState<Server[]>(mockServers)

  const toggleServer = (id: string) => {
    setServers(prev => prev.map(s => {
      if (s.id === id) {
        const newStatus = s.status === 'online' ? 'offline' : 'online'
        return { ...s, status: newStatus }
      }
      return s
    }))
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'web': return <Globe className="w-4 h-4" />
      case 'db': return <Database className="w-4 h-4" />
      case 'auth': return <ShieldAlert className="w-4 h-4" />
      default: return <Terminal className="w-4 h-4" />
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {servers.map(server => (
        <Card key={server.id} className="glass-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={cn(
                  "p-2 rounded-lg",
                  server.status === 'online' ? "bg-emerald-500/10 text-emerald-500" : "bg-muted text-muted-foreground"
                )}>
                  {getTypeIcon(server.type)}
                </div>
                <div>
                  <CardTitle className="text-sm font-headline">{server.name}</CardTitle>
                  <CardDescription className="text-[10px] uppercase tracking-wider">{server.region}</CardDescription>
                </div>
              </div>
              <Badge variant={server.status === 'online' ? 'default' : 'secondary'} className={cn(
                "text-[10px]",
                server.status === 'online' ? "bg-emerald-500 text-white" : ""
              )}>
                {server.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">IP Address</span>
              <span className="font-mono text-primary">{server.ip}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Uptime</span>
              <span>{server.uptime}</span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <Power className={cn("w-4 h-4", server.status === 'online' ? "text-emerald-500" : "text-muted-foreground")} />
                <span className="text-sm font-medium">Control</span>
              </div>
              <Switch 
                checked={server.status === 'online'} 
                onCheckedChange={() => toggleServer(server.id)}
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
