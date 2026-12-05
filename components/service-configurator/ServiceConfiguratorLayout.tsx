'use client'

import type { ReactNode } from 'react'

interface ServiceConfiguratorLayoutProps {
  header: ReactNode
  tabs: ReactNode
  left: ReactNode
  right: ReactNode
  footer?: ReactNode
}

export function ServiceConfiguratorLayout({
  header,
  tabs,
  left,
  right,
  footer,
}: ServiceConfiguratorLayoutProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-3">{header}</div>
      <div className="mb-4">{tabs}</div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[60%_minmax(0,1fr)] lg:gap-6">
        <div className="min-w-0 space-y-3">{left}</div>
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="space-y-3">{right}</div>
        </aside>
      </div>
      {footer ? <div className="mt-10 space-y-6 border-t border-white/10 pt-8 sm:mt-12 sm:pt-10">{footer}</div> : null}
    </div>
  )
}
