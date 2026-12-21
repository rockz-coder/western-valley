'use client'

import { useRowLabel } from '@payloadcms/ui'
import React from 'react'

import { propertySectionLabels } from '@/blocks/property/labels'

/**
 * Goldeneye: row label for page-section blocks.
 * Shows "03 · Gallery — My heading" and a "Hidden" tag when "Show this section" is off.
 */
export const SectionRowLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<{
    blockType?: string
    enabled?: boolean
    heading?: string
  }>()

  const name =
    (data?.blockType && propertySectionLabels[data.blockType]) || data?.blockType || 'Section'
  const number = String((rowNumber ?? 0) + 1).padStart(2, '0')
  const hidden = data?.enabled === false

  return (
    <span
      style={{ display: 'inline-flex', alignItems: 'center', gap: 8, opacity: hidden ? 0.6 : 1 }}
    >
      <span>
        {number} · <strong>{name}</strong>
        {data?.heading ? <span style={{ opacity: 0.7 }}> — {data.heading}</span> : null}
      </span>
      {hidden && (
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            padding: '1px 8px',
            borderRadius: 99,
            background: 'var(--theme-elevation-150)',
          }}
        >
          Hidden
        </span>
      )}
    </span>
  )
}
