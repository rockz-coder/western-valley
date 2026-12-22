import React from 'react'

import type { Media as MediaType } from '@/payload-types'
import { cn } from '@/utilities/ui'

/*
 * Goldeneye: tiny text helpers for the page blocks (no rich text editor needed).
 *   *word*   → red word (Western Valley: upright; gold on dark)     **word** → bold word     new line → new line
 */

export const asMedia = (value: unknown): MediaType | null =>
  value && typeof value === 'object' && 'url' in (value as object) ? (value as MediaType) : null

/** Inline marks: **bold** and *gold*. */
export const inline = (text: string, goldClass = 'text-ge-brass'): React.ReactNode[] =>
  text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part))
      return (
        <strong className="font-semibold text-current" key={i}>
          {part.slice(2, -2)}
        </strong>
      )
    if (/^\*[^*]+\*$/.test(part))
      return (
        // Western Valley: upright, coloured word (Marcellus has no italic)
        <em className={cn('not-italic', goldClass)} key={i}>
          {part.slice(1, -1)}
        </em>
      )
    return <React.Fragment key={i}>{part}</React.Fragment>
  })

/** Heading text: every line becomes its own line. */
export const HeadingText: React.FC<{ text?: string | null; goldClass?: string }> = ({
  text,
  goldClass,
}) => {
  if (!text) return null
  const lines = text.split('\n').filter((l) => l.trim() !== '')
  return (
    <>
      {lines.map((line, i) => (
        <React.Fragment key={i}>
          {i > 0 && <br />}
          {inline(line, goldClass)}
        </React.Fragment>
      ))}
    </>
  )
}

/** Paragraphs: an empty line starts a new paragraph. */
export const Paragraphs: React.FC<{ text?: string | null; className?: string }> = ({
  text,
  className,
}) => {
  if (!text) return null
  return (
    <>
      {text
        .split(/\n\s*\n/)
        .filter((p) => p.trim())
        .map((p, i) => (
          <p className={cn('m-0 whitespace-pre-line', i > 0 && 'mt-3', className)} key={i}>
            {inline(p.trim())}
          </p>
        ))}
    </>
  )
}

/** Small uppercase label used above headings. */
export const Eyebrow: React.FC<{ text?: string | null; className?: string }> = ({
  text,
  className,
}) =>
  text ? (
    <p
      className={cn(
        // Pushpo: short line before the text (Bay Icon style)
        'm-0 mb-3.5 flex items-center gap-3.5 text-[12.5px] font-extrabold uppercase tracking-[.18em] text-ge-gold-ink',
        className,
      )}
    >
      <span aria-hidden="true" className="h-[1.5px] w-[34px] shrink-0 bg-current" />
      {text}
    </p>
  ) : null

export const BG: Record<string, string> = {
  paper: 'bg-ge-paper',
  white: 'border-t border-ge-line bg-white',
  grey: 'bg-ge-paper-2',
  navy: 'bg-ge-navy text-white',
}

/** Big section heading sizes from the design (56 px desktop). */
export const h2Big =
  'ge-disp m-0 text-[36px] font-semibold leading-none md:text-[52px] lg:text-[56px]'

/** Is the link outside the website? */
export const isExternal = (url?: string | null) => !!url && /^https?:\/\//.test(url)
