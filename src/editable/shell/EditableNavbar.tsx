'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bookmark, CircleHelp, Menu, Search, UserRound, X } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { useSavedPosts } from '@/editable/components/saved-posts'
import { LogoMark } from '@/editable/shell/LogoMark'
import { isActivePath, sectionLinks, siteLinks } from '@/editable/shell/nav-links'

const iconButton = 'relative flex h-11 w-11 items-center justify-center rounded-md text-[var(--slot4-body-text)] transition-colors hover:bg-[var(--slot4-surface-bg)] hover:text-white'
const panel = 'absolute right-0 top-full z-50 mt-2 w-72 rounded-lg border border-[var(--editable-border)] bg-[var(--slot4-surface-bg)] p-2 shadow-[0_16px_40px_rgba(0,0,0,0.5)]'
const panelRow = 'block w-full truncate rounded-md px-3 py-2.5 text-left text-sm text-[var(--slot4-body-text)] transition-colors hover:bg-white/5 hover:text-white'

type OpenPanel = 'menu' | 'saved' | 'account' | null

export function EditableNavbar() {
  const pathname = usePathname()
  const { session, logout } = useEditableLocalAuthSession()
  const { saved } = useSavedPosts()
  const [open, setOpen] = useState<OpenPanel>(null)
  const headerRef = useRef<HTMLElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const toggle = (name: OpenPanel) => setOpen((value) => (value === name ? null : name))
  const close = () => setOpen(null)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null)
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    const onPointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(null)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [])

  return (
    <header ref={headerRef} className="sticky top-0 z-50 bg-[var(--slot4-page-bg)]">
      <div className="mx-auto flex h-16 w-full max-w-[var(--editable-container)] items-center gap-2 px-4 sm:px-6 lg:gap-10">
        <Link href="/" onClick={close} className="flex shrink-0 items-center gap-2.5 lg:w-60">
          <LogoMark />
          <span className="hidden text-base font-bold sm:block">{SITE_CONFIG.name}</span>
        </Link>

        <form action="/search" role="search" className="flex h-11 min-w-0 flex-1 items-center gap-3 rounded-lg bg-[var(--slot4-panel-bg)] px-4 ring-[var(--slot4-accent)] focus-within:ring-2 lg:max-w-[760px]">
          <Search className="h-[18px] w-[18px] shrink-0 text-[var(--slot4-muted-text)]" />
          <input
            ref={searchRef}
            name="q"
            type="search"
            aria-label="Search"
            placeholder="Search"
            className="h-full min-w-0 flex-1 bg-transparent text-base text-white !outline-none placeholder:text-[var(--slot4-muted-text)] sm:text-sm"
          />
        </form>

        <div className="ml-auto flex items-center gap-0.5">
          <Link href="/contact" onClick={close} className={`${iconButton} hidden sm:flex`} aria-label="Help and contact">
            <CircleHelp className="h-5 w-5" />
          </Link>

          <div className="relative">
            <button type="button" onClick={() => toggle('saved')} className={iconButton} aria-expanded={open === 'saved'} aria-label={`Saved posts (${saved.length})`}>
              <Bookmark className="h-5 w-5" />
              {saved.length ? (
                <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#e5384f] px-1 text-[11px] font-bold leading-none text-white">{saved.length}</span>
              ) : null}
            </button>
            {open === 'saved' ? (
              <div className={`${panel} max-sm:-right-12`}>
                <p className="px-3 pb-1 pt-2 text-sm font-semibold">Saved posts</p>
                {saved.length ? (
                  <div className="max-h-80 overflow-y-auto">
                    {saved.map((item) => <Link key={item.href} href={item.href} onClick={close} className={panelRow}>{item.title}</Link>)}
                  </div>
                ) : (
                  <p className="px-3 pb-3 text-sm leading-6 text-[var(--slot4-muted-text)]">Use Bookmark on any post to keep it here, in this browser.</p>
                )}
              </div>
            ) : null}
          </div>

          <div className="relative hidden sm:block">
            {session ? (
              <button type="button" onClick={() => toggle('account')} className={iconButton} aria-expanded={open === 'account'} aria-label="Account">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--slot4-accent)] text-sm font-bold text-[var(--slot4-on-accent)]">{(session.name || session.email)[0]?.toUpperCase()}</span>
              </button>
            ) : (
              <Link href="/login" onClick={close} className={iconButton} aria-label="Log in"><UserRound className="h-5 w-5" /></Link>
            )}
            {session && open === 'account' ? (
              <div className={`${panel} w-56`}>
                <p className="truncate px-3 pb-1 pt-2 text-sm font-semibold">{session.name || session.email}</p>
                <Link href="/create" onClick={close} className={panelRow}>Create</Link>
                <button type="button" onClick={() => { logout(); close() }} className={panelRow}>Log out</button>
              </div>
            ) : null}
          </div>

          <button type="button" onClick={() => toggle('menu')} className={`${iconButton} lg:hidden`} aria-expanded={open === 'menu'} aria-label="Menu">
            {open === 'menu' ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open === 'menu' ? (
        <nav aria-label="Menu" className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-4 py-3 shadow-[0_16px_40px_rgba(0,0,0,0.5)] sm:px-6 lg:hidden">
          {[{ label: 'Home', href: '/' }, ...sectionLinks, ...siteLinks, ...(session ? [] : [{ label: 'Log in', href: '/login' }])].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={close}
              className={`block rounded-md px-3 py-3 text-base ${isActivePath(pathname, link.href) ? 'bg-[var(--slot4-surface-bg)] font-semibold text-white' : 'text-[var(--slot4-body-text)]'}`}
            >
              {link.label}
            </Link>
          ))}
          {session ? <button type="button" onClick={() => { logout(); close() }} className="block w-full rounded-md px-3 py-3 text-left text-base text-[var(--slot4-body-text)]">Log out</button> : null}
        </nav>
      ) : null}
    </header>
  )
}
