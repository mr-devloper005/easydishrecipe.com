/** Brand mark: a serving cloche on the accent tile. public/favicon.svg uses the same shapes. */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#ffd23f" />
      <circle cx="24" cy="13.4" r="3" fill="#15130a" />
      <path d="M9.5 31.5a14.5 14.5 0 0 1 29 0z" fill="#15130a" />
      <rect x="7" y="34" width="34" height="4" rx="2" fill="#15130a" />
      <path d="M15.6 28.2a8.8 8.8 0 0 1 5.2-5.6" fill="none" stroke="#ffd23f" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}
