'use client'

import { useMemo, useSyncExternalStore } from 'react'

export type SavedPost = { href: string; title: string }

const KEY = 'editable:saved-posts'
const EVENT = 'editable-saved-change'

const subscribe = (notify: () => void) => {
  window.addEventListener(EVENT, notify)
  window.addEventListener('storage', notify)
  return () => {
    window.removeEventListener(EVENT, notify)
    window.removeEventListener('storage', notify)
  }
}

const readRaw = () => {
  try {
    return window.localStorage.getItem(KEY) || '[]'
  } catch {
    return '[]'
  }
}

const parse = (raw: string): SavedPost[] => {
  try {
    const list = JSON.parse(raw)
    return Array.isArray(list)
      ? list.filter((item) => typeof item?.href === 'string' && item.href.startsWith('/') && typeof item?.title === 'string')
      : []
  } catch {
    return []
  }
}

/** Posts bookmarked in this browser. */
export function useSavedPosts() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => '[]')
  const saved = useMemo(() => parse(raw), [raw])

  const toggle = (post: SavedPost) => {
    const current = parse(readRaw())
    const next = current.some((item) => item.href === post.href)
      ? current.filter((item) => item.href !== post.href)
      : [post, ...current].slice(0, 100)
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* storage unavailable */
    }
    window.dispatchEvent(new Event(EVENT))
  }

  return { saved, toggle }
}
