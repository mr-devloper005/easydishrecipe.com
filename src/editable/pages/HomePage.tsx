import type { Metadata } from 'next'
import { SchemaJsonLd } from '@/components/seo/schema-jsonld'
import { SITE_CONFIG } from '@/lib/site-config'
import { buildPageMetadata } from '@/lib/seo'
import { fetchHomeTaskFeed, fetchPaginatedTaskPosts } from '@/lib/task-data'
import { Ads } from '@/lib/ads'
import { getPostImage, uniquePosts } from '@/editable/cards/post-data'
import { pagesContent } from '@/editable/content/pages.content'
import {
  EditableHomeCta,
  EditableHomeHero,
  EditableMagazineSplit,
  EditableStoryRail,
  EditableTimeCollections,
  type HomeFeed,
} from '@/editable/sections/HomeSections'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/',
    title: pagesContent.home.metadata.title,
    description: pagesContent.home.metadata.description,
    openGraphTitle: pagesContent.home.metadata.openGraphTitle,
    openGraphDescription: pagesContent.home.metadata.openGraphDescription,
    image: SITE_CONFIG.defaultOgImage,
    keywords: [...pagesContent.home.metadata.keywords],
  })
}

/**
 * Posts for every enabled task. The task-scoped feed trusts posts without type
 * metadata; the mixed feed keeps posts whose category is outside the shared
 * list. Merging both means nothing published is dropped from the homepage.
 */
async function fetchHomeFeeds(): Promise<HomeFeed[]> {
  const tasks = SITE_CONFIG.tasks.filter((task) => task.enabled)
  const [mixed, ...scoped] = await Promise.all([
    fetchHomeTaskFeed(24, { timeoutMs: 5000 }),
    ...tasks.map((task) => fetchPaginatedTaskPosts(task.key, { limit: 24 })),
  ])
  return tasks
    .map((task, index) => ({
      task: task.key,
      posts: uniquePosts([...scoped[index].posts, ...(mixed.find((item) => item.task.key === task.key)?.posts || [])]),
    }))
    .filter(({ posts }) => posts.length)
}

export default async function HomePage() {
  const feeds = await fetchHomeFeeds()
  const [lead, second, ...others] = feeds
  const spotlight = lead?.posts[0]
  const railCount = 7
  const gridCount = second ? 6 : 9
  const baseUrl = SITE_CONFIG.baseUrl.replace(/\/$/, '')

  return (
    <EditableSiteShell cover={getPostImage(spotlight)}>
      <main>
        <SchemaJsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: SITE_CONFIG.name,
            url: baseUrl,
            potentialAction: {
              '@type': 'SearchAction',
              target: `${baseUrl}/search?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          }}
        />

        <EditableHomeHero task={lead?.task || 'image'} post={spotlight} />
        <EditableStoryRail feeds={feeds} />
        <Ads slot="header" showLabel eager className="mx-auto mt-8 w-full" />

        {lead ? (
          <>
            <EditableMagazineSplit
              main={{ task: lead.task, posts: lead.posts.length > 1 ? lead.posts.slice(1, 1 + gridCount) : lead.posts }}
              rail={second ? { task: second.task, posts: second.posts.slice(0, railCount) } : undefined}
            />
            <EditableTimeCollections
              feeds={[
                { task: lead.task, posts: lead.posts.slice(1 + gridCount) },
                ...(second ? [{ task: second.task, posts: second.posts.slice(railCount) }] : []),
                ...others,
              ]}
            />
          </>
        ) : (
          <EditableHomeCta />
        )}

        <Ads slot="sidebar" showLabel className="mx-auto mt-14 w-full" />
      </main>
    </EditableSiteShell>
  )
}
