import type { DefaultServerCellComponentProps } from 'payload'

import Link from 'next/link'
import React from 'react'

import { generatePreviewPath } from '@/utilities/generatePreviewPath'

/* Goldeneye: custom cells for the Properties list (admin). */

type MediaLike = {
  url?: string | null
  alt?: string | null
  sizes?: { thumbnail?: { url?: string | null } | null } | null
}

const adminEditURL = (props: DefaultServerCellComponentProps) => {
  const adminRoute = props.payload.config.routes.admin || '/admin'
  return `${adminRoute}/collections/${props.collectionSlug}/${props.rowData.id}`
}

/** Title column: small thumbnail of the featured image + the title as a link to the edit screen. */
export const ProjectTitleCell = async (props: DefaultServerCellComponentProps) => {
  const { rowData, payload } = props
  const title = (props.cellData as string) || (rowData.title as string) || 'Untitled'

  let image = rowData.featuredImage as MediaLike | number | null | undefined
  if (image && typeof image !== 'object') {
    try {
      image = (await payload.findByID({ collection: 'media', id: image, depth: 0 })) as MediaLike
    } catch {
      image = null
    }
  }
  const src = image && typeof image === 'object' ? image.sizes?.thumbnail?.url || image.url : null

  return (
    <Link
      href={adminEditURL(props)}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}
    >
      <span
        style={{
          width: 44,
          height: 44,
          flexShrink: 0,
          borderRadius: 6,
          overflow: 'hidden',
          background: 'var(--theme-elevation-100)',
          display: 'grid',
          placeItems: 'center',
          fontSize: 10,
          opacity: src ? 1 : 0.6,
        }}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="" src={src} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          'No image'
        )}
      </span>
      <span style={{ fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 }}>
        {title}
      </span>
    </Link>
  )
}

const buttonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  height: 28,
  padding: '0 12px',
  borderRadius: 6,
  border: '1px solid var(--theme-elevation-250)',
  color: 'var(--theme-elevation-800)',
  textDecoration: 'none',
  fontSize: 12.5,
  fontWeight: 600,
  whiteSpace: 'nowrap',
}

/** The website address of a row (drafts included through preview). Home page = "/". */
const viewURLFor = (collection: string, slug: string | undefined) => {
  if (!slug) return null
  if (collection === 'pages' && slug === 'home') {
    const params = new URLSearchParams({
      path: '/',
      previewSecret: process.env.PREVIEW_SECRET || '',
    })
    return `/next/preview?${params.toString()}`
  }
  if (collection !== 'pages' && collection !== 'projects' && collection !== 'posts') return null
  return generatePreviewPath({ collection, slug, req: undefined as never })
}

/** Last column: View (website page, drafts included through preview) and Edit. Used by Properties and Pages. */
export const ListActionsCell = (props: DefaultServerCellComponentProps) => {
  const viewURL = viewURLFor(props.collectionSlug, props.rowData.slug as string | undefined)

  return (
    <span style={{ display: 'inline-flex', gap: 6 }}>
      {viewURL && (
        <a href={viewURL} rel="noopener noreferrer" style={buttonStyle} target="_blank">
          View ↗
        </a>
      )}
      <Link href={adminEditURL(props)} style={buttonStyle}>
        Edit
      </Link>
    </span>
  )
}

/** Kept for the Properties list (same cell). */
export const ProjectActionsCell = ListActionsCell
