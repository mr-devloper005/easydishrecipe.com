import type { Metadata } from 'next'
import { Search } from 'lucide-react'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { buildPageMetadata } from '@/lib/seo'
import { fetchSiteFeed, type SitePost } from '@/lib/site-connector'
import { SITE_CONFIG } from '@/lib/site-config'
import { ContentCard } from '@/editable/cards/ContentCards'
import { TASK_PLURALS, asText, getCategory, getContent, uniquePosts } from '@/editable/cards/post-data'
import { toPlainText } from '@/editable/cards/PostCards'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

export const revalidate = 3

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/search',
    title: pagesContent.search.metadata.title,
    description: pagesContent.search.metadata.description,
  })
}

const MAX_RESULTS = 90

const matches = (post: SitePost, words: string[], category: string) => {
  if (category && normalizeCategory(getCategory(post)) !== category) return false
  if (!words.length) return true
  const content = getContent(post)
  const haystack = [post.title, post.summary, post.authorName, content.description, content.body, content.excerpt, content.category, ...(post.tags || [])]
    .map(toPlainText)
    .join(' ')
    .toLowerCase()
  return words.every((word) => haystack.includes(word))
}

const field = 'h-11 rounded-md border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-3.5 text-base sm:text-sm'

export default async function SearchPage({ searchParams }: { searchParams?: Promise<{ q?: string; category?: string; task?: string }> }) {
  const resolved = (await searchParams) || {}
  const query = asText(resolved.q)
  const category = resolved.category ? normalizeCategory(asText(resolved.category)) : ''
  const enabledTasks = SITE_CONFIG.tasks.filter((item) => item.enabled)
  const task = enabledTasks.find((item) => item.key === asText(resolved.task))?.key || ''

  // One feed per content type, so every result knows which detail route it belongs to.
  const feeds = await Promise.all(
    enabledTasks
      .filter((item) => !task || item.key === task)
      .map(async (item) => ({
        task: item.key,
        posts: uniquePosts((await fetchSiteFeed(1000, { fresh: true, task: item.contentType }))?.posts || []),
      }))
  )
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const results = feeds.flatMap((feed) => feed.posts.filter((post) => matches(post, words, category)).map((post) => ({ task: feed.task, post })))
  const shown = results.slice(0, MAX_RESULTS)

  return (
    <EditableSiteShell>
      <main className="pt-4">
        <h1 className="editable-display break-words text-3xl font-bold sm:text-[2.625rem] sm:leading-tight">{query ? `Results for “${query}”` : pagesContent.search.hero.title}</h1>
        <form action="/search" className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_180px_180px_auto]">
          <label className={`${field} flex items-center gap-3 focus-within:border-[var(--slot4-accent)] sm:col-span-2 xl:col-span-1`}>
            <Search className="h-[18px] w-[18px] shrink-0 text-[var(--slot4-muted-text)]" />
            <input name="q" type="search" defaultValue={query} aria-label="Keyword" placeholder={pagesContent.search.hero.placeholder} className="min-w-0 flex-1 bg-transparent !outline-none placeholder:text-[var(--slot4-muted-text)]" />
          </label>
          <select name="task" defaultValue={task} aria-label="Content type" className={field}>
            <option value="">All types</option>
            {enabledTasks.map((item) => <option key={item.key} value={item.key}>{TASK_PLURALS[item.key]}</option>)}
          </select>
          <select name="category" defaultValue={category} aria-label="Category" className={field}>
            <option value="">All categories</option>
            {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
          <button type="submit" className="h-11 rounded-md bg-[var(--slot4-accent)] px-6 text-sm font-bold text-[var(--slot4-on-accent)] transition-[filter] hover:brightness-110 sm:col-span-2 xl:col-span-1">Search</button>
        </form>

        <p className="mt-6 border-t border-[var(--editable-border)] pt-5 text-sm text-[var(--slot4-muted-text)]">
          {results.length} {results.length === 1 ? 'result' : 'results'}{results.length > shown.length ? `, showing the first ${shown.length}` : ''}
        </p>
        {shown.length ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((item) => <ContentCard key={`${item.task}-${item.post.slug}`} task={item.task} post={item.post} compact />)}
          </div>
        ) : (
          <div className="mt-5 rounded-lg bg-[var(--slot4-panel-bg)] px-6 py-14 text-center">
            <h2 className="editable-display text-xl font-bold">No matching posts</h2>
            <p className="mt-3 text-base text-[var(--slot4-muted-text)]">Try a different keyword, or clear the type and category filters.</p>
          </div>
        )}
      </main>
    </EditableSiteShell>
  )
}
