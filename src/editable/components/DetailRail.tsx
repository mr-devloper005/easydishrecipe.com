'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Bookmark, Check, Flag, Share2 } from 'lucide-react'
import { useSavedPosts } from '@/editable/components/saved-posts'

export type TocItem = { id: string; label: string; depth: 0 | 1 }

export function DetailToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id || '')

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      let current = items[0]?.id || ''
      for (const item of items) {
        const el = document.getElementById(item.id)
        if (el && (atEnd || el.getBoundingClientRect().top <= 140)) current = item.id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [items])

  const activeIndex = items.findIndex((item) => item.id === active)

  return (
    <nav aria-label="On this page" className="max-h-[45vh] overflow-y-auto">
      {items.map((item, index) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          aria-current={item.id === active ? 'location' : undefined}
          className={`block border-l py-1.5 text-sm leading-6 transition-colors hover:text-white ${item.depth ? 'pl-9' : 'pl-4'} ${index <= activeIndex ? 'border-[#ffe9a8] font-semibold text-white' : 'border-[var(--editable-border)] text-[var(--slot4-muted-text)]'}`}
        >
          {item.label}
        </a>
      ))}
    </nav>
  )
}

const action = 'inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[var(--slot4-panel-bg)] px-3 text-sm font-semibold transition-colors hover:bg-[var(--slot4-surface-bg)]'

export function DetailActions({ href, title }: { href: string; title: string }) {
  const { saved, toggle } = useSavedPosts()
  const [notice, setNotice] = useState('')
  const isSaved = saved.some((item) => item.href === href)

  const share = async () => {
    const url = `${window.location.origin}${href}`
    if (typeof navigator.share === 'function') {
      // Rejects when the visitor closes the share sheet, which needs no message.
      await navigator.share({ title, url }).catch(() => undefined)
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setNotice('Link copied')
    } catch {
      setNotice('Copy the link from the address bar')
    }
    window.setTimeout(() => setNotice(''), 2500)
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      <button type="button" onClick={share} className={action}><Share2 className="h-4 w-4" /> Share</button>
      <button type="button" onClick={() => toggle({ href, title })} aria-pressed={isSaved} className={`${action} ${isSaved ? 'text-[var(--slot4-accent)]' : ''}`}>
        <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved' : 'Bookmark'}
      </button>
      <Link href={`/contact?subject=${encodeURIComponent(`Report: ${title}`)}`} className={`${action} col-span-2`}><Flag className="h-4 w-4" fill="currentColor" /> Flag content</Link>
      <p role="status" className="col-span-2 flex min-h-5 items-center gap-1.5 text-sm text-[var(--slot4-accent)]">{notice ? <><Check className="h-4 w-4" /> {notice}</> : null}</p>
    </div>
  )
}
