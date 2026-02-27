
"use client"

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  subValue?: string
  icon: React.ElementType
  trend?: 'up' | 'down' | 'neutral'
  className?: string
  accentColor?: string
}

export function StatCard({ title, value, subValue, icon: Icon, trend, className, accentColor }: StatCardProps) {
  return (
    <Card className={cn("glass-card overflow-hidden transition-all hover:scale-[1.02]", className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
            <h3 className="text-3xl font-headline font-bold tracking-tight">{value}</h3>
            {subValue && (
              <p className={cn(
                "text-xs mt-1 font-medium",
                trend === 'up' ? "text-emerald-500" : trend === 'down' ? "text-destructive" : "text-muted-foreground"
              )}>
                {subValue}
              </p>
            )}
          </div>
          <div className={cn("p-3 rounded-xl", accentColor || "bg-primary/10")}>
            <Icon className={cn("w-6 h-6", accentColor ? "text-foreground" : "text-primary")} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
