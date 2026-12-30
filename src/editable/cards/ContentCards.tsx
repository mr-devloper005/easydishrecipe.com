import Link from 'next/link'
import type { TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { PostImage } from '@/editable/components/PostImage'
import { TASK_PLURALS, categoryHref, detailHref, getCategory, getField, getPostImage, getReadMinutes, getSummary } from '@/editable/cards/post-data'

const initialOf = (name: string) => (name.trim()[0] || '?').toUpperCase()

export function Avatar({ name, src, className = 'h-8 w-8' }: { name: string; src?: string; className?: string }) {
  return src ? (
    <PostImage src={src} className={`shrink-0 rounded-full object-cover ${className}`} />
  ) : (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-[var(--slot4-surface-bg)] text-sm font-bold text-[var(--slot4-accent)] ${className}`} aria-hidden="true">
      {initialOf(name)}
    </span>
  )
}

/** Cover-topped post card. The title link covers the card; category and author stay separate links. */
export function PostCard({ task, post, compact = false }: { task: TaskKey; post: SitePost; compact?: boolean }) {
  const category = getCategory(post)
  const minutes = getReadMinutes(post)
  const summary = getSummary(post)
  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-lg bg-[var(--slot4-panel-bg)] transition-colors hover:bg-[var(--slot4-surface-bg)]">
      <div className={`relative overflow-hidden ${compact ? 'aspect-[16/10]' : 'aspect-[16/9]'}`}>
        <PostImage src={getPostImage(post)} alt={post.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 break-words text-base font-bold leading-snug">
          <Link href={detailHref(task, post)} className="after:absolute after:inset-0">{post.title}</Link>
        </h3>
        {summary && !compact ? <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--slot4-muted-text)]">{summary}</p> : null}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-[13px] text-[var(--slot4-muted-text)]">
          {category ? <Link href={categoryHref(task, category)} className="relative z-10 truncate py-1 transition-colors hover:text-[var(--slot4-accent)]">{category}</Link> : <span>{TASK_PLURALS[task]}</span>}
          {post.authorName ? <span className="truncate">{post.authorName}</span> : minutes ? <span className="shrink-0">{minutes} min read</span> : null}
        </div>
      </div>
    </article>
  )
}

export function ProfileCard({ post }: { post: SitePost }) {
  const role = getField(post, ['role', 'designation', 'company', 'location']) || getCategory(post)
  const summary = getSummary(post, 110)
  return (
    <article className="group relative flex min-w-0 items-start gap-4 rounded-lg bg-[var(--slot4-panel-bg)] p-5 transition-colors hover:bg-[var(--slot4-surface-bg)]">
      <Avatar name={post.title} src={getPostImage(post)} className="h-14 w-14" />
      <div className="min-w-0">
        <h3 className="truncate text-base font-bold"><Link href={detailHref('profile', post)} className="after:absolute after:inset-0">{post.title}</Link></h3>
        {role ? <p className="mt-0.5 truncate text-sm text-[var(--slot4-accent)]">{role}</p> : null}
        {summary ? <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--slot4-muted-text)]">{summary}</p> : null}
      </div>
    </article>
  )
}

export function ContentCard({ task, post, compact }: { task: TaskKey; post: SitePost; compact?: boolean }) {
  return task === 'profile' ? <ProfileCard post={post} /> : <PostCard task={task} post={post} compact={compact} />
}

/** Text-first row for the side rail. */
export function RailRow({ task, post }: { task: TaskKey; post: SitePost }) {
  const meta = task === 'profile' ? getField(post, ['role', 'designation', 'company', 'location']) || getCategory(post) : getCategory(post) || post.authorName || ''
  return (
    <li>
      <Link href={detailHref(task, post)} className="group flex items-start gap-3 py-3.5">
        {task === 'profile' ? <Avatar name={post.title} src={getPostImage(post)} className="mt-0.5 h-9 w-9" /> : null}
        <span className="min-w-0">
          <span className="line-clamp-2 break-words text-sm font-semibold leading-snug transition-colors group-hover:text-[var(--slot4-accent)]">{post.title}</span>
          {meta ? <span className="mt-1 block truncate text-[13px] text-[var(--slot4-muted-text)]">{meta}</span> : null}
        </span>
      </Link>
    </li>
  )
}
