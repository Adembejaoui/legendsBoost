'use client'

import type { ReactNode } from 'react'

interface ServiceConfiguratorLayoutProps {
  header: ReactNode
  tabs: ReactNode
  left: ReactNode
  /** Direct grid items: the side column (order box, extras under it) or checkout step 2. */
  order: ReactNode
  footer?: ReactNode
}

/** Grid of the service pages; the look is in dusk.css. */
export function ServiceConfiguratorLayout({ header, tabs, left, order, footer }: ServiceConfiguratorLayoutProps) {
  return (
    <div className="sd-wrap">
      {header}
      {tabs}
      <div className="sd-left">{left}</div>
      {order}
      {footer ? <div className="sd-foot">{footer}</div> : null}
    </div>
  )
}
