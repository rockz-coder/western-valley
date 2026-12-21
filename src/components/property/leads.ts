'use client'

import { useState } from 'react'

/*
 * Goldeneye: sends the property page forms (callback, hold a plot, brochure) to the
 * template's Form Builder: Admin → Form Submissions. No extra packages.
 */

export type LeadFormIds = {
  enquiry?: number | string | null
  hold?: number | string | null
  brochure?: number | string | null
}

/** Bangladeshi mobile number: 01XXXXXXXXX, with or without +880 / spaces / dashes. */
export const isValidPhone = (value: string) =>
  /^(?:\+?88)?01[3-9]\d{8}$/.test(value.replace(/[\s-]/g, ''))

export const submitLead = async (
  formId: number | string,
  values: Record<string, string | number | null | undefined>,
): Promise<void> => {
  // Form Builder rejects empty values, so only filled-in fields are sent
  const submissionData = Object.entries(values)
    .filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== '')
    .map(([field, value]) => ({ field, value: String(value).trim() }))

  const res = await fetch('/api/form-submissions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ form: formId, submissionData }),
  })
  if (!res.ok) throw new Error(`Form submission failed (${res.status})`)
}

type State = 'idle' | 'sending' | 'sent' | 'error'

/** Small state helper shared by the three forms. */
export const useLeadForm = () => {
  const [state, setState] = useState<State>('idle')
  const [error, setError] = useState<string | null>(null)

  const send = async (
    formId: number | string | null | undefined,
    values: Record<string, string | number | null | undefined>,
    messages: { failed: string },
  ) => {
    setError(null)
    if (!formId) {
      setState('error')
      setError(messages.failed)
      return false
    }
    setState('sending')
    try {
      await submitLead(formId, values)
      setState('sent')
      return true
    } catch {
      setState('error')
      setError(messages.failed)
      return false
    }
  }

  return { state, error, setError, send }
}
