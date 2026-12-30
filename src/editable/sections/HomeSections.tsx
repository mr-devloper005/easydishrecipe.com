import Link from 'next/link'
import type { TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { isValidCategory, normalizeCategory } from '@/lib/categories'
import { ContentCard, RailRow } from '@/editable/cards/ContentCards'
import { TASK_PLURALS, categoryHref, detailHref, getCategory, getPostImage, taskRoute } from '@/editable/cards/post-data'
import { PostImage } from '@/editable/components/PostImage'
import { pagesContent } from '@/editable/content/pages.content'
import { sectionLinks } from '@/editable/shell/nav-links'

export type HomeFeed = { task: TaskKey; posts: SitePost[] }

const primaryButton = 'inline-flex h-11 items-center rounded-md bg-[var(--slot4-accent)] px-5 text-sm font-bold text-[var(--slot4-on-accent)] transition-[filter] hover:brightness-110'
const secondaryButton = 'inline-flex h-11 items-center rounded-md border border-white/30 px-5 text-sm font-bold transition-colors hover:border-white'

function SectionHeading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-5 flex items-baseline justify-between gap-4">
      <h2 className="editable-display text-xl font-bold">{title}</h2>
      {href ? <Link href={href} className="shrink-0 py-2 text-sm font-semibold text-[var(--slot4-accent)] hover:underline">View all</Link> : null}
    </div>
  )
}

/** Cover banner with the newest post, or the site intro while nothing is published. */
export function EditableHomeHero({ task, post }: { task: TaskKey; post?: SitePost }) {
  const hero = pagesContent.home.hero
  return (
    <section className="relative isolate flex min-h-[380px] flex-col justify-end overflow-hidden rounded-lg px-5 pb-9 pt-32 text-center sm:min-h-[440px] sm:px-10">
      <PostImage src={getPostImage(post)} className="absolute inset-0 -z-20 h-full w-full object-cover" eager />
      <div className="absolute -inset-px -z-10 bg-gradient-to-b from-[#0c0c0f]/10 via-[#0c0c0f]/60 to-[#0c0c0f]" />
      {post ? (
        <>
          <p className="text-sm text-[#ffe9a8]">{hero.badge}</p>
          <h1 className="editable-display mx-auto mt-3 line-clamp-4 max-w-3xl text-balance break-words text-[1.75rem] font-bold leading-[1.15] sm:text-4xl lg:text-[2.625rem]">
            <Link href={detailHref(task, post)} className="after:absolute after:inset-0">{post.title}</Link>
          </h1>
          <p className="mt-4 text-sm text-[var(--slot4-body-text)]">{post.authorName || getCategory(post) || TASK_PLURALS[task]}</p>
        </>
      ) : (
        <>
          <h1 className="editable-display mx-auto max-w-3xl text-balance text-[1.75rem] font-bold leading-[1.15] sm:text-4xl lg:text-[2.625rem]">{hero.title}</h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[var(--slot4-body-text)]">{hero.description}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href={hero.primaryCta.href} className={primaryButton}>{hero.primaryCta.label}</Link>
            <Link href={hero.secondaryCta.href} className={secondaryButton}>{hero.secondaryCta.label}</Link>
          </div>
        </>
      )}
    </section>
  )
}

/** Section links plus the categories that really occur in the current feed. */
export function EditableStoryRail({ feeds }: { feeds: HomeFeed[] }) {
  const categories = new Map<string, { label: string; href: string }>()
  for (const { task, posts } of feeds) {
    for (const post of posts) {
      const label = getCategory(post)
      if (!label || !isValidCategory(label)) continue
      const key = normalizeCategory(label)
      if (!categories.has(key)) categories.set(key, { label, href: categoryHref(task, label) })
    }
  }
  const tabs = [...sectionLinks.map(({ label, href }) => ({ label, href })), ...[...categories.values()].slice(0, 12)]
  return (
    <nav aria-label="Browse" className="no-scrollbar mt-3 flex gap-1 overflow-x-auto border-b border-[var(--editable-border)]">
      {tabs.map((tab) => (
        <Link key={tab.href} href={tab.href} className="shrink-0 whitespace-nowrap border-b-2 border-transparent px-3 py-3.5 text-sm font-semibold text-[var(--slot4-body-text)] transition-colors hover:border-[var(--slot4-accent)] hover:text-white">{tab.label}</Link>
      ))}
    </nav>
  )
}

/** Two-column card grid with a compact list beside it. */
export function EditableMagazineSplit({ main, rail }: { main: HomeFeed; rail?: HomeFeed }) {
  const hasRail = Boolean(rail?.posts.length)
  return (
    <div className={`mt-10 grid gap-10 ${hasRail ? 'xl:grid-cols-[minmax(0,1fr)_260px]' : ''}`}>
      <section>
        <SectionHeading title={`Latest ${TASK_PLURALS[main.task].toLowerCase()}`} href={taskRoute(main.task)} />
        <div className={`grid gap-5 sm:grid-cols-2 ${hasRail ? '' : 'xl:grid-cols-3'}`}>
          {main.posts.map((post) => <ContentCard key={post.slug} task={main.task} post={post} />)}
        </div>
      </section>
      {rail && hasRail ? (
        <aside>
          <SectionHeading title={TASK_PLURALS[rail.task]} href={taskRoute(rail.task)} />
          <ul className="grid gap-x-8 sm:grid-cols-2 xl:block xl:divide-y xl:divide-[var(--editable-border)]">
            {rail.posts.map((post) => <RailRow key={post.slug} task={rail.task} post={post} />)}
          </ul>
        </aside>
      ) : null}
    </div>
  )
}

/** Everything in the feed that the hero, grid and rail did not already show. */
export function EditableTimeCollections({ feeds }: { feeds: HomeFeed[] }) {
  return feeds.filter(({ posts }) => posts.length).map(({ task, posts }) => (
    <section key={task} className="mt-14">
      <SectionHeading title={`More ${TASK_PLURALS[task].toLowerCase()}`} href={taskRoute(task)} />
      <div className={`grid gap-5 sm:grid-cols-2 ${task === 'profile' ? 'xl:grid-cols-3' : 'lg:grid-cols-3 xl:grid-cols-4'}`}>
        {posts.map((post) => <ContentCard key={post.slug} task={task} post={post} compact />)}
      </div>
    </section>
  ))
}

/** Shown when the backend has no published posts yet. */
export function EditableHomeCta() {
  const empty = pagesContent.home.empty
  return (
    <section className="mt-10 rounded-lg bg-[var(--slot4-panel-bg)] px-6 py-12 text-center">
      <h2 className="editable-display text-xl font-bold">{empty.title}</h2>
      <p className="mx-auto mt-3 max-w-lg text-base leading-7 text-[var(--slot4-muted-text)]">{empty.description}</p>
    </section>
  )
}
