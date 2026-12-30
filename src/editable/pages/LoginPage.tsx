import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalLoginForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/login', title: 'Login', description: pagesContent.auth.login.metadataDescription })
}

export default function LoginPage() {
  const copy = pagesContent.auth.login
  return (
    <EditableSiteShell>
      <main className="grid items-center gap-10 py-8 xl:grid-cols-2 xl:gap-16 xl:py-20">
        <div>
          <h1 className="editable-display text-3xl font-bold sm:text-[2.625rem] sm:leading-tight">{copy.title}</h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-[var(--slot4-body-text)]">{copy.description}</p>
        </div>
        <div className="rounded-lg bg-[var(--slot4-panel-bg)] p-5 sm:p-8">
          <h2 className="editable-display text-xl font-bold">{copy.formTitle}</h2>
          <EditableLocalLoginForm />
          <p className="mt-6 text-sm text-[var(--slot4-muted-text)]">New here? <Link href="/signup" className="font-semibold text-[var(--slot4-accent)] hover:underline">{copy.createCta}</Link></p>
        </div>
      </main>
    </EditableSiteShell>
  )
}
