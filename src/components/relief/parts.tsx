import React from 'react'

import { Media } from '@/components/Media'
import { type ButtonItem, linkProps } from '@/components/pageBlocks/buttons'
import { asMedia, HeadingText, Paragraphs } from '@/components/pageBlocks/text'
import { Link } from '@/i18n/client'

/* Western Valley: small parts used by all sections. */

export const H2: React.FC<{ text?: string | null }> = ({ text }) =>
  text ? (
    <h2>
      <HeadingText goldClass="st-hl" text={text} />
    </h2>
  ) : null

export const Words: React.FC<{ text?: string | null }> = ({ text }) =>
  text ? (
    <div className="st-words">
      <Paragraphs text={text} />
    </div>
  ) : null

/** Heading on the left, text on the right. */
export const Lead: React.FC<{ heading?: string | null; text?: string | null }> = ({
  heading,
  text,
}) =>
  heading || text ? (
    <div className="st-lead">
      <H2 text={heading} />
      <Words text={text} />
    </div>
  ) : null

export const Buttons: React.FC<{ items?: ButtonItem[] | null }> = ({ items }) => {
  const list = (items || []).filter((b) => b.label && b.url)
  return list.length ? (
    <div className="st-row">
      {list.map((b, i) => (
        <Link
          className={i ? 'st-link' : 'st-btn'}
          href={b.url!}
          key={b.id || i}
          {...linkProps(b.url)}
        >
          {b.label}
        </Link>
      ))}
    </div>
  ) : null
}

/** The button of a section (one link). */
export const One: React.FC<{
  link?: { label?: string | null; url?: string | null } | null
  quiet?: boolean
}> = ({ link, quiet }) =>
  link?.label && link.url ? (
    <Link className={quiet ? 'st-link' : 'st-btn'} href={link.url} {...linkProps(link.url)}>
      {link.label}
    </Link>
  ) : null

/** A picture that fills its box. */
export const Fill: React.FC<{ image: unknown; size: string; priority?: boolean }> = ({
  image,
  size,
  priority,
}) => {
  const m = asMedia(image)
  return m ? (
    <Media
      fill
      htmlElement={null}
      imgClassName="st-cover"
      priority={priority}
      resource={m}
      size={size}
    />
  ) : null
}

/** A picture in its own shape. */
export const Pic: React.FC<{ image: unknown; size: string }> = ({ image, size }) => {
  const m = asMedia(image)
  return m ? <Media htmlElement={null} resource={m} size={size} /> : null
}
