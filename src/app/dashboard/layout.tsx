"use client"

import React from 'react'
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar'
import { LayoutDashboard, Shield, Lock, Wallet, Settings, LogOut, Bell, Search, Menu, User } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  const navItems = [
    { title: 'Ipsum dolor', icon: LayoutDashboard, href: '/dashboard' },
    { title: 'Sit amet', icon: Shield, href: '/dashboard/users' },
    { title: 'Lorem ipsum', icon: Lock, href: '/dashboard/logs' },
    { title: 'Dolor sit', icon: Wallet, href: '/dashboard/finance' },
    { title: 'Amet lorem', icon: Settings, href: '/dashboard/settings' },
  ]

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background font-body text-foreground">
        <Sidebar className="glass-sidebar" collapsible="icon">
          <SidebarHeader className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center glow-primary">
                <span className="font-bold text-white text-xl">L</span>
              </div>
              <span className="font-headline font-black text-2xl tracking-tighter group-data-[collapsible=icon]:hidden">
                LOGO
              </span>
            </div>
            <div className="mt-8 px-2 group-data-[collapsible=icon]:hidden">
              <p className="text-[10px] font-bold text-muted-foreground tracking-[0.2em] uppercase mb-4">LOREM</p>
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
                    <span className="text-xl font-bold font-headline mb-1">304,56</span>
                    <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Dolor sit</span>
                    <p className="text-[8px] text-primary font-black mt-3 uppercase tracking-tighter">LOREM IPSUM DOLOR</p>
                  </div>
               </div>
               <p className="text-[8px] text-muted-foreground mt-4 text-center">Lorem ipsum 2024</p>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col h-screen overflow-hidden">
          <header className="flex h-20 items-center px-10 justify-between bg-background/20 backdrop-blur-xl border-b border-white/5">
             <div className="flex items-center gap-12">
                <div className="flex items-center gap-8 text-sm font-medium text-muted-foreground">
                  <span className="hover:text-foreground cursor-pointer transition-colors">Lorem ipsum</span>
                  <span className="hover:text-foreground cursor-pointer transition-colors">Dolor sit</span>
                  <span className="text-foreground border-b-2 border-primary pb-1">Amet lorem</span>
                  <span className="hover:text-foreground cursor-pointer transition-colors">Ipsum dolor</span>
                </div>
             </div>
             
             <div className="flex items-center gap-6">
                <Search className="w-5 h-5 text-muted-foreground hover:text-foreground cursor-pointer" />
                <div className="relative cursor-pointer">
                  <Bell className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                  <Badge className="absolute -top-1.5 -right-1.5 w-4 h-4 p-0 flex items-center justify-center bg-primary text-[8px] border-none">5</Badge>
                </div>
                <Avatar className="w-10 h-10 border-2 border-primary/20 glow-primary cursor-pointer">
                  <AvatarImage src="https://picsum.photos/seed/user1/100/100" />
                  <AvatarFallback><User /></AvatarFallback>
                </Avatar>
                <Menu className="w-6 h-6 text-muted-foreground hover:text-foreground cursor-pointer" />
             </div>
          </header>

          <div className="flex-1 overflow-y-auto p-10 bg-[radial-gradient(circle_at_50%_50%,rgba(30,30,40,0.5)_0%,rgba(0,0,0,1)_100%)]">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}