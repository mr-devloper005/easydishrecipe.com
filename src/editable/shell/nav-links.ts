import { Images, FileText, Bookmark, Building2, Megaphone, UsersRound, FileDown, type LucideIcon } from 'lucide-react'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { TASK_PLURALS } from '@/editable/cards/post-data'

const icons: Record<TaskKey, LucideIcon> = {
  image: Images,
  profile: UsersRound,
  article: FileText,
  listing: Building2,
  classified: Megaphone,
  sbm: Bookmark,
  pdf: FileDown,
}

/** One entry per content type this site actually publishes. */
export const sectionLinks = SITE_CONFIG.tasks
  .filter((task) => task.enabled)
  .map((task) => ({ label: TASK_PLURALS[task.key], href: task.route, icon: icons[task.key] }))

export const siteLinks = [
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Create', href: '/create' },
]

export const isActivePath = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
