import type { ReactNode } from 'react'
import { EditableNavbar } from '@/editable/shell/EditableNavbar'
import { EditableFooter } from '@/editable/shell/EditableFooter'
import { EditablePageMotion } from '@/editable/shell/EditablePageMotion'
import { EditableSidebar } from '@/editable/shell/EditableSidebar'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

type ShellProps = {
  children: ReactNode
  className?: string
  /** Title of the open post, shown under its section in the sidebar. */
  current?: string
  /** Post image for the sidebar cover. Falls back to brand art. */
  cover?: string
}

export function EditableSiteShell({ children, className = '', current, cover }: ShellProps) {
  return (
    <div className={`editable-site-root ${dc.shell.page} flex min-h-screen flex-col ${className}`}>
      {/* React hoists these into <head>. */}
      <link rel="icon" href="/favicon.ico?v=2" sizes="48x48" />
      <link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml" sizes="any" />
      <link rel="apple-touch-icon" href="/apple-icon.png?v=2" />
      <EditableNavbar />
      <div className="mx-auto flex w-full max-w-[var(--editable-container)] flex-1 gap-10 px-4 pt-3 sm:px-6 lg:pt-6">
        <EditableSidebar current={current} cover={cover} />
        <EditablePageMotion>{children}</EditablePageMotion>
      </div>
      <EditableFooter />
    </div>
  )
}
