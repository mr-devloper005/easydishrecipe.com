import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { isValidCategory, normalizeCategory } from '@/lib/categories'
import { toPlainText } from '@/editable/cards/PostCards'

export type PostContent = Record<string, unknown>

export const getContent = (post: SitePost): PostContent =>
  post.content && typeof post.content === 'object' ? (post.content as PostContent) : {}

export const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

export const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}

const isImageUrl = (value: unknown): value is string =>
  typeof value === 'string' && (value.startsWith('/') || /^https?:\/\//i.test(value))

/** Every real image on a post, de-duplicated. Empty when the post has none. */
export const getPostGallery = (post: SitePost): string[] => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url) : []
  const images = Array.isArray(content.images) ? content.images : []
  const single = ['image', 'featuredImage', 'thumbnail', 'avatar', 'logo'].map((key) => content[key])
  return [...new Set([...media, ...images, ...single].filter(isImageUrl))].slice(0, 24)
}

export const getPostImage = (post?: SitePost | null) => (post ? getPostGallery(post)[0] || '' : '')

/** Detail pages always live on the task's canonical route, never on an alias like /images. */
export const detailHref = (task: TaskKey, post: SitePost) =>
  `${getTaskConfig(task)?.route || `/${task}`}/${encodeURIComponent(post.slug)}`

export const taskRoute = (task: TaskKey) => getTaskConfig(task)?.route || `/${task}`

export const TASK_PLURALS: Record<TaskKey, string> = {
  image: 'Images',
  profile: 'Profiles',
  article: 'Articles',
  listing: 'Listings',
  classified: 'Classifieds',
  sbm: 'Bookmarks',
  pdf: 'Documents',
}

export const getCategory = (post: SitePost) => asText(getContent(post).category)

export const categoryHref = (task: TaskKey, category: string) =>
  isValidCategory(category)
    ? `${taskRoute(task)}?category=${encodeURIComponent(normalizeCategory(category))}`
    : `/search?q=${encodeURIComponent(category)}`

export const getBody = (post: SitePost) => {
  const content = getContent(post)
  return asText(content.body) || asText(content.description) || asText(content.details) || asText(post.summary)
}

export const getSummary = (post: SitePost, limit = 160) => {
  const content = getContent(post)
  const text = toPlainText(asText(post.summary) || asText(content.excerpt) || asText(content.description) || asText(content.body))
  return text.length > limit ? `${text.slice(0, limit).trimEnd()}…` : text
}

/** Minutes to read, from the real body. Null when there is too little text to be meaningful. */
export const getReadMinutes = (post: SitePost) => {
  const words = toPlainText(getBody(post)).split(' ').filter(Boolean).length
  return words >= 80 ? Math.max(1, Math.round(words / 200)) : null
}

export const uniquePosts = (posts: SitePost[]) => [...new Map(posts.filter((post) => post?.slug).map((post) => [post.slug, post])).values()]
