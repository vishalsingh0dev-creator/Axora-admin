
"use client"

import React from 'react'
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar'
import { LayoutDashboard, Server, Users, Landmark, Settings, LogOut, ShieldCheck, Activity } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  const navItems = [
    { title: 'Overview', icon: LayoutDashboard, href: '/dashboard' },
    { title: 'Servers', icon: Server, href: '/dashboard/servers' },
    { title: 'Active Users', icon: Users, href: '/dashboard/users' },
    { title: 'Financials', icon: Landmark, href: '/dashboard/finance' },
    { title: 'Logs', icon: Activity, href: '/dashboard/logs' },
  ]

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background font-body">
        <Sidebar className="glass-sidebar" collapsible="icon">
          <SidebarHeader className="p-4 flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
              <ShieldCheck className="text-primary-foreground w-5 h-5" />
            </div>
            <span className="font-headline font-bold text-lg tracking-tight group-data-[collapsible=icon]:hidden">
              Axora Sentinel
            </span>
          </SidebarHeader>
          
          <SidebarContent className="px-2 py-4">
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    tooltip={item.title}
                    className="transition-all duration-200"
                  >
                    <Link href={item.href}>
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="p-4">
            <Separator className="mb-4 bg-white/5" />
            <div className="flex items-center gap-3 mb-4 group-data-[collapsible=icon]:justify-center">
              <Avatar className="w-10 h-10 border border-white/10">
                <AvatarImage src="https://picsum.photos/seed/admin123/100/100" />
                <AvatarFallback>AD</AvatarFallback>
              </Avatar>
              <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-semibold">Admin Owner</span>
                <span className="text-xs text-muted-foreground">sentinel@axora.io</span>
              </div>
            </div>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton className="text-destructive hover:text-destructive hover:bg-destructive/10">
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium group-data-[collapsible=icon]:hidden">Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 overflow-y-auto h-screen">
          <header className="sticky top-0 z-30 flex h-16 items-center border-b border-white/5 bg-background/50 backdrop-blur-md px-8 justify-between">
             <div className="flex flex-col">
                <h1 className="text-xl font-headline font-bold">
                  {navItems.find(n => n.href === pathname)?.title || 'Dashboard'}
                </h1>
                <p className="text-xs text-muted-foreground">Live operations control center</p>
             </div>
             <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-medium text-emerald-500">FastAPI Online</span>
                </div>
             </div>
          </header>
          <div className="p-8">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}
