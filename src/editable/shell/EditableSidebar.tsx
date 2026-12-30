'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown, CornerDownRight, Home } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { PostImage } from '@/editable/components/PostImage'
import { LogoMark } from '@/editable/shell/LogoMark'
import { isActivePath, sectionLinks, siteLinks } from '@/editable/shell/nav-links'

const row = 'flex items-center gap-3.5 rounded-md px-3 py-2.5 text-sm transition-colors'

export function EditableSidebar({ current, cover }: { current?: string; cover?: string }) {
  const pathname = usePathname()

  return (
    <aside className="hidden w-60 shrink-0 lg:block">
      <div className="sticky top-[88px] overflow-hidden rounded-lg bg-[var(--slot4-panel-bg)]">
        <Link href="/" className="relative block h-36 overflow-hidden" aria-label={`${SITE_CONFIG.name} home`}>
          <PostImage src={cover} className="h-full w-full object-cover" eager />
          <span className="absolute -inset-px bg-gradient-to-b from-transparent to-[var(--slot4-panel-bg)]" />
        </Link>

        <details className="group border-b border-[var(--editable-border)] px-2 pb-2">
          <summary className="flex list-none items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--slot4-surface-bg)]">
            <LogoMark className="h-7 w-7" />
            <span className="min-w-0 flex-1 truncate">{SITE_CONFIG.name}</span>
            <ChevronDown className="h-4 w-4 text-[var(--slot4-muted-text)] transition-transform group-open:rotate-180" />
          </summary>
          <div className="pt-1">
            {siteLinks.map((link) => (
              <Link key={link.href} href={link.href} className={`${row} pl-[3.25rem] text-[var(--slot4-muted-text)] hover:bg-[var(--slot4-surface-bg)] hover:text-white`}>
                {link.label}
              </Link>
            ))}
          </div>
        </details>

        <nav aria-label="Sections" className="space-y-0.5 p-2">
          {[{ label: 'Home', href: '/', icon: Home }, ...sectionLinks].map((link) => {
            const active = isActivePath(pathname, link.href)
            const exact = pathname === link.href
            return (
              <div key={link.href}>
                <Link
                  href={link.href}
                  aria-current={exact ? 'page' : undefined}
                  className={`${row} ${exact ? 'bg-[var(--slot4-surface-bg)] font-semibold text-white' : active ? 'text-white' : 'text-[var(--slot4-muted-text)] hover:bg-[var(--slot4-surface-bg)] hover:text-white'}`}
                >
                  <link.icon className="h-[18px] w-[18px] shrink-0" />
                  {link.label}
                </Link>
                {current && active && !exact ? (
                  <p className={`${row} mt-0.5 bg-[var(--slot4-surface-bg)] font-semibold text-white`} title={current}>
                    <CornerDownRight className="h-[18px] w-[18px] shrink-0" />
                    <span className="truncate">{current}</span>
                  </p>
                ) : null}
              </div>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
