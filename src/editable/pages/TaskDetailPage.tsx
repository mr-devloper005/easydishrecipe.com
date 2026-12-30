import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight, ChevronLeft, ExternalLink, Mail, Phone, Sparkles } from 'lucide-react'
import { buildPostMetadata, buildTaskMetadata } from '@/lib/seo'
import { fetchArticleComments, fetchPaginatedTaskPosts, fetchTaskPostBySlug } from '@/lib/task-data'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { Avatar, ContentCard } from '@/editable/cards/ContentCards'
import { TASK_PLURALS, categoryHref, detailHref, getBody, getCategory, getField, getPostGallery, getReadMinutes, taskRoute } from '@/editable/cards/post-data'
import { toPlainText } from '@/editable/cards/PostCards'
import { DetailActions, DetailToc, type TocItem } from '@/editable/components/DetailRail'
import { EditableArticleComments } from '@/editable/components/EditableArticleComments'
import { PostImage } from '@/editable/components/PostImage'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { LogoMark } from '@/editable/shell/LogoMark'
import { taskThemeStyle } from '@/editable/theme/task-themes'

export const revalidate = 3

type Comments = Array<{ id: string; name: string; comment: string; createdAt: string }>

export async function generateEditableDetailMetadata(task: TaskKey, params: Promise<{ slug?: string; username?: string }>) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  return post ? await buildPostMetadata(task, post) : await buildTaskMetadata(task)
}

export async function EditableTaskDetailRoute({ task, params }: { task: TaskKey; params: Promise<{ slug?: string; username?: string }> }) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  if (!post) notFound()
  const [{ posts }, comments] = await Promise.all([
    fetchPaginatedTaskPosts(task, { limit: 24 }),
    task === 'article' ? fetchArticleComments(post.slug, 50) : [],
  ])
  const category = getCategory(post)
  const others = posts.filter((item) => item.slug !== post.slug)
  // Same category first, then the newest of the rest.
  const related = [...others.filter((item) => category && getCategory(item) === category), ...others.filter((item) => !category || getCategory(item) !== category)].slice(0, 3)
  return <TaskDetailView task={task} post={post} related={related} comments={comments} />
}

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const safeUrl = (value: string) => /^https?:\/\//i.test(value) ? value : '#'

const linkifyMarkdown = (value: string) => value
  .replace(/\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/gi, (_match, label, url) => `<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${label}</a>`)

const linkifyText = (value: string) => linkifyMarkdown(value)
  .replace(/(^|[\s(>])((https?:\/\/)[^\s<)]+)/gi, (_match, prefix, url) => `${prefix}<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${url}</a>`)

const hardenLinks = (html: string) => html.replace(/<a\s+([^>]*href=["'][^"']+["'][^>]*)>/gi, (_match, attrs) => {
  let next = String(attrs).replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  if (!/\starget=/i.test(next)) next += ' target="_blank"'
  if (!/\srel=/i.test(next)) next += ' rel="nofollow noopener noreferrer"'
  return `<a ${next}>`
})

const sanitizeHtml = (html: string) => hardenLinks(html
  .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
  .replace(/<(iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
  .replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  .replace(/(href|src)=(['"])javascript:[\s\S]*?\2/gi, '$1="#"'))

const formatPlainText = (raw: string) => {
  const value = raw.trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeHtml(linkifyMarkdown(value))
  return value
    .split(/\n{2,}/)
    .map((part) => `<p>${linkifyText(escapeHtml(part).replace(/\n/g, '<br />'))}</p>`)
    .join('')
}

const mapSrcFor = (post: SitePost) => {
  const address = getField(post, ['address', 'location', 'city'])
  const lat = getField(post, ['lat', 'latitude'])
  const lng = getField(post, ['lng', 'lon', 'longitude'])
  if (lat && lng) return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=14&output=embed`
  if (address) return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=13&output=embed`
  return ''
}

/** Adds ids to body headings so the side navigation can link to them. */
const withHeadingIds = (html: string) => {
  const toc: TocItem[] = []
  const output = html
    // The page already has its h1.
    .replace(/<(\/?)h1(?=[\s>])/gi, '<$1h2')
    .replace(/<h([23])((?:\s[^>]*)?)>([\s\S]*?)<\/h\1>/gi, (match, level, attrs, inner) => {
      const label = toPlainText(inner)
      if (!label) return match
      const id = `section-${toc.length + 1}`
      toc.push({ id, label, depth: level === '3' ? 1 : 0 })
      return `<h${level}${String(attrs).replace(/\sid=("[^"]*"|'[^']*'|[^\s>]+)/i, '')} id="${id}">${inner}</h${level}>`
    })
  return { html: output, toc }
}

/** External links may arrive without a scheme ("example.com"). Anything unusable becomes ''. */
const externalUrl = (value: string) => {
  if (/^https?:\/\//i.test(value)) return value
  return /^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(value) ? `https://${value}` : ''
}

const FACTS: Array<[string, string[]]> = [
  ['Role', ['role', 'designation']],
  ['Company', ['company']],
  ['Price', ['price', 'amount', 'budget']],
  ['Condition', ['condition', 'availability']],
  ['Location', ['address', 'location', 'city']],
  ['Phone', ['phone', 'telephone', 'mobile']],
  ['Email', ['email']],
]

const chip = 'inline-flex h-7 items-center gap-1.5 rounded px-2.5 text-[13px] font-medium'
const outlineButton = 'inline-flex h-11 items-center justify-center rounded-md border border-white/30 transition-colors hover:border-white'

export function TaskDetailView({ task, post, related, comments = [] }: { task: TaskKey; post: SitePost; related: SitePost[]; comments?: Comments }) {
  const images = getPostGallery(post)
  const category = getCategory(post)
  const minutes = getReadMinutes(post)
  const { html, toc } = withHeadingIds(formatPlainText(getBody(post)))
  const facts = FACTS.map(([label, keys]) => [label, getField(post, keys)] as const).filter(([, value]) => value)
  const website = externalUrl(getField(post, ['website', 'url', 'link']))
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const fileUrl = task === 'pdf' ? externalUrl(getField(post, ['fileUrl', 'pdfUrl', 'documentUrl', 'url'])) : ''
  const mapSrc = mapSrcFor(post)
  const href = detailHref(task, post)
  const isProfile = task === 'profile'
  const author = isProfile ? post.title : post.authorName?.trim() || ''

  const items: TocItem[] = [
    ...(html ? [{ id: 'overview', label: isProfile ? 'About' : 'Introduction', depth: 0 as const }] : []),
    ...(images.length ? [{ id: 'images', label: images.length > 1 ? 'Images' : 'Image', depth: 0 as const }] : []),
    ...toc,
    ...(fileUrl ? [{ id: 'document', label: 'Document', depth: 0 as const }] : []),
    ...(facts.length ? [{ id: 'details', label: 'Details', depth: 0 as const }] : []),
    ...(task === 'article' ? [{ id: 'comments', label: 'Comments', depth: 0 as const }] : []),
    ...(related.length ? [{ id: 'related', label: `More ${TASK_PLURALS[task].toLowerCase()}`, depth: 0 as const }] : []),
  ]

  // Lead with the opening paragraph, then the images, then the rest of the body.
  const introEnd = html.search(/<\/p>/i)
  const split = introEnd === -1 || !/^\s*<p[\s>]/i.test(html) ? 0 : introEnd + 4
  const intro = html.slice(0, split)
  const rest = html.slice(split)
  const prose = 'article-content text-base leading-[1.75] text-[var(--slot4-body-text)]'

  return (
    <EditableSiteShell current={post.title} cover={images[0]}>
      <main style={taskThemeStyle(task)}>
        <article>
          <div className="relative h-52 overflow-hidden rounded-t-lg sm:h-72">
            <PostImage src={images[0]} className="h-full w-full object-cover" eager />
            <div className="absolute -inset-px bg-gradient-to-b from-transparent via-[#0c0c0f]/25 to-[#0c0c0f]" />
            <Link href={taskRoute(task)} aria-label={`Back to ${TASK_PLURALS[task].toLowerCase()}`} className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-md bg-[#0c0c0f]/85 transition-colors hover:bg-[#0c0c0f] sm:left-10 sm:top-6">
              <ChevronLeft className="h-5 w-5" />
            </Link>
          </div>

          <div className="sm:px-10">
            <header className="relative -mt-6 border-b border-[var(--editable-border)] pb-9 sm:-mt-10">
              <h1 className="editable-display max-w-4xl text-balance break-words text-[1.75rem] font-bold leading-[1.15] sm:text-4xl lg:text-[2.625rem]">{post.title}</h1>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href={taskRoute(task)} className={`${chip} bg-gradient-to-r from-[#ffc9c9] via-[#fff0b8] to-[#cfe6ff] text-[#15130a]`}>{TASK_PLURALS[task]}</Link>
                {category ? <Link href={categoryHref(task, category)} className={`${chip} border border-[#ffe9a8] text-[#ffe9a8] transition-colors hover:bg-[#ffe9a8]/10`}><Sparkles className="h-3.5 w-3.5" /> {category}</Link> : null}
                {minutes ? <span className="text-sm text-[var(--slot4-muted-text)]">{minutes} minute read</span> : null}
              </div>
            </header>

            <div className="grid gap-12 pt-9 lg:grid-cols-[minmax(0,1fr)_240px] xl:gap-16">
              <div className="min-w-0">
                {intro ? <div id="overview" className={`${prose} scroll-mt-24`} dangerouslySetInnerHTML={{ __html: intro }} /> : null}
                <Gallery images={images} title={post.title} />
                {rest ? <div id={intro ? undefined : 'overview'} className={`${prose} mt-9 scroll-mt-24`} dangerouslySetInnerHTML={{ __html: rest }} /> : null}
                {!html ? <p className="mt-9 text-base text-[var(--slot4-muted-text)]">No description has been added to this post.</p> : null}

                {fileUrl ? (
                  <section id="document" className="mt-12 scroll-mt-24">
                    <h2 className="editable-display text-2xl font-bold">Document</h2>
                    <a href={fileUrl} target="_blank" rel="nofollow noopener noreferrer" className="mt-4 inline-flex h-11 items-center gap-2 rounded-md bg-[var(--slot4-accent)] px-5 text-sm font-bold text-[var(--slot4-on-accent)]">Open document <ExternalLink className="h-4 w-4" /></a>
                  </section>
                ) : null}

                {facts.length ? (
                  <section id="details" className="mt-12 scroll-mt-24">
                    <h2 className="editable-display text-2xl font-bold">Details</h2>
                    <dl className="mt-5 divide-y divide-[var(--editable-border)] rounded-lg bg-[var(--slot4-panel-bg)] px-5">
                      {facts.map(([label, value]) => (
                        <div key={label} className="grid gap-1 py-4 text-sm sm:grid-cols-[140px_1fr]">
                          <dt className="text-[var(--slot4-muted-text)]">{label}</dt>
                          <dd className="break-words">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    {mapSrc ? <iframe src={mapSrc} title={`Map for ${post.title}`} loading="lazy" className="mt-5 h-72 w-full rounded-lg border-0" /> : null}
                  </section>
                ) : null}

                {task === 'article' ? <div id="comments" className="scroll-mt-24"><EditableArticleComments slug={post.slug} comments={comments} /></div> : null}
              </div>

              <aside className="lg:sticky lg:top-[88px] lg:self-start">
                <AuthorLink name={author} avatar={isProfile ? images[0] : ''} linked={!isProfile} />
                <div className="mt-4 flex gap-2">
                  {website ? (
                    <a href={website} target="_blank" rel="nofollow noopener noreferrer" className="inline-flex h-11 flex-1 items-center justify-center rounded-md bg-[var(--slot4-accent)] px-4 text-sm font-bold text-[var(--slot4-on-accent)] transition-[filter] hover:brightness-110">Visit website</a>
                  ) : (
                    <Link href={`/contact?subject=${encodeURIComponent(post.title)}`} className="inline-flex h-11 flex-1 items-center justify-center rounded-md bg-[var(--slot4-accent)] px-4 text-sm font-bold text-[var(--slot4-on-accent)] transition-[filter] hover:brightness-110">Contact us</Link>
                  )}
                  {email ? <a href={`mailto:${email}`} aria-label={`Email ${email}`} className={`${outlineButton} w-11`}><Mail className="h-4 w-4" /></a> : null}
                  {phone ? <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} aria-label={`Call ${phone}`} className={`${outlineButton} w-11`}><Phone className="h-4 w-4" /></a> : null}
                </div>
                {items.length > 1 ? <div className="mt-7 hidden border-t border-[var(--editable-border)] pt-6 lg:block"><DetailToc items={items} /></div> : null}
                <div className="mt-7"><DetailActions href={href} title={post.title} /></div>
              </aside>
            </div>
          </div>
        </article>

        {related.length ? (
          <section id="related" className="mt-14 scroll-mt-24 border-t border-[var(--editable-border)] pt-9 sm:mx-10">
            <div className="mb-5 flex items-baseline justify-between gap-4">
              <h2 className="editable-display text-xl font-bold">More {TASK_PLURALS[task].toLowerCase()}</h2>
              <Link href={taskRoute(task)} className="shrink-0 py-2 text-sm font-semibold text-[var(--slot4-accent)] hover:underline">View all</Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {related.map((item) => <ContentCard key={item.id || item.slug} task={task} post={item} compact />)}
            </div>
          </section>
        ) : null}
      </main>
    </EditableSiteShell>
  )
}

function AuthorLink({ name, avatar, linked }: { name: string; avatar?: string; linked: boolean }) {
  const label = name || SITE_CONFIG.name
  const inner = (
    <>
      {name ? <Avatar name={name} src={avatar} className="h-10 w-10" /> : <LogoMark className="h-10 w-10" />}
      <span className="min-w-0 truncate">{label}</span>
      {linked ? <ArrowUpRight className="h-4 w-4 shrink-0" /> : null}
    </>
  )
  const className = 'flex items-center gap-3 text-base font-semibold'
  return linked ? <Link href={name ? `/search?q=${encodeURIComponent(name)}` : '/about'} className={`${className} hover:underline`}>{inner}</Link> : <p className={className}>{inner}</p>
}

/** Whole, uncropped images framed by a blurred copy of themselves. */
function Gallery({ images, title }: { images: string[]; title: string }) {
  if (!images.length) return null
  return (
    <div id="images" className={`mt-8 grid scroll-mt-24 gap-3 ${images.length > 1 ? 'sm:grid-cols-2' : ''}`}>
      {images.map((image, index) => (
        <a
          key={image}
          href={image}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open image ${index + 1} of ${images.length} full size`}
          className={`relative isolate flex items-center justify-center overflow-hidden rounded-lg bg-[var(--slot4-panel-bg)] p-4 ${images.length > 1 ? 'aspect-[5/4]' : 'aspect-[4/3]'} ${images.length > 2 && images.length % 2 && !index ? 'sm:col-span-2 sm:aspect-[16/9]' : ''}`}
        >
          <PostImage src={image} className="absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-70 blur-2xl" />
          <PostImage src={image} alt={images.length > 1 ? `${title}, image ${index + 1}` : title} className="max-h-full max-w-full rounded-md object-contain" />
        </a>
      ))}
    </div>
  )
}
