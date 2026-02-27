
"use client"

import React from 'react'
import { StatCard } from '@/components/dashboard/stat-card'
import { LiveMetrics } from '@/components/dashboard/live-metrics'
import { ServerGrid } from '@/components/dashboard/server-grid'
import { useMetrics } from '@/hooks/use-metrics'
import { Users, DollarSign, Cpu, Globe, ArrowUpRight, ArrowDownRight, UserCheck } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

const activeUsersMock = [
  { id: '1', name: 'John Doe', status: 'Online', lastActive: '2m ago', plan: 'Enterprise' },
  { id: '2', name: 'Sarah Chen', status: 'Online', lastActive: '5s ago', plan: 'Pro' },
  { id: '3', name: 'Alex Rivera', status: 'Online', lastActive: 'Just now', plan: 'Free' },
  { id: '4', name: 'Elena Gilbert', status: 'Away', lastActive: '15m ago', plan: 'Pro' },
]

export default function DashboardPage() {
  const { metrics, current } = useMetrics()

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Active Users" 
          value="12,408" 
          subValue="+14% from last month" 
          icon={Users} 
          trend="up"
        />
        <StatCard 
          title="Monthly Revenue" 
          value="$84,232" 
          subValue="+8.2% vs target" 
          icon={DollarSign} 
          trend="up"
          accentColor="bg-emerald-500/10 text-emerald-500"
        />
        <StatCard 
          title="CPU Avg Load" 
          value={`${current?.cpu || 0}%`} 
          subValue="Stable performance" 
          icon={Cpu} 
          trend="neutral"
          accentColor="bg-primary/10 text-primary"
        />
        <StatCard 
          title="Service Uptime" 
          value="99.99%" 
          subValue="Last 30 days" 
          icon={Globe} 
          trend="up"
          accentColor="bg-accent/10 text-accent"
        />
      </div>

      {/* Primary Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <LiveMetrics data={metrics} />
        
        {/* Active Session Summary */}
        <Card className="glass-card lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-xl font-headline">Recent Users</CardTitle>
            <CardDescription>Latest active platform members</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeUsersMock.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center font-bold text-xs">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{user.name}</p>
                      <p className="text-[10px] text-muted-foreground">{user.lastActive}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-bold py-0 h-5 px-2">
                    {user.plan}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Server Management Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-headline font-bold">Server Infrastructure</h2>
            <p className="text-sm text-muted-foreground">Manage and monitor dedicated nodes</p>
          </div>
        </div>
        <ServerGrid />
      </div>

      {/* Footer / Detailed Table */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-xl font-headline">Active Deployment Logs</CardTitle>
          <CardDescription>Global system events and automated triggers</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-white/5">
                <TableHead className="w-[100px]">Node</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Latency</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow className="border-white/5">
                <TableCell className="font-medium text-primary">NY-01</TableCell>
                <TableCell>User Authentication Triggered</TableCell>
                <TableCell><Badge className="bg-emerald-500/10 text-emerald-500 border-none">Success</Badge></TableCell>
                <TableCell className="font-mono text-xs">24ms</TableCell>
                <TableCell className="text-right text-xs text-muted-foreground">12:44:21 PM</TableCell>
              </TableRow>
              <TableRow className="border-white/5">
                <TableCell className="font-medium text-primary">EU-P2</TableCell>
                <TableCell>Database Snapshot Initialized</TableCell>
                <TableCell><Badge className="bg-primary/10 text-primary border-none">Processing</Badge></TableCell>
                <TableCell className="font-mono text-xs">112ms</TableCell>
                <TableCell className="text-right text-xs text-muted-foreground">12:43:05 PM</TableCell>
              </TableRow>
              <TableRow className="border-white/5">
                <TableCell className="font-medium text-primary">JP-S1</TableCell>
                <TableCell>Cache Purge Command</TableCell>
                <TableCell><Badge className="bg-emerald-500/10 text-emerald-500 border-none">Success</Badge></TableCell>
                <TableCell className="font-mono text-xs">8ms</TableCell>
                <TableCell className="text-right text-xs text-muted-foreground">12:42:12 PM</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
