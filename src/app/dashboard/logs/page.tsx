
"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, ShieldCheck, ShieldAlert, Terminal, RefreshCcw, Filter, Download } from 'lucide-react'
import { cn } from '@/lib/utils'

// Mock data reflecting the backend.json entities
const mockLogs = [
  { id: 'LOG-8821', type: 'Admin', user: 'admin@axora.io', event: 'System Login', status: 'success', ip: '192.168.1.45', time: 'Just now' },
  { id: 'LOG-8820', type: 'Client', user: 'j.doe@user.com', event: 'App Auth', status: 'success', ip: '104.22.1.9', time: '2m ago' },
  { id: 'LOG-8819', type: 'Admin', user: 'root@axora.io', event: 'Node Restart', status: 'failure', ip: '192.168.1.1', time: '5m ago' },
  { id: 'LOG-8818', type: 'Client', user: 's.chen@tech.tw', event: 'Plan Upgrade', status: 'success', ip: '203.11.4.2', time: '12m ago' },
  { id: 'LOG-8817', type: 'Admin', user: 'sec_ops@axora.io', event: 'IP Whitelist Update', status: 'success', ip: '192.168.1.12', time: '1h ago' },
  { id: 'LOG-8816', type: 'Client', user: 'guest_442', event: 'Login Attempt', status: 'failure', ip: '45.1.22.88', time: '2h ago' },
]

export default function AuditLogsPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = () => {
    setIsRefreshing(true)
    setTimeout(() => setIsRefreshing(false), 800)
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black font-headline tracking-tighter text-white uppercase">Audit Sentinel</h1>
          <p className="text-muted-foreground text-sm font-medium">Immutable sequence of administrative and user telemetry</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" size="sm" className="glass-card border-white/10" onClick={handleRefresh}>
            <RefreshCcw className={cn("w-4 h-4 mr-2", isRefreshing && "animate-spin")} /> Refresh
          </Button>
          <Button variant="outline" size="sm" className="glass-card border-white/10">
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-9 space-y-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Query logs by ID, user or event type..." 
                className="pl-10 glass-card bg-card/40 border-white/10 h-11"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="ghost" className="hover:bg-white/5 border border-white/5">
              <Filter className="w-4 h-4 mr-2" /> Filters
            </Button>
          </div>

          <Card className="glass-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-white/5 bg-white/5">
                  <TableHead className="py-4 pl-6 text-[10px] font-black uppercase tracking-widest">Event ID</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Access Type</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Identified Entity</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Operation</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Network Origin</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-right pr-6">Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockLogs.map((log) => (
                  <TableRow key={log.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                    <TableCell className="py-4 pl-6 font-mono text-xs text-primary">{log.id}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn(
                        "text-[9px] uppercase font-bold",
                        log.type === 'Admin' ? 'border-primary text-primary bg-primary/5' : 'border-secondary text-secondary bg-secondary/5'
                      )}>
                        {log.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm font-medium">{log.user}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {log.status === 'success' ? (
                          <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 text-destructive" />
                        )}
                        <span className="text-xs">{log.event}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-[11px] text-muted-foreground">{log.ip}</TableCell>
                    <TableCell className="text-right pr-6 text-xs text-muted-foreground font-medium">{log.time}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>

        <div className="col-span-12 lg:col-span-3 space-y-6">
          <Card className="glass-card p-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Security Overview</h3>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <p className="text-[10px] uppercase font-bold text-emerald-500 tracking-tighter">System Integrity</p>
                <p className="text-xl font-black text-white">99.9%</p>
                <div className="h-1 w-full bg-emerald-500/20 rounded-full mt-2">
                  <div className="h-full bg-emerald-500 w-[99.9%] rounded-full" />
                </div>
              </div>
              <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                <p className="text-[10px] uppercase font-bold text-primary tracking-tighter">Threat Level</p>
                <p className="text-xl font-black text-white">LOW</p>
                <p className="text-[8px] text-muted-foreground mt-1 uppercase">Sentinel monitoring active</p>
              </div>
            </div>
          </Card>

          <Card className="glass-card p-6">
             <div className="flex items-center gap-3 mb-4">
                <Terminal className="w-4 h-4 text-primary" />
                <h3 className="text-[10px] font-black uppercase tracking-widest">Active Watchers</h3>
             </div>
             <div className="space-y-3">
                {[
                  { name: 'Firewall-D', status: 'Online' },
                  { name: 'MCP-Bridge', status: 'Active' },
                  { name: 'Auth-Guard', status: 'Syncing' }
                ].map((watcher) => (
                  <div key={watcher.name} className="flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground">{watcher.name}</span>
                    <span className="text-primary font-black uppercase">{watcher.status}</span>
                  </div>
                ))}
             </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
