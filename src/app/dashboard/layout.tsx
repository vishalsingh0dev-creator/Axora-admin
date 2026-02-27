"use client"

import React, { useEffect } from 'react'
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar'
import { LayoutDashboard, Shield, ListTodo, Wallet, Settings, Bell, LogOut, ShieldAlert, Terminal, Activity, Monitor } from 'lucide-react'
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
      <div className="flex flex-col items-center gap-8">
        <div className="relative">
          <div className="w-24 h-24 rounded-full border-4 border-primary/5" />
          <div className="absolute inset-0 w-24 h-24 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Monitor className="w-8 h-8 text-primary animate-pulse" />
          </div>
        </div>
        <div className="text-center">
          <p className="text-[12px] text-primary font-black uppercase tracking-[0.8em] animate-pulse">INITIALIZING CORE</p>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-4 opacity-40 italic">Securing Bridge Handshake...</p>
        </div>
      </div>
    </div>
  )

  if (user && !isAdminLoading && !adminProfile) {
    return (
      <div className="h-screen w-full bg-black flex flex-col items-center justify-center p-6 text-center">
        <div className="w-32 h-32 rounded-[40px] bg-primary/5 border border-primary/20 flex items-center justify-center mb-12 glow-primary transform rotate-12 transition-transform hover:rotate-0 duration-500">
          <ShieldAlert className="w-16 h-16 text-primary" />
        </div>
        <h1 className="text-4xl font-black font-headline tracking-tighter text-white uppercase italic mb-6 text-center leading-none">NODE UNAUTHORIZED</h1>
        <p className="text-muted-foreground text-sm max-w-sm mb-14 leading-relaxed font-bold uppercase tracking-widest text-[11px] opacity-70">
          Identity <span className="text-primary font-black">{user.email}</span> is not whitelisted in the Station Admin Pool.
        </p>
        <div className="flex gap-10 items-center">
          <button onClick={handleLogout} className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 hover:text-white transition-all border-b border-transparent hover:border-white/20 pb-1">
            TERMINATE SESSION
          </button>
          <Button onClick={() => window.location.reload()} className="bg-white text-black hover:bg-white/90 font-black uppercase px-12 h-16 rounded-[20px] glow-primary tracking-[0.3em] text-xs">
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
          <SidebarHeader className="p-6 pb-10">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-2xl transform rotate-6 border-b-4 border-black/20">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="font-headline font-black text-base tracking-tighter leading-none italic uppercase text-white">AXORA STATION CONTROL</span>
                <span className="text-[8px] text-primary font-black uppercase tracking-[0.5em] mt-1 opacity-90">SECURE NODE v4.5</span>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="px-5">
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title} className="mb-2">
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    tooltip={item.title}
                    className={`h-12 rounded-xl transition-all duration-300 ${pathname === item.href ? 'bg-primary/10 text-primary border border-primary/20 shadow-lg' : 'hover:bg-white/5 text-muted-foreground hover:text-white border border-transparent'}`}
                  >
                    <Link href={item.href} className="flex items-center gap-4">
                      <item.icon className={`w-5 h-5 transition-all duration-500 ${pathname === item.href ? 'scale-110 drop-shadow-[0_0_8px_hsl(var(--primary)/0.5)]' : ''}`} />
                      <span className="font-black text-[9px] uppercase tracking-[0.2em] italic">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="p-6">
            <div className="group-data-[collapsible=icon]:hidden">
               <div className="glass-card p-5 rounded-2xl relative overflow-hidden border-white/5 bg-gradient-to-br from-card to-primary/5 group/pulse">
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-10 h-10 rounded-full border border-primary/20 p-1 mb-3 flex items-center justify-center group-hover/pulse:scale-110 transition-transform duration-500">
                       <Activity className="w-4 h-4 text-primary animate-pulse" />
                    </div>
                    <span className="text-xl font-black font-headline tracking-tighter italic text-white leading-none">99.9%</span>
                    <span className="text-[8px] text-muted-foreground font-black uppercase tracking-[0.3em] mt-1">STATION UPTIME</span>
                  </div>
               </div>
               <button 
                 onClick={handleLogout}
                 className="w-full mt-6 flex items-center justify-center gap-2 text-[9px] font-black uppercase tracking-[0.4em] text-white/20 hover:text-primary transition-all group/logout"
               >
                 <LogOut className="w-3.5 h-3.5 group-hover/logout:-translate-x-1 transition-transform" /> TERMINATE
               </button>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col h-screen overflow-hidden border-l border-white/5">
          <header className="flex h-20 items-center px-8 justify-between bg-black/40 backdrop-blur-3xl border-b border-white/5 relative z-50">
             <div className="flex items-center gap-8">
                <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/3 border border-white/10 shadow-inner">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_12px_#10b981]" />
                  <span className="text-[9px] font-black uppercase tracking-[0.4em] text-emerald-500">BRIDGE SIGNAL</span>
                </div>
                <div className="hidden lg:flex items-center gap-8">
                   <div className="flex flex-col">
                      <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest opacity-60 leading-none">MASTER NODE</span>
                      <span className="text-[10px] text-white font-bold uppercase tracking-tight font-mono italic">AX-ROOT-PRIME</span>
                   </div>
                   <div className="h-6 w-px bg-white/10" />
                   <div className="flex flex-col">
                      <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest opacity-60 leading-none">LATENCY</span>
                      <span className="text-[10px] text-primary font-bold uppercase tracking-tight font-mono">2.4ms</span>
                   </div>
                </div>
             </div>
             
             <div className="flex items-center gap-6">
                <div className="relative cursor-pointer group transition-all active:scale-90">
                  <Bell className="w-5 h-5 text-muted-foreground group-hover:text-white transition-colors" />
                  <Badge className="absolute -top-1.5 -right-1.5 w-4 h-4 p-0 flex items-center justify-center bg-primary text-[8px] border-none font-black shadow-lg">
                    0
                  </Badge>
                </div>
                
                <div className="flex items-center gap-4 cursor-pointer group pl-6 border-l border-white/10">
                  <div className="flex flex-col items-end group-data-[collapsible=icon]:hidden">
                    <span className="text-[11px] font-black text-white leading-none uppercase italic tracking-tighter">{user?.email?.split('@')[0] || 'OPERATOR'}</span>
                    <span className="text-[8px] text-primary font-black uppercase tracking-[0.3em] mt-1 opacity-80">ROOT LEVEL</span>
                  </div>
                  <Avatar className="w-10 h-10 border border-white/10 ring-2 ring-primary/5 transition-all group-hover:ring-primary/20 rounded-xl overflow-hidden shadow-2xl">
                    <AvatarImage src={`https://picsum.photos/seed/${user?.uid}/100/100`} />
                    <AvatarFallback className="bg-black text-primary font-black text-xs italic">OP</AvatarFallback>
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
                   <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary))]" />
                   <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest">CPU: 0%</span>
                </div>
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-secondary shadow-[0_0_8px_hsl(var(--secondary))]" />
                   <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest">MEMORY: 0%</span>
                </div>
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_8px_hsl(var(--accent))]" />
                   <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest">GPU: 0%</span>
                </div>
             </div>
             <div className="flex items-center gap-4">
                <span className="text-[8px] text-muted-foreground font-black uppercase tracking-widest font-mono opacity-40">STATION_ID: {user?.uid.substring(0, 12)}</span>
                <div className="flex items-center gap-1.5">
                   <span className="text-[8px] text-primary font-black uppercase tracking-[0.4em] animate-pulse">BRIDGE_OK</span>
                </div>
             </div>
          </footer>
        </main>
      </div>
    </SidebarProvider>
  )
}
