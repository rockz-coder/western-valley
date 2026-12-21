'use client'

import { useAllFormFields } from '@payloadcms/ui'
import { reduceFieldsToValues } from 'payload/shared'
import React, { useMemo } from 'react'

import { propertySectionLabels } from '@/blocks/property/labels'
import {
  type SectionBlock,
  isSectionEmpty,
  resolveSections,
  sectionsNotInTemplate,
} from '@/lib/resolveSections'

import { usePropertyTypeSections } from '../propertyAdminApi'

type Row = { type: string; note: string; tone: 'project' | 'template' | 'muted' }

const name = (type: string) => propertySectionLabels[type] || type

const toneStyle: Record<Row['tone'], React.CSSProperties> = {
  project: { background: '#e3f1e9', color: '#1f6b4a' },
  template: { background: 'var(--theme-elevation-100)', color: 'var(--theme-elevation-800)' },
  muted: {
    background: 'transparent',
    color: 'var(--theme-elevation-500)',
    border: '1px dashed var(--theme-elevation-250)',
  },
}

/**
 * Goldeneye: read-only list at the top of "Page sections (overrides)".
 * Shows the sections the page will show, in template order, and where each one comes from.
 */
export const ResolvedSections: React.FC = () => {
  const [fields] = useAllFormFields()
  const data = useMemo(
    () =>
      reduceFieldsToValues(fields, true) as { propertyType?: unknown; sections?: SectionBlock[] },
    [fields],
  )
  const typeRef = data.propertyType
  const typeId = (
    typeRef && typeof typeRef === 'object' ? (typeRef as { id: number }).id : typeRef
  ) as number | string | undefined
  const { data: types, loading, error } = usePropertyTypeSections(typeId)
  const template = types[0] as { title?: string; sections?: SectionBlock[] } | undefined

  const { rows, warnings } = useMemo(() => {
    const project = { sections: data.sections || [] }
    const resolved = resolveSections(project, template)
    const shown = new Map(resolved.map((r) => [r.type, r]))
    const own = new Map(project.sections.map((b) => [b.blockType, b]))
    const list: Row[] = []
    for (const tpl of template?.sections || []) {
      if (list.some((r) => r.type === tpl.blockType)) continue
      const r = shown.get(tpl.blockType)
      const mine = own.get(tpl.blockType)
      if (tpl.enabled === false)
        list.push({ type: tpl.blockType, note: 'Hidden in the template', tone: 'muted' })
      else if (!r)
        list.push({ type: tpl.blockType, note: 'Hidden for this property', tone: 'muted' })
      else if (r.source === 'project')
        list.push({ type: tpl.blockType, note: 'Using project content', tone: 'project' })
      else
        list.push({
          type: tpl.blockType,
          note:
            mine && isSectionEmpty(mine)
              ? 'Using template default (your section is empty)'
              : 'Using template default',
          tone: 'template',
        })
    }
    const notIn = sectionsNotInTemplate(project, template).map(
      (type) => `“${name(type)}” is not in this template, so it will not be shown.`,
    )
    return { rows: list, warnings: notIn }
  }, [data.sections, template])

  const box: React.CSSProperties = {
    padding: 16,
    borderRadius: 10,
    border: '1px solid var(--theme-elevation-150)',
    background: 'var(--theme-elevation-50)',
    marginBottom: 24,
  }

  if (!typeId)
    return (
      <div style={box}>
        <strong>Select a Property Type first</strong> (Details tab). Its sections are listed here.
      </div>
    )

  return (
    <div style={box}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
        <strong>Sections on the page (after “Price &amp; instalments”)</strong>
        {template?.title && <span style={{ opacity: 0.7 }}>Template: {template.title}</span>}
      </div>
      {loading && <p style={{ margin: 0, opacity: 0.7 }}>Loading template…</p>}
      {error && (
        <p style={{ margin: 0, color: 'var(--theme-error-500)' }}>
          Could not load the template: {error}
        </p>
      )}
      {!loading && !error && rows.length === 0 && (
        <p style={{ margin: 0, opacity: 0.8 }}>This template has no page sections.</p>
      )}
      <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
        {rows.map((row, i) => (
          <li
            key={row.type}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <span style={{ opacity: row.tone === 'muted' ? 0.6 : 1 }}>
              {String(i + 1).padStart(2, '0')} · {name(row.type)}
            </span>
            <span
              style={{
                ...toneStyle[row.tone],
                padding: '2px 10px',
                borderRadius: 99,
                fontSize: 12,
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              {row.note}
            </span>
          </li>
        ))}
      </ol>
      {warnings.map((w) => (
        <p
          key={w}
          style={{
            margin: '10px 0 0',
            color: 'var(--theme-warning-600, #8f4e10)',
            fontWeight: 600,
          }}
        >
          ⚠ {w}
        </p>
      ))}
    </div>
  )
}
