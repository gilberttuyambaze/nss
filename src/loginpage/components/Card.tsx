import { ReactNode } from 'react'
import { Card as UiCard, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function Card({
  title,
  description,
  children,
  className,
}: {
  title: string
  description?: string
  children: ReactNode
  className?: string
}) {
  return (
    <UiCard className={`border border-[var(--system-emerald)]/30 bg-[var(--system-pale)]/82 text-slate-900 shadow-sm rounded-2xl md:rounded-3xl overflow-hidden transition-shadow hover:shadow-md ${className || ''}`}>
      <CardHeader className="border-b border-[var(--system-emerald)]/25 bg-[linear-gradient(110deg,rgba(0,168,89,.23),rgba(238,250,244,.72))] pb-4">
        <CardTitle className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-[var(--system-amber)] shadow-[0_0_0_4px_rgba(251,176,0,0.18)]" />
          {title}
        </CardTitle>
        {description ? <CardDescription className="text-xs text-slate-500 mt-1">{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="p-6">{children}</CardContent>
    </UiCard>
  )
}
