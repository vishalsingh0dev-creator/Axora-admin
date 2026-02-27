
"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { StatCard } from '@/components/dashboard/stat-card'
import { DollarSign, TrendingUp, CreditCard, Loader2, Target, Percent, Wallet } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase'
import { collection, query, limit, orderBy } from 'firebase/firestore'

export default function FinancePage() {
  const db = useFirestore()
  
  // Real-time financial telemetry from Firestore bridge
  const transactionsQuery = useMemoFirebase(() => query(
    collection(db, 'revenueTransactions'), 
    orderBy('transactionDate', 'desc'),
    limit(100)
  ), [db])
  const { data: transactions, isLoading: isTransactionsLoading } = useCollection(transactionsQuery)

  const subscriptionsQuery = useMemoFirebase(() => collection(db, 'subscriptions'), [db])
  const { data: subscriptions, isLoading: isSubsLoading } = useCollection(subscriptionsQuery)

  const isLoading = isTransactionsLoading || isSubsLoading

  // Dynamic SaaS KPI Calculations
  const totalRevenue = transactions?.reduce((acc, curr) => acc + (curr.amount || 0), 0) || 0
  const activeSubs = subscriptions?.filter(s => s.status === 'active').length || 0
  
  // Monthly goal target (Example: $80k)
  const monthlyGoal = 80000 
  const currentMonthRevenue = transactions?.filter(t => {
    const d = new Date(t.transactionDate)
    const now = new Date()
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).reduce((acc, curr) => acc + (curr.amount || 0), 0) || 0
  
  const goalSaturation = monthlyGoal > 0 ? (currentMonthRevenue / monthlyGoal) * 100 : 0
  const arr = currentMonthRevenue * 12
  const aov = transactions && transactions.length > 0 ? totalRevenue / transactions.length : 0

  const revenueData = transactions?.slice(0, 12).map(t => ({ 
    month: new Date(t.transactionDate).toLocaleDateString(undefined, { month: 'short' }), 
    amount: t.amount 
  })).reverse() || []

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto animate-in fade-in duration-700">
      <div className="flex items-center gap-4 mb-2">
         <Wallet className="w-8 h-8 text-primary" />
         <h1 className="text-4xl font-black font-headline tracking-tighter text-white uppercase italic">FINANCE CORE</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Annual Recurring Revenue" 
          value={isLoading ? "---" : `$${arr.toLocaleString()}`} 
          subValue="+0% YoY" 
          icon={TrendingUp} 
          trend="neutral" 
          accentColor="bg-primary/10 text-primary"
        />
        <StatCard 
          title="Churn Rate" 
          value={isLoading ? "---" : "0.0%"} 
          subValue="-0.0% from last month" 
          icon={Percent} 
          trend="neutral" 
          accentColor="bg-accent/10 text-accent" 
        />
        <StatCard 
          title="Avg Order Value" 
          value={isLoading ? "---" : `$${aov.toFixed(2)}`} 
          subValue="Per active customer" 
          icon={DollarSign} 
          trend="neutral" 
          accentColor="bg-secondary/10 text-secondary"
        />
        <StatCard 
          title="Monthly Goal" 
          value={isLoading ? "---" : `${goalSaturation.toFixed(1)}%`} 
          subValue={`$${currentMonthRevenue.toLocaleString()} / $${monthlyGoal.toLocaleString()}`} 
          icon={Target} 
          trend="neutral" 
          accentColor="bg-emerald-500/10 text-emerald-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="glass-card lg:col-span-2 bg-black/40">
          <CardHeader>
            <CardTitle className="font-headline text-white uppercase italic text-xl tracking-tighter">FINANCIAL TELEMETRY STREAM</CardTitle>
            <CardDescription className="text-[10px] uppercase font-black tracking-[0.3em] text-muted-foreground">SaaS Revenue Synchronization</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] flex items-center justify-center">
              {isLoading ? (
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
              ) : revenueData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: 'rgba(255,255,255,0.2)', fontSize: 9}}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: 'rgba(255,255,255,0.2)', fontSize: 9}}
                      tickFormatter={(v) => `$${v}`}
                    />
                    <Tooltip 
                      cursor={{fill: 'rgba(255,255,255,0.01)'}}
                      contentStyle={{ 
                        backgroundColor: '#000', 
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderRadius: '16px',
                        fontSize: '10px',
                        textTransform: 'uppercase',
                        fontWeight: '900'
                      }}
                    />
                    <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 rounded-3xl border border-white/5 bg-white/3 flex items-center justify-center mx-auto">
                    <TrendingUp className="w-8 h-8 text-white/10" />
                  </div>
                  <div>
                    <p className="text-[10px] text-white font-black uppercase tracking-[0.5em]">Finance Node Offline</p>
                    <p className="text-[8px] text-muted-foreground font-bold uppercase tracking-widest mt-2">Awaiting Logical Bridge Transaction...</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card bg-black/40">
          <CardHeader>
            <CardTitle className="font-headline text-white uppercase italic text-xl tracking-tighter">SUBSCRIPTION MIX</CardTitle>
            <CardDescription className="text-[10px] uppercase font-black tracking-[0.3em] text-muted-foreground">Active logical profile distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex flex-col items-center justify-center">
               {isLoading ? (
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              ) : activeSubs > 0 ? (
                <div className="text-center space-y-6">
                  <div className="relative">
                    <div className="w-32 h-32 rounded-full border-4 border-primary shadow-[0_0_20px_hsl(var(--primary)/0.2)] flex items-center justify-center">
                       <span className="text-3xl font-black text-white">{activeSubs}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em]">Active Subscriptions</p>
                    <p className="text-[8px] text-primary font-black uppercase tracking-widest mt-1">Real-time sync active</p>
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-6">
                  <div className="relative">
                    <div className="w-32 h-32 rounded-full border-4 border-white/5 border-t-primary animate-spin mx-auto" style={{ animationDuration: '3s' }} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <CreditCard className="w-6 h-6 text-white/20" />
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em]">Logical Sync Active</p>
                    <p className="text-[8px] text-primary font-black uppercase tracking-widest mt-1">Waiting for Subscription Data</p>
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-3 mt-6">
              {['Enterprise', 'Pro', 'Standard'].map((plan, i) => {
                const count = subscriptions?.filter(s => s.status === 'active' && s.planId === plan.toLowerCase()).length || 0
                const percent = activeSubs > 0 ? Math.round((count / activeSubs) * 100) : 0
                return (
                  <div key={plan} className="flex items-center justify-between p-3 rounded-xl bg-white/3 border border-white/5">
                     <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-primary shadow-[0_0_8px_hsl(var(--primary))]' : i === 1 ? 'bg-accent' : 'bg-secondary'}`} />
                        <span className="text-[10px] font-black uppercase text-white tracking-widest">{plan}</span>
                     </div>
                     <span className="text-[10px] font-black text-muted-foreground">{percent}%</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
