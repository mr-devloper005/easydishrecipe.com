import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { buildTaskMetadata } from '@/lib/seo'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { fetchPaginatedTaskPosts } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import type { SiteFeedPagination, SitePost } from '@/lib/site-connector'
import { taskPageMetadata } from '@/config/site.content'
import { ContentCard } from '@/editable/cards/ContentCards'
import { TASK_PLURALS, getPostImage } from '@/editable/cards/post-data'
import { PostImage } from '@/editable/components/PostImage'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

export const revalidate = 3

export const taskMetadata = (task: TaskKey, path: string) =>
  buildTaskMetadata(task, {
    path,
    title: taskPageMetadata[task]?.title,
    description: taskPageMetadata[task]?.description,
  })

function pageHref(basePath: string, category: string, page: number) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

export async function EditableTaskArchiveRoute({
  task,
  searchParams,
  basePath,
}: {
  task: TaskKey
  searchParams?: Promise<{ category?: string; page?: string }>
  basePath?: string
}) {
  const resolved = (await searchParams) || {}
  const page = Math.max(1, Math.floor(Number(resolved.page) || 1))
  const category = resolved.category ? normalizeCategory(String(resolved.category)) : 'all'
  const { posts, pagination } = await fetchPaginatedTaskPosts(task, { page, limit: 24, category })
  return <TaskArchiveView task={task} posts={posts} pagination={pagination} category={category} basePath={basePath || `/${task}`} />
}

export function TaskArchiveView({ task, posts, pagination, category, basePath }: { task: TaskKey; posts: SitePost[]; pagination: SiteFeedPagination; category: string; basePath: string }) {
  const voice = taskPageVoices[task]
  const label = TASK_PLURALS[task]
  const page = pagination.page || 1
  const totalPages = pagination.totalPages || 1
  const categoryName = category === 'all' ? '' : CATEGORY_OPTIONS.find((item) => item.slug === category)?.name || category
  const cover = getPostImage(posts[0])
  const pageLink = 'inline-flex h-11 items-center rounded-md border border-[var(--editable-border)] px-5 text-sm font-semibold transition-colors hover:border-white'

  return (
    <EditableSiteShell cover={cover}>
      <main>
        <header className="relative isolate overflow-hidden rounded-lg px-5 pb-8 pt-28 sm:px-10 sm:pt-36">
          <PostImage src={cover} className="absolute inset-0 -z-20 h-full w-full object-cover" eager />
          <div className="absolute -inset-px -z-10 bg-gradient-to-b from-[#0c0c0f]/20 via-[#0c0c0f]/70 to-[#0c0c0f]" />
          <h1 className="editable-display text-3xl font-bold sm:text-[2.625rem] sm:leading-tight">{categoryName ? `${categoryName} ${label.toLowerCase()}` : label}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-[var(--slot4-body-text)]">{voice.description}</p>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--editable-border)] pb-5 pt-2 sm:px-10">
          <p className="text-sm text-[var(--slot4-muted-text)]">{pagination.total} {pagination.total === 1 ? 'post' : 'posts'}</p>
          <form action={basePath} className="flex items-center gap-2">
            <span className="relative">
              <select name="category" key={category} defaultValue={category} aria-label={voice.filterLabel} className="h-11 max-w-[200px] appearance-none truncate rounded-md border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] pl-3.5 pr-10 text-base sm:text-sm">
                <option value="all">All categories</option>
                {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--slot4-muted-text)]" />
            </span>
            <button className="h-11 rounded-md bg-[var(--slot4-accent)] px-5 text-sm font-bold text-[var(--slot4-on-accent)] transition-[filter] hover:brightness-110">Filter</button>
          </form>
        </div>

        {posts.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {posts.map((post) => <ContentCard key={post.id || post.slug} task={task} post={post} />)}
          </div>
        ) : (
          <div className="mt-8 rounded-lg bg-[var(--slot4-panel-bg)] px-6 py-14 text-center">
            <h2 className="editable-display text-xl font-bold">{categoryName ? `No ${categoryName} ${label.toLowerCase()} yet` : `No ${label.toLowerCase()} published yet`}</h2>
            <p className="mt-3 text-base text-[var(--slot4-muted-text)]">{categoryName || page > 1 ? 'Try the full list instead.' : 'New posts appear here as soon as they are published.'}</p>
            {categoryName || page > 1 ? <Link href={basePath} className={`${pageLink} mt-6`}>Show all {label.toLowerCase()}</Link> : null}
          </div>
        )}

        {totalPages > 1 && posts.length ? (
          <nav aria-label="Pages" className="mt-12 flex flex-wrap items-center justify-center gap-4 text-sm">
            {pagination.hasPrevPage ? <Link href={pageHref(basePath, category, page - 1)} className={pageLink}>Previous</Link> : null}
            <span className="text-[var(--slot4-muted-text)]">Page {page} of {totalPages}</span>
            {pagination.hasNextPage ? <Link href={pageHref(basePath, category, page + 1)} className={pageLink}>Next</Link> : null}
          </nav>
        ) : null}
      </main>
    </EditableSiteShell>
  )
}
