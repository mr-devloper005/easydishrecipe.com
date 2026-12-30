'use client'

import { FormEvent, useMemo, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'

type DraftPost = {
  id: string
  task: TaskKey
  title: string
  category: string
  summary: string
  url: string
  image: string
  body: string
  createdAt: string
}

const STORE_KEY = 'slot4:created-posts'

const fieldClass = 'min-h-12 w-full rounded-md border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] px-4 py-3 text-base text-white placeholder:text-[var(--slot4-muted-text)] sm:text-sm'
const headingClass = 'editable-display text-3xl font-bold sm:text-[2.625rem] sm:leading-tight'
const primaryClass = 'inline-flex h-12 items-center justify-center rounded-md bg-[var(--slot4-accent)] px-6 text-sm font-bold text-[var(--slot4-on-accent)] transition-[filter] hover:brightness-110'

const saveDraft = (draft: DraftPost) => {
  try {
    const existing = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft, ...list].slice(0, 50)))
  } catch {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft]))
  }
}

export default function CreatePage() {
  const { session } = useEditableLocalAuthSession()
  const enabledTasks = useMemo(() => SITE_CONFIG.tasks.filter((task) => task.enabled), [])
  const [task, setTask] = useState<TaskKey>((enabledTasks[0]?.key || 'article') as TaskKey)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [summary, setSummary] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [body, setBody] = useState('')
  const [created, setCreated] = useState<DraftPost | null>(null)


  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: DraftPost = {
      id: `draft-${Date.now()}`,
      task,
      title: title.trim(),
      category: category.trim() || 'uncategorized',
      summary: summary.trim(),
      url: url.trim(),
      image: image.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    }
    saveDraft(draft)
    setCreated(draft)
    setTitle('')
    setCategory('')
    setSummary('')
    setUrl('')
    setImage('')
    setBody('')
  }

  if (!session) {
    const { title: lockedTitle, description } = pagesContent.create.locked
    return (
      <EditableSiteShell>
        <main className="py-8 xl:py-20">
          <h1 className={headingClass}>{lockedTitle}</h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-[var(--slot4-body-text)]">{description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className={primaryClass}>Log in</Link>
            <Link href="/signup" className="inline-flex h-12 items-center rounded-md border border-white/30 px-6 text-sm font-bold transition-colors hover:border-white">Create an account</Link>
          </div>
        </main>
      </EditableSiteShell>
    )
  }

  const { hero, submitLabel, successTitle } = pagesContent.create
  return (
    <EditableSiteShell>
      <main className="max-w-3xl pt-4">
        <h1 className={headingClass}>{hero.title}</h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-[var(--slot4-body-text)]">{hero.description}</p>
        <form onSubmit={submit} className="mt-8 grid gap-4 rounded-lg bg-[var(--slot4-panel-bg)] p-5 sm:p-8">
          <select className={fieldClass} value={task} onChange={(event) => setTask(event.target.value as TaskKey)} aria-label="Content type">
            {enabledTasks.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
          </select>
          <input className={fieldClass} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Title" aria-label="Title" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <input className={fieldClass} value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Category" aria-label="Category" />
            <input className={fieldClass} type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="Website URL" aria-label="Website URL" />
          </div>
          <input className={fieldClass} type="url" value={image} onChange={(event) => setImage(event.target.value)} placeholder="Image URL" aria-label="Image URL" />
          <textarea className={`${fieldClass} min-h-24`} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Short summary" aria-label="Short summary" required />
          <textarea className={`${fieldClass} min-h-48`} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Full text" aria-label="Full text" required />
          {created ? (
            <p role="status" className="flex items-center gap-2 rounded-md bg-emerald-950/60 px-4 py-3 text-sm text-emerald-300"><CheckCircle2 className="h-5 w-5 shrink-0" /> {successTitle} {created.title}</p>
          ) : null}
          <button type="submit" className={primaryClass}>{submitLabel}</button>
        </form>
      </main>
    </EditableSiteShell>
  )
}
