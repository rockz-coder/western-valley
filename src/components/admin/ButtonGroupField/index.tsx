'use client'

import type { RadioFieldClientComponent, Validate } from 'payload'

import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui'
import React, { useCallback } from 'react'

import './index.scss'

/**
 * Goldeneye: shows a radio field as a row of buttons (one can be selected).
 * Known plot statuses get their colours: Available = green, Reserved = orange, Sold = grey.
 * Use it on any `radio` field with: admin.components.Field = '@/components/admin/ButtonGroupField#ButtonGroupField'
 */
export const ButtonGroupField: RadioFieldClientComponent = (props) => {
  const { field, path: pathFromProps, readOnly, validate } = props
  const path = pathFromProps ?? field.name
  const required = field.required

  const options = (field.options || []).map((option) =>
    typeof option === 'string' ? { label: option, value: option } : option,
  )

  // Same as Payload's own radio field: pass the options to the validator
  const memoizedValidate: Validate = useCallback(
    (value, validationOptions) => {
      if (typeof validate === 'function') {
        return validate(
          value as string,
          {
            ...validationOptions,
            options: field.options,
            required,
          } as Parameters<NonNullable<typeof validate>>[1],
        )
      }
      return true
    },
    [validate, field.options, required],
  )

  const { value, setValue, showError, disabled } = useField<string>({
    path,
    validate: memoizedValidate,
  })
  const isDisabled = readOnly || disabled

  return (
    <div className={`field-type ge-button-group${showError ? ' error' : ''}`}>
      <FieldLabel label={field.label} path={path} required={field.required} />
      <FieldError path={path} showError={showError} />
      <div className="ge-button-group__buttons" role="radiogroup">
        {options.map((option) => {
          const selected = value === option.value
          const label = typeof option.label === 'string' ? option.label : option.value
          return (
            <button
              aria-checked={selected}
              className={`ge-button-group__button ge-button-group__button--${option.value}${
                selected ? ' is-selected' : ''
              }`}
              disabled={isDisabled}
              key={option.value}
              onClick={() => setValue(option.value)}
              role="radio"
              type="button"
            >
              {label}
            </button>
          )
        })}
      </div>
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}
