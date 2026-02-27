
"use client"

import React, { useEffect } from 'react'
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar'
import { LayoutDashboard, Shield, ListTodo, Wallet, Settings, Bell, Radio, Activity, LogOut, ShieldAlert } from 'lucide-react'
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
    { title: 'SENTINEL CORE', icon: LayoutDashboard, href: '/dashboard' },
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
      <div className="flex min-h-screen w-full bg-black font-body text-foreground selection:bg-primary/20 selection:text-primary overflow-hidden">
        <Sidebar className="glass-sidebar" collapsible="icon">
          <SidebarHeader className="p-10">
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-2xl transform rotate-3 scale-110">
                <Radio className="w-7 h-7 text-black" />
              </div>
              <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="font-headline font-black text-2xl tracking-tighter leading-none italic">SENTINEL</span>
                <span className="text-[9px] text-primary font-black uppercase tracking-[0.4em] mt-1.5 opacity-80">CORE MATRIX v4.0</span>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="px-6">
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title} className="mb-4">
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    tooltip={item.title}
                    className={`h-16 rounded-2xl transition-all duration-500 ${pathname === item.href ? 'bg-primary/10 text-primary border border-primary/20 shadow-[0_0_20px_rgba(255,0,127,0.05)]' : 'hover:bg-white/5 text-muted-foreground hover:text-white'}`}
                  >
                    <Link href={item.href} className="flex items-center gap-5">
                      <item.icon className={`w-6 h-6 transition-all duration-500 ${pathname === item.href ? 'scale-110 rotate-3' : 'group-hover:scale-110'}`} />
                      <span className="font-black text-[10px] uppercase tracking-[0.3em]">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="p-10">
            <div className="group-data-[collapsible=icon]:hidden">
               <div className="glass-card p-6 rounded-3xl relative overflow-hidden border-white/5 bg-gradient-to-br from-card to-primary/5">
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full border-2 border-primary/10 p-1 mb-5 flex items-center justify-center">
                       <Activity className="w-7 h-7 text-primary animate-pulse" />
                    </div>
                    <span className="text-3xl font-black font-headline tracking-tighter italic">99.9%</span>
                    <span className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em] mt-2">UPTIME PULSE</span>
                  </div>
               </div>
               <button 
                 onClick={handleLogout}
                 className="w-full mt-8 flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-white/20 hover:text-primary transition-all duration-500 group"
               >
                 <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> DISCONNECT
               </button>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col h-screen overflow-hidden">
          <header className="flex h-28 items-center px-12 justify-between bg-black/40 backdrop-blur-3xl border-b border-white/5 relative z-50">
             <div className="flex items-center gap-12">
                <div className="flex items-center gap-4 px-6 py-3 rounded-2xl bg-white/3 border border-white/10">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse glow-emerald shadow-[0_0_15px_#10b981]" />
                  <span className="text-[11px] font-black uppercase tracking-[0.4em] text-emerald-500">LIVE BRIDGE SIGNAL</span>
                </div>
             </div>
             
             <div className="flex items-center gap-10">
                <div className="relative cursor-pointer group transition-all active:scale-95">
                  <Bell className="w-6 h-6 text-muted-foreground group-hover:text-white transition-colors" />
                  <Badge className="absolute -top-2 -right-2 w-5 h-5 p-0 flex items-center justify-center bg-primary text-[9px] border-none font-black shadow-[0_0_15px_hsl(var(--primary))]">
                    0
                  </Badge>
                </div>
                
                <div className="flex items-center gap-6 cursor-pointer group pl-10 border-l border-white/10">
                  <div className="flex flex-col items-end group-data-[collapsible=icon]:hidden">
                    <span className="text-sm font-black text-white leading-none uppercase italic tracking-tighter">{user?.email?.split('@')[0] || 'OPERATOR'}</span>
                    <span className="text-[10px] text-primary font-black uppercase tracking-widest mt-1.5 opacity-80">ROOT LEVEL ACCESS</span>
                  </div>
                  <Avatar className="w-14 h-14 border border-white/10 ring-4 ring-primary/5 glow-primary transition-all duration-700 group-hover:ring-primary/20 group-hover:scale-105 rounded-2xl">
                    <AvatarImage src={`https://picsum.photos/seed/${user?.uid}/100/100`} />
                    <AvatarFallback className="bg-black text-primary font-black text-xl italic">OP</AvatarFallback>
                  </Avatar>
                </div>
             </div>
          </header>

          <div className="flex-1 overflow-y-auto p-12 bg-black scrollbar-hide">
            <div className="max-w-[1600px] mx-auto">
              {children}
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}
