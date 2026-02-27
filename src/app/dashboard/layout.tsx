
"use client"

import React, { useEffect } from 'react'
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar'
import { LayoutDashboard, Shield, ListTodo, Wallet, Settings, Bell, Radio, Activity, LogOut, ShieldAlert, Terminal, Monitor, Cpu } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase } from '@/firebase'
import { signOut } from 'firebase/auth'
import { doc } from 'firebase/firestore'
import { Button } from '@/components/ui/button'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isUserLoading } = useUser()
  const auth = useAuth()
  const db = useFirestore()

  const adminDocRef = useMemoFirebase(() => user ? doc(db, 'admins', user.uid) : null, [db, user])
  const { data: adminProfile, isLoading: isAdminLoading } = useDoc(adminDocRef)

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login')
    }
  }, [user, isUserLoading, router])

  const navItems = [
    { title: 'STATION CORE', icon: LayoutDashboard, href: '/dashboard' },
    { title: 'ENTITY REGISTRY', icon: Shield, href: '/dashboard/users' },
    { title: 'AUDIT STREAM', icon: ListTodo, href: '/dashboard/logs' },
    { title: 'FINANCE CORE', icon: Wallet, href: '/dashboard/finance' },
    { title: 'FLEET MATRIX', icon: Settings, href: '/dashboard/settings' },
  ]

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  }

  if (isUserLoading || (user && isAdminLoading)) return (
    <div className="h-screen w-full bg-black flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <div className="relative">
          <div className="w-20 h-20 rounded-full border-2 border-primary/10" />
          <div className="absolute inset-0 w-20 h-20 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
        <div className="text-center">
          <p className="text-[11px] text-primary font-black uppercase tracking-[0.6em] animate-pulse">INITIALIZING CORE</p>
          <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest mt-3 opacity-50">Establishing Bridge Connection...</p>
        </div>
      </div>
    </div>
  )

  if (user && !isAdminLoading && !adminProfile) {
    return (
      <div className="h-screen w-full bg-black flex flex-col items-center justify-center p-6 text-center">
        <div className="w-28 h-28 rounded-3xl bg-primary/5 border border-primary/20 flex items-center justify-center mb-10 glow-primary transform rotate-12">
          <ShieldAlert className="w-14 h-14 text-primary" />
        </div>
        <h1 className="text-5xl font-black font-headline tracking-tighter text-white uppercase italic mb-4">NODE UNAUTHORIZED</h1>
        <p className="text-muted-foreground text-sm max-w-sm mb-12 leading-relaxed font-medium uppercase tracking-widest text-[10px]">
          Identity <span className="text-primary font-black">{user.email}</span> is not whitelisted in the Sentinel Pool.
        </p>
        <div className="flex gap-6">
          <button onClick={handleLogout} className="text-xs font-black uppercase tracking-widest text-white/40 hover:text-white transition-all">
            TERMINATE SESSION
          </button>
          <Button onClick={() => window.location.reload()} className="bg-white text-black hover:bg-white/90 font-black uppercase px-10 h-14 rounded-2xl glow-primary tracking-widest">
            RETRY SYNC
          </Button>
        </div>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-black font-body text-foreground selection:bg-primary/20 selection:text-primary overflow-hidden">
        <Sidebar className="glass-sidebar" collapsible="icon">
          <SidebarHeader className="p-8">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-2xl transform rotate-3">
                <Terminal className="w-6 h-6 text-black" />
              </div>
              <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="font-headline font-black text-xl tracking-tighter leading-none italic uppercase">AXORA STATION</span>
                <span className="text-[8px] text-primary font-black uppercase tracking-[0.4em] mt-1 opacity-80">CONTROL v4.0</span>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="px-4">
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title} className="mb-2">
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    tooltip={item.title}
                    className={`h-12 rounded-xl transition-all duration-300 ${pathname === item.href ? 'bg-primary/10 text-primary border border-primary/20' : 'hover:bg-white/5 text-muted-foreground hover:text-white'}`}
                  >
                    <Link href={item.href} className="flex items-center gap-4">
                      <item.icon className={`w-5 h-5 transition-all duration-300 ${pathname === item.href ? 'scale-110' : ''}`} />
                      <span className="font-black text-[9px] uppercase tracking-[0.2em]">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="p-6">
            <div className="group-data-[collapsible=icon]:hidden">
               <div className="glass-card p-4 rounded-2xl relative overflow-hidden border-white/5 bg-gradient-to-br from-card to-primary/5">
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-10 h-10 rounded-full border border-primary/20 p-1 mb-2 flex items-center justify-center">
                       <Activity className="w-4 h-4 text-primary animate-pulse" />
                    </div>
                    <span className="text-xl font-black font-headline tracking-tighter italic">98.4%</span>
                    <span className="text-[8px] text-muted-foreground font-black uppercase tracking-[0.2em]">UPTIME PULSE</span>
                  </div>
               </div>
               <button 
                 onClick={handleLogout}
                 className="w-full mt-6 flex items-center justify-center gap-2 text-[9px] font-black uppercase tracking-[0.3em] text-white/20 hover:text-primary transition-all group"
               >
                 <LogOut className="w-3 h-3 group-hover:-translate-x-0.5 transition-transform" /> TERMINATE
               </button>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col h-screen overflow-hidden border-l border-white/5">
          <header className="flex h-20 items-center px-8 justify-between bg-black/40 backdrop-blur-3xl border-b border-white/5 relative z-50">
             <div className="flex items-center gap-8">
                <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/3 border border-white/10">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]" />
                  <span className="text-[9px] font-black uppercase tracking-[0.3em] text-emerald-500">LIVE BRIDGE SIGNAL</span>
                </div>
                <div className="hidden md:flex items-center gap-6">
                   <div className="flex flex-col">
                      <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest">MASTER NODE</span>
                      <span className="text-[10px] text-white font-bold uppercase tracking-tight font-mono">AX-ROOT-PRIME</span>
                   </div>
                   <div className="h-6 w-px bg-white/10" />
                   <div className="flex flex-col">
                      <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest">SIGNAL LATENCY</span>
                      <span className="text-[10px] text-primary font-bold uppercase tracking-tight font-mono">2.4ms</span>
                   </div>
                </div>
             </div>
             
             <div className="flex items-center gap-6">
                <div className="relative cursor-pointer group transition-all active:scale-95">
                  <Bell className="w-5 h-5 text-muted-foreground group-hover:text-white transition-colors" />
                  <Badge className="absolute -top-1.5 -right-1.5 w-4 h-4 p-0 flex items-center justify-center bg-primary text-[8px] border-none font-black">
                    0
                  </Badge>
                </div>
                
                <div className="flex items-center gap-4 cursor-pointer group pl-6 border-l border-white/10">
                  <div className="flex flex-col items-end group-data-[collapsible=icon]:hidden">
                    <span className="text-[11px] font-black text-white leading-none uppercase italic tracking-tighter">{user?.email?.split('@')[0] || 'OPERATOR'}</span>
                    <span className="text-[8px] text-primary font-black uppercase tracking-widest mt-1 opacity-80">ROOT LEVEL</span>
                  </div>
                  <Avatar className="w-10 h-10 border border-white/10 ring-2 ring-primary/5 transition-all group-hover:ring-primary/20 rounded-xl">
                    <AvatarImage src={`https://picsum.photos/seed/${user?.uid}/100/100`} />
                    <AvatarFallback className="bg-black text-primary font-black text-sm italic">OP</AvatarFallback>
                  </Avatar>
                </div>
             </div>
          </header>

          <div className="flex-1 overflow-y-auto p-8 bg-black scrollbar-hide">
            <div className="max-w-[1600px] mx-auto">
              {children}
            </div>
          </div>
          
          <footer className="h-8 bg-black border-t border-white/5 px-8 flex items-center justify-between">
             <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                   <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest">CPU: 0%</span>
                </div>
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-secondary" />
                   <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest">MEMORY: 0%</span>
                </div>
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                   <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest">GPU: 0%</span>
                </div>
             </div>
             <div className="flex items-center gap-4">
                <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest font-mono">STATION_ID: {user?.uid.substring(0, 8)}</span>
                <span className="text-[8px] text-primary font-black uppercase tracking-[0.3em] animate-pulse">BRIDGE_SYNC_OK</span>
             </div>
          </footer>
        </main>
      </div>
    </SidebarProvider>
  )
}
