import { Archivo, Inter } from 'next/font/google'

// next/font self-hosts these at build time. Do not switch back to @import from
// fonts.googleapis.com: the site CSP (style-src/font-src 'self') blocks it.
const display = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
  variable: '--font-archivo',
})

const body = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export const editableFontClassName = `${display.variable} ${body.variable}`
