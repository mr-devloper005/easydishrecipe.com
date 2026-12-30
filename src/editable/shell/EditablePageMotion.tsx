'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'

/*
  Wraps the page content so the page fade
  (`.editable-enter`, defined in editable-global.css) replays on every
  navigation. Keying on the pathname remounts the region per route, which
  restarts the CSS animation. Server-rendered children pass straight through.
*/
export function EditablePageMotion({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  return (
    <div key={pathname} className="editable-enter min-w-0 flex-1">
      {children}
    </div>
  )
}
