import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import React from 'react'

import { cn } from '@/utilities/ui'

import { isExternal } from './text'

/* Goldeneye: buttons used by the page blocks (Navy / Outline / Gold / White / Green). */

export type ButtonItem = {
  id?: string | null
  label?: string | null
  url?: string | null
  style?: string | null
}

const LOOK: Record<string, string> = {
  solid: 'bg-ge-navy-2 text-white',
  outline: 'border-[1.5px] border-ge-navy-2 text-ge-navy-2',
  gold: 'ge-goldbtn font-bold', // Western Valley: gold with charcoal text
  white: 'bg-white text-ge-ink',
  green: 'bg-ge-ok text-white',
}

/** On a navy background "Navy" becomes white and "Outline" a white line. */
const LOOK_DARK: Record<string, string> = {
  ...LOOK,
  solid: 'bg-white text-ge-navy-2',
  outline: 'border-[1.5px] border-white/60 text-white',
}

export const Arrow: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    aria-hidden="true"
    className="ge-arr"
    fill="none"
    height={size}
    stroke="currentColor"
    strokeWidth="2.2"
    viewBox="0 0 24 24"
    width={size}
  >
    <path d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
)

const WhatsAppIcon = () => (
  <svg
    aria-hidden="true"
    fill="none"
    height="16"
    stroke="currentColor"
    strokeWidth="2"
    viewBox="0 0 24 24"
    width="16"
  >
    <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z" />
  </svg>
)

export const linkProps = (url?: string | null) =>
  isExternal(url) ? { target: '_blank', rel: 'noopener noreferrer' } : {}

export const ButtonLink: React.FC<{
  item: ButtonItem
  dark?: boolean
  arrow?: boolean
  className?: string
}> = ({ item, dark, arrow, className }) => {
  if (!item.label || !item.url) return null
  const look = (dark ? LOOK_DARK : LOOK)[item.style || 'solid'] || LOOK.solid
  const green = item.style === 'green'
  return (
    <Link
      className={cn(
        'ge-btn inline-flex h-[54px] items-center gap-2.5 rounded-full px-[26px] font-bold no-underline',
        look,
        className,
      )}
      href={item.url}
      {...linkProps(item.url)}
    >
      {green && <WhatsAppIcon />}
      {item.label}
      {arrow && !green && item.style !== 'outline' && <Arrow />}
    </Link>
  )
}

export const ButtonRow: React.FC<{
  items?: ButtonItem[] | null
  dark?: boolean
  arrow?: boolean
  className?: string
}> = ({ items, dark, arrow, className }) => {
  const list = (items || []).filter((b) => b.label && b.url)
  if (!list.length) return null
  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      {list.map((b, i) => (
        <ButtonLink arrow={arrow} dark={dark} item={b} key={b.id || i} />
      ))}
    </div>
  )
}
