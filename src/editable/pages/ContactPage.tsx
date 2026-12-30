import { pagesContent } from '@/editable/content/pages.content'
import { EditableContactLeadForm } from '@/editable/components/EditableContactLeadForm'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

export default function ContactPage() {
  const { title, description, formTitle, lanes } = pagesContent.contact
  return (
    <EditableSiteShell>
      <main className="grid gap-10 pt-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] xl:gap-14">
        <div>
          <h1 className="editable-display text-3xl font-bold sm:text-[2.625rem] sm:leading-tight">{title}</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-[var(--slot4-body-text)]">{description}</p>
          <dl className="mt-8 divide-y divide-[var(--editable-border)] border-t border-[var(--editable-border)]">
            {lanes.map((lane) => (
              <div key={lane.title} className="py-5">
                <dt className="font-bold">{lane.title}</dt>
                <dd className="mt-1.5 text-sm leading-6 text-[var(--slot4-muted-text)]">{lane.body}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="rounded-lg bg-[var(--slot4-panel-bg)] p-5 sm:p-8">
          <h2 className="editable-display text-xl font-bold">{formTitle}</h2>
          <EditableContactLeadForm />
        </div>
      </main>
    </EditableSiteShell>
  )
}
