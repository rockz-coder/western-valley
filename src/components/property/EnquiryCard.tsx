'use client'

import Link from '@/i18n/client' // Pushpodhara: keeps Bangla visitors on /bn pages
import React, { useState } from 'react'

import type { Header, Project } from '@/payload-types'

import type { BaseType } from '@/lib/property/constants'
import { telHref } from '@/utilities/linkHref'

import { isValidPhone, useLeadForm } from './leads'
import { usePlotSelection } from './PlotSelection'
import { getPropertyStrings } from './strings'
import { useLocale } from '@/i18n/client'

const inputClass =
  'h-12 rounded-xl border border-ge-line bg-white px-3.5 text-[15px] font-normal text-ge-ink outline-none focus:border-ge-navy'

/**
 * Goldeneye: sticky "Interested in a plot?" card (design: STICKY ENQUIRY CARD).
 * The callback request is saved in Admin → Form Submissions (form "Property enquiry").
 */
export const EnquiryCard: React.FC<{
  project: Pick<Project, 'title' | 'slug' | 'totalCount' | 'availableCount'>
  contact: Header['contact']
  cta: Header['cta']
  baseType: BaseType | null
  formId?: number | string | null
}> = ({ project, contact, cta, baseType, formId }) => {
  const locale = useLocale()
  const t = getPropertyStrings(baseType, locale)
  const { selected } = usePlotSelection()
  const total = project.totalCount || 0
  const left = project.availableCount || 0
  const sold = total - left
  const phoneHref = telHref(contact?.phone)
  const whatsapp = contact?.whatsapp ? `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}` : ''

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  // null = not typed yet → follow the selected plot
  const [message, setMessage] = useState<string | null>(null)
  const { state, error, setError, send } = useLeadForm()
  const [sentFor, setSentFor] = useState('')

  const autoMessage = selected ? t.enquiryMessage(selected.label, selected.title) : ''

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setError(t.nameError)
    if (!isValidPhone(phone)) return setError(t.phoneError)
    const ok = await send(
      formId,
      {
        name,
        phone,
        message: message ?? autoMessage,
        property: project.title,
        plot: selected?.label,
        page: typeof window !== 'undefined' ? window.location.pathname : '',
      },
      { failed: t.formError },
    )
    if (ok) setSentFor(selected?.label || '')
  }

  return (
    <aside
      aria-labelledby="eq-h"
      className="flex scroll-mt-28 flex-col gap-4 rounded-[26px] border border-ge-line bg-white p-[26px] shadow-[0_30px_60px_-40px_rgba(22,21,19,.4)] lg:sticky lg:top-24"
      id="enquire"
    >
      <div>
        <h2 className="ge-disp m-0 text-[26px] font-semibold" id="eq-h">
          {t.interested}
        </h2>
        <p className="m-0 mt-1.5 text-[14.5px] text-ge-muted">{t.interestedText}</p>
      </div>

      {total > 0 && (
        <div>
          <div aria-hidden="true" className="h-1.5 rounded-full bg-ge-paper-2">
            <div
              className="h-full rounded-full bg-ge-ink"
              style={{ width: `${Math.round((sold / total) * 100)}%` }}
            />
          </div>
          <p className="m-0 mt-2 text-[13px] font-semibold tabular-nums text-ge-warn">
            {t.soldLeft(sold, total, left)}
          </p>
        </div>
      )}

      {state === 'sent' ? (
        <p className="m-0 rounded-[14px] bg-ge-ok-bg p-4 font-semibold text-ge-ok" role="status">
          {t.enquiryThanks(sentFor)}
        </p>
      ) : (
        formId && (
          <form className="flex flex-col gap-3" noValidate onSubmit={onSubmit}>
            <label className="flex flex-col gap-[5px] text-[13.5px] font-semibold">
              {t.fullName}
              <input
                autoComplete="name"
                className={inputClass}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.yourName}
                required
                value={name}
              />
            </label>
            <label className="flex flex-col gap-[5px] text-[13.5px] font-semibold">
              {t.phone}
              <input
                autoComplete="tel"
                className={inputClass}
                inputMode="tel"
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.phonePlaceholder}
                required
                type="tel"
                value={phone}
              />
            </label>
            <label className="flex flex-col gap-[5px] text-[13.5px] font-semibold">
              <span>
                {t.message} <span className="font-normal text-ge-muted">{t.optional}</span>
              </span>
              <textarea
                className="resize-y rounded-xl border border-ge-line bg-white px-3.5 py-3 text-[15px] font-normal text-ge-ink outline-none focus:border-ge-navy"
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                value={message ?? autoMessage}
              />
            </label>
            {error && (
              <p className="m-0 text-sm font-semibold text-red-700" role="alert">
                {error}
              </p>
            )}
            <button
              className="ge-btn h-[52px] rounded-full border-0 bg-ge-ink text-[15px] font-bold text-white disabled:opacity-60"
              disabled={state === 'sending'}
              type="submit"
            >
              {state === 'sending' ? t.sending : t.requestCallback}
            </button>
          </form>
        )
      )}

      <div className="grid grid-cols-2 gap-2">
        {phoneHref && (
          <a
            className="ge-btn grid h-[46px] place-items-center rounded-full border border-[#d9d5cc] text-sm font-semibold text-ge-ink no-underline"
            href={phoneHref}
          >
            {t.call}
          </a>
        )}
        {whatsapp && (
          <a
            className="ge-btn grid h-[46px] place-items-center rounded-full bg-ge-ok text-sm font-semibold text-white no-underline"
            href={whatsapp}
            rel="noopener noreferrer"
            target="_blank"
          >
            {t.whatsapp}
          </a>
        )}
      </div>
      {cta?.url && (
        <Link className="text-center text-sm font-semibold text-ge-navy" href={cta.url}>
          {t.bookVisit}
        </Link>
      )}
    </aside>
  )
}
