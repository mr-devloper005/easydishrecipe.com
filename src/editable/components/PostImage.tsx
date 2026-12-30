'use client'

import { useEffect, useRef, useState } from 'react'

import { BRAND_COVER } from '@/editable/components/brand-cover'

/** Post image that falls back to brand art when the URL is missing or broken. */
export function PostImage({ src, alt = '', className = '', eager = false }: { src?: string; alt?: string; className?: string; eager?: boolean }) {
  const ref = useRef<HTMLImageElement>(null)
  const [failedSrc, setFailedSrc] = useState('')
  const wanted = src || BRAND_COVER
  const shown = failedSrc === wanted ? BRAND_COVER : wanted

  // An image can fail before hydration attaches onError, so check once on mount.
  useEffect(() => {
    const img = ref.current
    if (img?.complete && img.naturalWidth === 0) setFailedSrc(wanted)
  }, [wanted])

  return (
    <img
      ref={ref}
      src={shown}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailedSrc(wanted)}
      className={className}
    />
  )
}
