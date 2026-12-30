'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import { intlLocale } from '@/i18n'
import { useLocale, useT } from '@/i18n/client'

import { isValidPhone } from '@/components/property/leads'
import { cn } from '@/utilities/ui'

/*
 * Goldeneye: renders a Form Builder form in the site style and sends it to
 * Form Submissions. Used by "Contact form + offices" and "Enquiry form (site visit)".
 * Special cases: a text field "phone" (BD mobile check), "property" (list of Properties),
 * "date" (the next days as buttons); a select with ≤ 5 options = buttons;
 * "Morning (10am – 1pm)" = two lines; a checkbox = tick box (required = must tick).
 */

export type SimpleFormField = {
  blockType: string
  name: string
  label?: string | null
  required?: boolean | null
  defaultValue?: string | null
  options?: { label: string; value: string }[] | null
}

export type LeadFormProps = {
  formId: number | string | null
  fields: SimpleFormField[]
  properties: string[]
  heading?: string | null
  submitLabel?: string | null
  note?: string | null
  successTitle?: string | null
  successText?: string | null
}

const inputCls = (bad: boolean) =>
  cn(
    'h-[52px] w-full rounded-xl border-[1.5px] bg-white px-4 text-[15px] text-ge-ink',
    bad ? 'border-[#A33A2B]' : 'border-ge-line',
  )

/** "Morning (10am – 1pm)" → ["Morning", "10am – 1pm"] */
const splitOption = (label: string): [string, string | null] => {
  const m = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(label)
  return m ? [m[1], m[2]] : [label, null]
}

const isDateField = (f: SimpleFormField) => f.blockType === 'text' && f.name === 'date'

const initialValues = (fields: SimpleFormField[]) =>
  Object.fromEntries(
    fields.map((f) => [
      f.name,
      f.defaultValue ?? (f.blockType === 'select' && f.options?.length ? f.options[0].value : ''),
    ]),
  ) as Record<string, string>

type Day = { value: string; dow: string; num: string }

/** The next 7 days (made in the browser, so the visitor's own "today"). */
const nextDays = (lang: string): Day[] =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i + 1)
    return {
      value: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
      dow: d.toLocaleDateString(lang, { weekday: 'short' }),
      num: String(d.getDate()),
    }
  })

const Arrow = () => (
  <svg
    aria-hidden="true"
    className="ge-arr"
    fill="none"
    height="16"
    stroke="currentColor"
    strokeWidth="2.2"
    viewBox="0 0 24 24"
    width="16"
  >
    <path d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
)

export const LeadForm: React.FC<LeadFormProps> = ({
  formId,
  fields,
  properties,
  heading,
  submitLabel,
  note,
  successTitle,
  successText,
}) => {
  const tr = useT()
  const lang = intlLocale(useLocale())
  const uid = useId()
  const done = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<Record<string, string>>(() => initialValues(fields))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [ref, setRef] = useState<string | null>(null)
  const [days, setDays] = useState<Day[]>([])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- dates depend on the visitor's clock
    if (fields.some(isDateField)) setDays(nextDays(lang))
  }, [fields, lang])

  const set = (name: string, value: string) => {
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((e) => ({ ...e, [name]: '' }))
  }

  useEffect(() => {
    if (state === 'sent') done.current?.scrollIntoView({ block: 'center' })
  }, [state])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    for (const f of fields) {
      const v = (values[f.name] || '').trim()
      if (f.required && !v)
        errs[f.name] =
          f.blockType === 'checkbox'
            ? tr('Please tick this box.', 'অনুগ্রহ করে এই ঘরে টিক দিন।')
            : tr(
                `Please fill in “${f.label || f.name}”.`,
                `অনুগ্রহ করে “${f.label || f.name}” পূরণ করুন।`,
              )
      else if (v && f.name === 'phone' && !isValidPhone(v))
        errs[f.name] = tr(
          'Enter a valid Bangladeshi mobile number.',
          'সঠিক বাংলাদেশি মোবাইল নম্বর লিখুন।',
        )
      else if (v && f.blockType === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))
        errs[f.name] = tr('That email doesn’t look right.', 'ইমেইল ঠিকানাটি সঠিক মনে হচ্ছে না।')
    }
    setErrors(errs)
    if (Object.keys(errs).length) return
    if (!formId) {
      setState('error')
      return
    }
    setState('sending')
    try {
      const submissionData = Object.entries(values)
        .filter(([, v]) => String(v).trim() !== '')
        .map(([field, value]) => ({
          field,
          // Pushpodhara: the admin gets "Sector 2" from the Bangla page too
          value: String(value)
            .trim()
            .replace(/^সেক্টর ([১-৯])/, (_, n) => `Sector ${'০১২৩৪৫৬৭৮৯'.indexOf(n)}`),
        }))
      const res = await fetch('/api/form-submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form: formId, submissionData }),
      })
      if (!res.ok) throw new Error(String(res.status))
      const json = (await res.json().catch(() => null)) as { doc?: { id?: number | string } } | null
      setRef(json?.doc?.id ? `WV-${String(json.doc.id).padStart(5, '0')}` : null)
      setState('sent')
    } catch {
      setState('error')
    }
  }

  const reset = () => {
    setValues(initialValues(fields))
    setErrors({})
    setRef(null)
    setState('idle')
  }

  if (state === 'sent') {
    const first = (values.name || '').trim().split(/\s+/)[0]
    return (
      <div className="flex min-h-[420px] flex-col justify-center gap-4" ref={done} role="status">
        <span className="grid size-16 place-items-center rounded-full bg-ge-ok-bg">
          <svg
            aria-hidden="true"
            fill="none"
            height="30"
            stroke="#1F6B4A"
            strokeWidth="2.4"
            viewBox="0 0 24 24"
            width="30"
          >
            <path d="m5 12 5 5L20 7" />
          </svg>
        </span>
        <h2 className="ge-disp m-0 text-[36px] font-semibold md:text-[40px]">
          {(successTitle || tr('Message received.', 'বার্তা পেয়েছি।')).replace('{name}', first)}
        </h2>
        <p className="m-0 max-w-[460px] text-[16.5px] text-ge-muted">
          {ref && (
            <>
              {tr('Reference', 'রেফারেন্স')}{' '}
              <strong className="tabular-nums text-ge-ink">{ref}</strong>.{' '}
            </>
          )}
          {successText || tr('We will contact you soon.', 'আমরা শিগগিরই যোগাযোগ করব।')}
        </p>
        <button
          className="cursor-pointer self-start border-0 bg-transparent p-0 font-semibold text-ge-navy underline"
          onClick={reset}
          type="button"
        >
          {tr('Send another', 'আরেকটি পাঠান')}
        </button>
      </div>
    )
  }

  // Short fields sit two by two; buttons, tick boxes and the message take the full width
  const isShort = (f: SimpleFormField) =>
    (['text', 'email', 'number'].includes(f.blockType) && !isDateField(f)) ||
    (f.blockType === 'select' && (f.options?.length || 0) > 5)
  const groups: SimpleFormField[][] = []
  for (const f of fields) {
    const last = groups[groups.length - 1]
    if (isShort(f) && last && isShort(last[0]) && last.length < 2) last.push(f)
    else groups.push([f])
  }

  const chip = (on: boolean) =>
    cn(
      'cursor-pointer border-[1.5px] font-semibold',
      on ? 'border-ge-ink bg-ge-ink text-white' : 'border-ge-line bg-white text-ge-ink',
    )

  const renderField = (f: SimpleFormField) => {
    const id = `ge-f-${uid}-${f.name}`
    const label = `${f.label || f.name}${f.required ? ' *' : ''}`
    const err = errors[f.name]
    const value = values[f.name] ?? ''
    const errNode = (
      <span className="min-h-[1em] text-[13px] text-[#A33A2B]" id={`${id}-e`}>
        {err}
      </span>
    )
    const labelNode = (
      <label className="text-sm font-semibold" htmlFor={id}>
        {label}
      </label>
    )

    if (f.blockType === 'checkbox') {
      return (
        <label
          className="flex cursor-pointer items-start gap-3 text-sm leading-normal text-ge-muted"
          key={f.name}
        >
          <input
            checked={value === 'Yes'}
            className="mt-0.5 size-4 shrink-0 accent-ge-ink"
            onChange={(e) => set(f.name, e.target.checked ? 'Yes' : '')}
            type="checkbox"
          />
          <span>
            {f.label || f.name}
            {err && <span className="block text-[#A33A2B]">{err}</span>}
          </span>
        </label>
      )
    }

    if (isDateField(f)) {
      return (
        <fieldset className="m-0 border-0 p-0" key={f.name}>
          <legend className="mb-2.5 text-sm font-semibold">{label}</legend>
          <div className="grid grid-cols-4 gap-2 sm:flex sm:flex-wrap">
            {days.map((d) => (
              <button
                aria-pressed={value === d.value}
                className={cn(
                  chip(value === d.value),
                  'rounded-[14px] py-2.5 text-center sm:w-[72px]',
                )}
                key={d.value}
                onClick={() => set(f.name, d.value)}
                type="button"
              >
                <span className="block text-xs font-normal opacity-80">{d.dow}</span>
                <span className="ge-disp block text-[22px] tabular-nums">{d.num}</span>
              </button>
            ))}
          </div>
          {err && <span className="mt-1.5 block text-[13px] text-[#A33A2B]">{err}</span>}
        </fieldset>
      )
    }

    if (f.name === 'property' && f.blockType === 'text') {
      return (
        <div className="flex flex-col gap-1.5" key={f.name}>
          {labelNode}
          <select
            className={inputCls(!!err)}
            id={id}
            onChange={(e) => set(f.name, e.target.value)}
            value={value}
          >
            <option value="">{tr('Not sure yet', 'এখনো ঠিক করিনি')}</option>
            {properties.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          {errNode}
        </div>
      )
    }

    if (f.blockType === 'textarea') {
      return (
        <div className="flex flex-col gap-1.5" key={f.name}>
          {labelNode}
          <textarea
            aria-describedby={`${id}-e`}
            aria-invalid={!!err}
            className={cn(inputCls(!!err), 'h-auto resize-y py-3.5')}
            id={id}
            onChange={(e) => set(f.name, e.target.value)}
            rows={4}
            value={value}
          />
          {errNode}
        </div>
      )
    }

    if (f.blockType === 'select') {
      const options = f.options || []
      if (options.length > 5) {
        return (
          <div className="flex flex-col gap-1.5" key={f.name}>
            {labelNode}
            <select
              className={inputCls(!!err)}
              id={id}
              onChange={(e) => set(f.name, e.target.value)}
              value={value}
            >
              {options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            {errNode}
          </div>
        )
      }
      const withSub = options.some((o) => splitOption(o.label)[1])
      return (
        <fieldset className="m-0 border-0 p-0" key={f.name}>
          <legend className="mb-2.5 text-sm font-semibold">{label}</legend>
          <div
            className={
              withSub
                ? 'grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-2'
                : 'flex flex-wrap gap-2'
            }
          >
            {options.map((o) => {
              const on = value === o.value
              const [main, sub] = splitOption(o.label)
              return withSub ? (
                <button
                  aria-pressed={on}
                  className={cn(
                    'cursor-pointer rounded-[14px] border-[1.5px] px-3.5 py-3 text-left',
                    on ? 'border-ge-ink bg-ge-paper' : 'border-ge-line bg-white',
                  )}
                  key={o.value}
                  onClick={() => set(f.name, o.value)}
                  type="button"
                >
                  <span className="block text-[14.5px] font-semibold">{main}</span>
                  {sub && <span className="text-[12.5px] text-ge-muted">{sub}</span>}
                </button>
              ) : (
                <button
                  aria-pressed={on}
                  className={cn(chip(on), 'h-[42px] rounded-full px-4 text-sm')}
                  key={o.value}
                  onClick={() => set(f.name, o.value)}
                  type="button"
                >
                  {main}
                </button>
              )
            })}
          </div>
          {err && <span className="mt-1.5 block text-[13px] text-[#A33A2B]">{err}</span>}
        </fieldset>
      )
    }

    return (
      <div className="flex flex-col gap-1.5" key={f.name}>
        {labelNode}
        <input
          aria-describedby={`${id}-e`}
          aria-invalid={!!err}
          className={inputCls(!!err)}
          id={id}
          inputMode={f.name === 'phone' ? 'tel' : undefined}
          onChange={(e) => set(f.name, e.target.value)}
          placeholder={f.name === 'phone' ? '01XXX-XXXXXX' : undefined}
          type={
            f.blockType === 'email'
              ? 'email'
              : f.name === 'phone'
                ? 'tel'
                : f.blockType === 'number'
                  ? 'number'
                  : 'text'
          }
          value={value}
        />
        {errNode}
      </div>
    )
  }

  return (
    <form className="flex flex-col gap-[22px]" noValidate onSubmit={submit}>
      {heading && (
        <h2 className="ge-disp m-0 text-[30px] font-semibold md:text-[36px]">{heading}</h2>
      )}
      {groups.map((g, i) =>
        isShort(g[0]) ? (
          <div
            className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-x-[18px] gap-y-1"
            key={i}
          >
            {g.map(renderField)}
          </div>
        ) : (
          renderField(g[0])
        ),
      )}
      {state === 'error' && (
        <p className="m-0 rounded-xl bg-[#FBE9E6] px-4 py-3 text-sm text-[#A33A2B]" role="alert">
          {tr(
            'Sorry, the message could not be sent. Please call or WhatsApp us instead.',
            'দুঃখিত, বার্তাটি পাঠানো যায়নি। অনুগ্রহ করে কল বা হোয়াটসঅ্যাপ করুন।',
          )}
        </p>
      )}
      <button
        className="ge-btn inline-flex h-[58px] cursor-pointer items-center justify-center gap-2.5 rounded-full border-0 bg-ge-ink text-base font-bold text-white disabled:opacity-60"
        disabled={state === 'sending'}
        type="submit"
      >
        {state === 'sending'
          ? tr('Sending…', 'পাঠানো হচ্ছে…')
          : submitLabel || tr('Send message', 'বার্তা পাঠান')}
        <Arrow />
      </button>
      {note && <p className="m-0 text-[13px] text-ge-muted">{note}</p>}
    </form>
  )
}
