'use client'

import React, { useEffect, useState } from 'react'

import { type PlotStatus, plotStatusOptions } from '@/lib/property/constants'
import { type CategoryDefaults, type CellOverrides, formatTaka } from '@/lib/property/section'

type Props = {
  /** e.g. "A-03" */
  label: string
  category: CategoryDefaults | undefined
  overrides: CellOverrides | undefined
  isLand: boolean
  onSave: (overrides: CellOverrides | undefined) => void
  onClose: () => void
}

type Form = {
  titleEn: string
  titleBn: string
  size: string
  facingEn: string
  facingBn: string
  roadFt: string
  price: string
  corner: '' | 'yes' | 'no'
  status: '' | PlotStatus
}

const toForm = (o: CellOverrides | undefined): Form => ({
  titleEn: o?.title?.en ?? '',
  titleBn: o?.title?.bn ?? '',
  size: o?.size !== undefined ? String(o.size) : '',
  facingEn: o?.facing?.en ?? '',
  facingBn: o?.facing?.bn ?? '',
  roadFt: o?.roadFt !== undefined ? String(o.roadFt) : '',
  price: o?.price !== undefined ? String(o.price) : '',
  corner: o?.cornerPremium === undefined ? '' : o.cornerPremium ? 'yes' : 'no',
  status: o?.status ?? '',
})

const num = (v: string): number | undefined => {
  if (v.trim() === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

const text = (en: string, bn: string) => {
  const t: { en?: string; bn?: string } = {}
  if (en.trim()) t.en = en.trim()
  if (bn.trim()) t.bn = bn.trim()
  return Object.keys(t).length ? t : undefined
}

/** Turns the form into overrides: only fields you filled in are stored. */
const toOverrides = (
  f: Form,
  isLand: boolean,
  cat: CategoryDefaults | undefined,
): CellOverrides | undefined => {
  const o: CellOverrides = {}
  const title = text(f.titleEn, f.titleBn)
  if (title) o.title = title
  const facing = text(f.facingEn, f.facingBn)
  if (facing) o.facing = facing
  const size = num(f.size)
  if (size !== undefined && size !== cat?.sizeSq) o.size = size
  const price = num(f.price)
  if (price !== undefined && price !== cat?.price) o.price = price
  if (isLand) {
    const road = num(f.roadFt)
    if (road !== undefined && road !== cat?.roadFt) o.roadFt = road
    if (f.corner) {
      const corner = f.corner === 'yes'
      if (corner !== Boolean(cat?.cornerPremium)) o.cornerPremium = corner
    }
  }
  if (f.status && f.status !== (cat?.status ?? 'available')) o.status = f.status
  return Object.keys(o).length ? o : undefined
}

/**
 * Goldeneye: small panel to give ONE box its own values.
 * Empty fields keep the category value (shown as grey placeholder).
 */
export const EditPanel: React.FC<Props> = ({
  label,
  category,
  overrides,
  isLand,
  onSave,
  onClose,
}) => {
  const [form, setForm] = useState<Form>(() => toForm(overrides))
  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const catStatus = category?.status ?? 'available'
  const catStatusLabel = plotStatusOptions.find((s) => s.value === catStatus)?.label

  return (
    <div
      className="ge-psb-modal"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="presentation"
    >
      <div
        aria-labelledby="ge-psb-edit-title"
        aria-modal="true"
        className="ge-psb-modal__panel"
        role="dialog"
      >
        <div className="ge-psb-modal__head">
          <div>
            <h3 id="ge-psb-edit-title">Edit box {label}</h3>
            <p>
              Category: <strong>{category?.title || 'missing'}</strong>. Leave a field empty to use
              the category value (grey text).
            </p>
          </div>
          <button aria-label="Close" className="ge-psb-iconbtn" onClick={onClose} type="button">
            ×
          </button>
        </div>

        <div className="ge-psb-form">
          <label>
            Title (English)
            <input
              onChange={(e) => set('titleEn', e.target.value)}
              placeholder={category?.title ?? ''}
              value={form.titleEn}
            />
          </label>
          <label>
            Title (বাংলা)
            <input
              onChange={(e) => set('titleBn', e.target.value)}
              placeholder="Same as English"
              value={form.titleBn}
            />
          </label>
          <label>
            Size (sq ft)
            <input
              inputMode="decimal"
              onChange={(e) => set('size', e.target.value)}
              placeholder={category?.sizeSq != null ? String(category.sizeSq) : ''}
              value={form.size}
            />
          </label>
          <label>
            Price (৳)
            <input
              inputMode="decimal"
              onChange={(e) => set('price', e.target.value)}
              placeholder={
                category?.price != null ? `${category.price} (${formatTaka(category.price)})` : ''
              }
              value={form.price}
            />
          </label>
          <label>
            Facing (English)
            <input
              onChange={(e) => set('facingEn', e.target.value)}
              placeholder={category?.facing ?? ''}
              value={form.facingEn}
            />
          </label>
          <label>
            Facing (বাংলা)
            <input
              onChange={(e) => set('facingBn', e.target.value)}
              placeholder="Same as English"
              value={form.facingBn}
            />
          </label>
          {isLand && (
            <>
              <label>
                Road (ft)
                <input
                  inputMode="decimal"
                  onChange={(e) => set('roadFt', e.target.value)}
                  placeholder={category?.roadFt != null ? String(category.roadFt) : ''}
                  value={form.roadFt}
                />
              </label>
              <label>
                Corner premium
                <select
                  onChange={(e) => set('corner', e.target.value as Form['corner'])}
                  value={form.corner}
                >
                  <option value="">
                    Category default ({category?.cornerPremium ? 'Yes' : 'No'})
                  </option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </label>
            </>
          )}
        </div>

        <div className="ge-psb-form__status">
          <span>Status</span>
          <div className="ge-button-group__buttons">
            <button
              className={`ge-button-group__button${form.status === '' ? ' is-selected' : ''}`}
              onClick={() => set('status', '')}
              type="button"
            >
              Category default ({catStatusLabel})
            </button>
            {plotStatusOptions.map((s) => (
              <button
                className={`ge-button-group__button ge-button-group__button--${s.value}${
                  form.status === s.value ? ' is-selected' : ''
                }`}
                key={s.value}
                onClick={() => set('status', s.value)}
                type="button"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ge-psb-modal__foot">
          <button
            className="ge-psb-btn ge-psb-btn--ghost"
            onClick={() => {
              onSave(undefined)
            }}
            type="button"
          >
            Reset to category defaults
          </button>
          <span style={{ flex: 1 }} />
          <button className="ge-psb-btn ge-psb-btn--ghost" onClick={onClose} type="button">
            Cancel
          </button>
          <button
            className="ge-psb-btn ge-psb-btn--primary"
            onClick={() => onSave(toOverrides(form, isLand, category))}
            type="button"
          >
            Save box
          </button>
        </div>
      </div>
    </div>
  )
}
