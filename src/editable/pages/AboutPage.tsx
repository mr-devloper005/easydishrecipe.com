import Link from 'next/link'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { sectionLinks } from '@/editable/shell/nav-links'
import { BRAND_COVER } from '@/editable/components/brand-cover'

export default function AboutPage() {
  const { description, paragraphs, values } = pagesContent.about
  return (
    <EditableSiteShell>
      <main>
        <header className="relative isolate overflow-hidden rounded-lg px-5 pb-8 pt-36 sm:px-10 sm:pt-52">
          <img src={BRAND_COVER} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="absolute -inset-px -z-10 bg-gradient-to-b from-transparent via-[#0c0c0f]/60 to-[#0c0c0f]" />
          <h1 className="editable-display text-3xl font-bold sm:text-[2.625rem] sm:leading-tight">About {SITE_CONFIG.name}</h1>
        </header>
        <div className="grid gap-12 border-t border-[var(--editable-border)] pt-9 sm:mx-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="max-w-[65ch] text-base leading-[1.75] text-[var(--slot4-body-text)]">
            <p className="text-lg leading-8 text-white">{description}</p>
            {paragraphs.map((paragraph) => <p key={paragraph} className="mt-5">{paragraph}</p>)}
            <div className="mt-8 flex flex-wrap gap-3">
              {sectionLinks.map((link) => <Link key={link.href} href={link.href} className="inline-flex h-11 items-center gap-2 rounded-md bg-[var(--slot4-panel-bg)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--slot4-surface-bg)]"><link.icon className="h-4 w-4" /> {link.label}</Link>)}
            </div>
          </div>
          <dl className="divide-y divide-[var(--editable-border)]">
            {values.map((value) => (
              <div key={value.title} className="py-5 first:pt-0">
                <dt className="font-bold">{value.title}</dt>
                <dd className="mt-1.5 text-sm leading-6 text-[var(--slot4-muted-text)]">{value.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </main>
    </EditableSiteShell>
  )
}
