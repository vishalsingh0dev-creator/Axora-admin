
"use client"

import React, { useEffect } from 'react'
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar'
import { LayoutDashboard, Shield, ListTodo, Wallet, Settings, Bell, User, Cpu, LogOut, ShieldAlert, Radio, Activity } from 'lucide-react'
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

  // Real-time check for admin authorization
  const adminDocRef = useMemoFirebase(() => user ? doc(db, 'admins', user.uid) : null, [db, user])
  const { data: adminProfile, isLoading: isAdminLoading } = useDoc(adminDocRef)

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login')
    }
  }, [user, isUserLoading, router])

  const navItems = [
    { title: 'Fleet Overview', icon: LayoutDashboard, href: '/dashboard' },
    { title: 'User Registry', icon: Shield, href: '/dashboard/users' },
    { title: 'Audit Sentinel', icon: ListTodo, href: '/dashboard/logs' },
    { title: 'Finance Core', icon: Wallet, href: '/dashboard/finance' },
    { title: 'Fleet Policy', icon: Settings, href: '/dashboard/settings' },
  ]

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  }

  if (isUserLoading || (user && isAdminLoading)) return (
    <div className="h-screen w-full bg-black flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-2 border-primary/20" />
          <div className="absolute inset-0 w-16 h-16 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
        <div className="text-center">
          <p className="text-[10px] text-primary font-black uppercase tracking-[0.5em] animate-pulse">Initializing Sentinel</p>
          <p className="text-[8px] text-muted-foreground font-bold uppercase tracking-widest mt-2">Establishing Bridge Connection...</p>
        </div>
      </div>
    </div>
  )

  if (user && !isAdminLoading && !adminProfile) {
    return (
      <div className="h-screen w-full bg-black flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mb-8 glow-primary">
          <ShieldAlert className="w-12 h-12 text-primary" />
        </div>
        <h1 className="text-4xl font-black font-headline tracking-tighter text-white uppercase italic mb-3">NODE UNAUTHORIZED</h1>
        <p className="text-muted-foreground text-sm max-w-sm mb-10 leading-relaxed font-medium">
          Logical identity <span className="text-primary">{user.email}</span> is not whitelisted in the Axora Sentinel Administrative Pool. Contact the Root Node for bridge authorization.
        </p>
        <div className="flex gap-4">
          <Button variant="outline" onClick={handleLogout} className="glass-card border-white/10 text-xs font-black uppercase h-12 px-8">
            <LogOut className="w-4 h-4 mr-2" /> Terminate Session
          </Button>
          <Button onClick={() => window.location.reload()} className="bg-primary hover:bg-primary/90 text-white font-black uppercase h-12 px-8 glow-primary">
            Retry Sync
          </Button>
        </div>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-black font-body text-foreground selection:bg-primary/20 selection:text-primary">
        <Sidebar className="glass-sidebar" collapsible="icon">
          <SidebarHeader className="p-8">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shadow-2xl transform rotate-3">
                <Radio className="w-6 h-6 text-black" />
              </div>
              <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="font-headline font-black text-lg tracking-tighter leading-none">SENTINEL</span>
                <span className="text-[9px] text-primary font-black uppercase tracking-widest mt-0.5">Control v4.2</span>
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
                    className={`h-14 rounded-2xl transition-all duration-300 ${pathname === item.href ? 'bg-primary/10 text-primary border border-primary/20' : 'hover:bg-white/5 text-muted-foreground hover:text-white'}`}
                  >
                    <Link href={item.href} className="flex items-center gap-4">
                      <item.icon className={`w-5 h-5 transition-transform duration-300 ${pathname === item.href ? 'scale-110' : ''}`} />
                      <span className="font-black text-[10px] uppercase tracking-widest">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="p-8">
            <div className="group-data-[collapsible=icon]:hidden">
               <div className="glass-card p-5 rounded-3xl relative overflow-hidden border-white/5 bg-gradient-to-br from-card to-primary/10">
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-14 h-14 rounded-full border-2 border-primary/20 p-1 mb-4 flex items-center justify-center">
                       <Activity className="w-6 h-6 text-primary animate-pulse" />
                    </div>
                    <span className="text-2xl font-black font-headline tracking-tighter">98.4%</span>
                    <span className="text-[9px] text-muted-foreground font-black uppercase tracking-[0.2em] mt-1">Uptime Pulse</span>
                  </div>
               </div>
               <button 
                 onClick={handleLogout}
                 className="w-full mt-6 flex items-center justify-center gap-2 text-[9px] font-black uppercase text-white/30 hover:text-primary transition-all duration-300 group"
               >
                 <LogOut className="w-3 h-3 group-hover:-translate-x-1 transition-transform" /> Disconnect Session
               </button>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col h-screen overflow-hidden">
          <header className="flex h-24 items-center px-12 justify-between bg-black/80 backdrop-blur-3xl border-b border-white/5 relative z-50">
             <div className="flex items-center gap-12">
                <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-white/3 border border-white/5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse glow-emerald" />
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">System Live</span>
                </div>
             </div>
             
             <div className="flex items-center gap-8">
                <div className="relative cursor-pointer group transition-transform active:scale-95">
                  <div className="absolute -inset-2 bg-primary/10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity blur-md" />
                  <Bell className="w-5 h-5 text-muted-foreground group-hover:text-white transition-colors relative" />
                  <Badge className="absolute -top-1.5 -right-1.5 w-4 h-4 p-0 flex items-center justify-center bg-primary text-[8px] border-none font-black animate-bounce shadow-[0_0_10px_hsl(var(--primary))]">
                    0
                  </Badge>
                </div>
                
                <div className="flex items-center gap-5 cursor-pointer group pl-6 border-l border-white/5">
                  <div className="flex flex-col items-end group-data-[collapsible=icon]:hidden">
                    <span className="text-xs font-black text-white leading-none uppercase italic">{user?.email?.split('@')[0] || 'Admin'}</span>
                    <span className="text-[9px] text-primary font-black uppercase tracking-tighter mt-1">Root Operator</span>
                  </div>
                  <Avatar className="w-12 h-12 border border-white/10 ring-2 ring-primary/20 glow-primary transition-all duration-500 group-hover:ring-primary/50 group-hover:scale-105 rounded-2xl">
                    <AvatarImage src={`https://picsum.photos/seed/${user?.uid}/100/100`} />
                    <AvatarFallback className="bg-black text-primary font-black">OP</AvatarFallback>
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
