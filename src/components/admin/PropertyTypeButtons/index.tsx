'use client'

import type { RelationshipFieldClientComponent } from 'payload'

import {
  FieldDescription,
  FieldError,
  FieldLabel,
  useField,
  useForm,
  useFormFields,
} from '@payloadcms/ui'
import React from 'react'

import { clearContent, countBoxes, hasContent, normalizeSection } from '@/lib/property/section'

import { usePropertyTypes } from '../propertyAdminApi'
import '../ButtonGroupField/index.scss'

/**
 * Goldeneye: the Property Type relationship shown as single-select buttons.
 * If the new type has another base type (e.g. Land → Flat) and the plot builder
 * already has boxes or roads, it asks before clearing them.
 */
export const PropertyTypeButtons: RelationshipFieldClientComponent = (props) => {
  const { field, path: pathFromProps, readOnly } = props
  const path = pathFromProps ?? field.name
  const { value, setValue, showError, disabled } = useField<number | string | null>({ path })
  const { data: types, loading, error } = usePropertyTypes()
  const { setModified } = useForm()

  const { section, dispatch } = useFormFields(([fields, dispatchFields]) => ({
    section: fields.propertySection?.value,
    dispatch: dispatchFields,
  }))

  const currentId = value && typeof value === 'object' ? (value as { id: number }).id : value
  const current = types.find((t) => String(t.id) === String(currentId))

  // Keep the hidden "baseType" field in step, so Flat-only fields (Project status) show at once
  const baseTypeValue = useFormFields(([fields]) => fields.baseType?.value)
  const currentBase = current?.baseType ?? null
  React.useEffect(() => {
    if (currentBase && baseTypeValue !== currentBase) {
      dispatch({ type: 'UPDATE', path: 'baseType', value: currentBase })
    }
  }, [currentBase, baseTypeValue, dispatch])

  const choose = (id: number | string) => {
    if (String(id) === String(currentId)) return
    const next = types.find((t) => String(t.id) === String(id))
    const builder = normalizeSection(section)

    if (current && next && current.baseType !== next.baseType && hasContent(builder)) {
      const boxes = countBoxes(builder)
      const ok = window.confirm(
        `"${next.title}" is a ${next.baseType} type, but the Property Section has ${boxes} box(es)` +
          ` made from ${current.baseType} chips.\n\nChange the type and CLEAR all boxes and roads? (Tabs and rows are kept.)`,
      )
      if (!ok) return
      dispatch({ type: 'UPDATE', path: 'propertySection', value: clearContent(builder) })
    }
    setValue(id)
    setModified(true)
  }

  return (
    <div className={`field-type ge-button-group${showError ? ' error' : ''}`}>
      <FieldLabel label={field.label} path={path} required={field.required} />
      <FieldError path={path} showError={showError} />
      {loading && <p style={{ opacity: 0.7 }}>Loading property types…</p>}
      {error && (
        <p style={{ color: 'var(--theme-error-500)' }}>Could not load property types: {error}</p>
      )}
      {!loading && !error && types.length === 0 && (
        <p style={{ opacity: 0.8 }}>
          No Property Types yet. Create one first under <strong>Properties → Property Types</strong>
          .
        </p>
      )}
      <div className="ge-button-group__buttons" role="radiogroup">
        {types.map((type) => {
          const selected = String(type.id) === String(currentId)
          return (
            <button
              aria-checked={selected}
              className={`ge-button-group__button${selected ? ' is-selected' : ''}`}
              disabled={readOnly || disabled}
              key={type.id}
              onClick={() => choose(type.id)}
              role="radio"
              type="button"
            >
              {type.title}
              <span
                style={{ marginLeft: 8, fontSize: 11, opacity: 0.65, textTransform: 'uppercase' }}
              >
                {type.baseType}
              </span>
            </button>
          )
        })}
      </div>
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}
