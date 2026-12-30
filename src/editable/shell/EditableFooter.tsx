import Link from 'next/link'
import { SITE_CONFIG } from '@/lib/site-config'
import { LogoMark } from '@/editable/shell/LogoMark'
import { sectionLinks, siteLinks } from '@/editable/shell/nav-links'

export function EditableFooter() {
  return (
    <footer className="mt-20 border-t border-[var(--editable-border)]">
      <div className="mx-auto flex w-full max-w-[var(--editable-container)] flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-bold">
          <LogoMark className="h-7 w-7" />
          {SITE_CONFIG.name}
        </Link>
        <nav aria-label="Footer" className="-mx-2 flex flex-wrap">
          {[...sectionLinks, ...siteLinks].map((link) => (
            <Link key={link.href} href={link.href} className="px-2 py-2 text-sm text-[var(--slot4-muted-text)] transition-colors hover:text-white sm:px-3">{link.label}</Link>
          ))}
        </nav>
        <p className="text-sm text-[var(--slot4-muted-text)]">© {new Date().getFullYear()} {SITE_CONFIG.name}</p>
      </div>
    </footer>
  )
}
