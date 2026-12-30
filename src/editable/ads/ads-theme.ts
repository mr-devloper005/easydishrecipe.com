// ✏️ EDITABLE — theme the ads to match this site. Devs own this file.
// You control the LOOK here (radius, border, shadow, background, label color).
// You CANNOT change the ad's shape/fit from here — that stays locked in
// src/lib/ad-slots.ts, so the ad always displays correctly no matter what.

import type { AdSkin } from '@/lib/ads/ad-frame'

// Site-wide default skin — tune to your brand.
export const adSkin: AdSkin = {
  radius: '8px',
  border: '1px solid #262630',
  shadow: 'none',
  background: '#14141b',
  labelClassName: 'bg-[#ffd23f] text-[#15130a]',
}

// Optional per-slot overrides — adjust only where you need to.
export const adSkinBySlot: Partial<Record<string, AdSkin>> = {
  popup: { radius: '12px' },
  interstitial: { radius: '12px', shadow: '0 20px 60px rgba(0,0,0,0.5)' },
  anchor: { radius: '8px', shadow: '0 6px 24px rgba(0,0,0,0.4)' },
}

/** Merge site default + per-slot override for a slot. */
export function skinFor(slot: string): AdSkin {
  return { ...adSkin, ...(adSkinBySlot[slot] ?? {}) }
}
// junior tweak


