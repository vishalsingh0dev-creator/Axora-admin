"use client"

import React from 'react'
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar'
import { LayoutDashboard, Shield, ListTodo, Wallet, Settings, Bell, User, Cpu } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  const navItems = [
    { title: 'Fleet Overview', icon: LayoutDashboard, href: '/dashboard' },
    { title: 'User Analytics', icon: Shield, href: '/dashboard/users' },
    { title: 'Audit Logs', icon: ListTodo, href: '/dashboard/logs' },
    { title: 'Financials', icon: Wallet, href: '/dashboard/finance' },
    { title: 'System Config', icon: Settings, href: '/dashboard/settings' },
  ]

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-black font-body text-foreground">
        <Sidebar className="glass-sidebar" collapsible="icon">
          <SidebarHeader className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center glow-primary">
                <Cpu className="w-6 h-6 text-white" />
              </div>
              <span className="font-headline font-black text-xl tracking-tighter group-data-[collapsible=icon]:hidden">
                AXORA SENTINEL
              </span>
            </div>
            <div className="mt-8 px-2 group-data-[collapsible=icon]:hidden">
              <p className="text-[10px] font-bold text-muted-foreground tracking-[0.2em] uppercase mb-4">Command Center</p>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="px-3">
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title} className="mb-2">
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    tooltip={item.title}
                    className="h-12 hover:bg-white/5 transition-all rounded-xl"
                  >
                    <Link href={item.href} className="flex items-center gap-4">
                      <item.icon className={`w-5 h-5 ${pathname === item.href ? 'text-primary' : 'text-muted-foreground'}`} />
                      <span className="font-medium text-sm">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="p-6">
            <div className="group-data-[collapsible=icon]:hidden">
               <div className="glass-card p-4 rounded-2xl relative overflow-hidden border-white/10 bg-gradient-to-br from-card to-primary/5">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full -mr-8 -mt-8 blur-2xl" />
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full border-2 border-primary/30 p-1 mb-3">
                       <div className="w-full h-full rounded-full border-t-2 border-primary animate-spin" style={{ animationDuration: '3s' }} />
                    </div>
                    <span className="text-xl font-bold font-headline mb-1">98.4%</span>
                    <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Uptime Score</span>
                    <p className="text-[8px] text-primary font-black mt-3 uppercase tracking-tighter">Enterprise Grade</p>
                  </div>
               </div>
               <p className="text-[8px] text-muted-foreground mt-4 text-center">Axora Sentinel v2.4.0</p>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col h-screen overflow-hidden">
          <header className="flex h-20 items-center px-10 justify-between bg-black/40 backdrop-blur-xl border-b border-white/5">
             <div className="flex items-center gap-12">
                {/* Top menu items removed as per request */}
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse glow-emerald-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">System Live</span>
                </div>
             </div>
             
             <div className="flex items-center gap-8">
                <div className="relative cursor-pointer group">
                  <Bell className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                  <Badge className="absolute -top-1.5 -right-1.5 w-4 h-4 p-0 flex items-center justify-center bg-primary text-[8px] border-none animate-bounce">
                    12
                  </Badge>
                </div>
                
                <div className="flex items-center gap-4 cursor-pointer group">
                  <div className="flex flex-col items-end group-data-[collapsible=icon]:hidden">
                    <span className="text-xs font-bold text-white leading-tight">Admin Sentinel</span>
                    <span className="text-[9px] text-primary font-black uppercase tracking-tighter">Chief Architect</span>
                  </div>
                  <Avatar className="w-10 h-10 border-2 border-primary/20 glow-primary transition-transform group-hover:scale-105">
                    <AvatarImage src="https://picsum.photos/seed/admin1/100/100" />
                    <AvatarFallback><User className="w-5 h-5" /></AvatarFallback>
                  </Avatar>
                </div>
             </div>
          </header>

          <div className="flex-1 overflow-y-auto p-10 bg-black">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}
