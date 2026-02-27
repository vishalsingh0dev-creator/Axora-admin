"use client"

import React, { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, ShieldCheck, ShieldAlert, Terminal, RefreshCcw, Filter, Download, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase'
import { collection, query, orderBy, limit } from 'firebase/firestore'

export default function AuditLogsPage() {
  const db = useFirestore()
  const [searchTerm, setSearchTerm] = useState('')
  const [isRefreshing, setIsRefreshing] = useState(false)

  const logsQuery = useMemoFirebase(() => query(
    collection(db, 'adminLoginEvents'), 
    orderBy('loginDateTime', 'desc'), 
    limit(50)
  ), [db])
  const { data: logs, isLoading } = useCollection(logsQuery)

  const handleRefresh = () => {
    setIsRefreshing(true)
    setTimeout(() => setIsRefreshing(false), 800)
  }

  const filteredLogs = logs?.filter(log => 
    log.adminIdentifier?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    log.status?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black font-headline tracking-tighter text-white uppercase">Audit Sentinel</h1>
          <p className="text-muted-foreground text-sm font-medium">Immutable sequence of administrative and user telemetry</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" size="sm" className="glass-card border-white/10 text-white" onClick={handleRefresh}>
            <RefreshCcw className={cn("w-4 h-4 mr-2", isRefreshing && "animate-spin")} /> Refresh
          </Button>
          <Button variant="outline" size="sm" className="glass-card border-white/10 text-white">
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
                placeholder="Query logs by ID, identifier or status..." 
                className="pl-10 glass-card bg-card/40 border-white/10 h-11 text-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="ghost" className="hover:bg-white/5 border border-white/5 text-white">
              <Filter className="w-4 h-4 mr-2" /> Filters
            </Button>
          </div>

          <Card className="glass-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-white/5 bg-white/5">
                  <TableHead className="py-4 pl-6 text-[10px] font-black uppercase tracking-widest">Access Type</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Identified Entity</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Operation</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Network Origin</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-right pr-6">Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-64 text-center">
                      <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                    </TableCell>
                  </TableRow>
                ) : filteredLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-64 text-center text-muted-foreground uppercase text-[10px] tracking-widest">
                      Awaiting sentinel telemetry stream...
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLogs.map((log) => (
                    <TableRow key={log.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                      <TableCell className="pl-6">
                        <Badge variant="outline" className="text-[9px] uppercase font-bold border-primary text-primary bg-primary/5">
                          Admin
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm font-medium text-white">{log.adminIdentifier}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-white">
                          {log.status === 'success' ? (
                            <ShieldCheck className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <ShieldAlert className="w-4 h-4 text-destructive" />
                          )}
                          <span className="text-xs uppercase font-bold">{log.status === 'success' ? 'Authorized' : 'Rejected'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-[11px] text-muted-foreground">{log.ipAddress}</TableCell>
                      <TableCell className="text-right pr-6 text-xs text-muted-foreground font-medium">
                        {new Date(log.loginDateTime).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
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
            </div>
          </Card>

          <Card className="glass-card p-6">
             <div className="flex items-center gap-3 mb-4">
                <Terminal className="w-4 h-4 text-primary" />
                <h3 className="text-[10px] font-black uppercase tracking-widest text-white">Active Watchers</h3>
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
