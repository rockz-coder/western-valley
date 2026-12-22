import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import type { Project } from '../../../payload-types'

/* Goldeneye: refresh the cached property pages on the website after changes. */

export const revalidateProject: CollectionAfterChangeHook<Project> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (context.disableRevalidate) return doc
  // The All properties page lists every published property
  if (doc._status === 'published' || previousDoc?._status === 'published') {
    revalidateTag('header-projects', 'max') // Western Valley: the Projects dropdown in the menu
    revalidatePath('/projects')
    // Pages can show properties (Portfolio block, contact form property list)
    revalidatePath('/[slug]', 'page')
  }
  if (doc._status === 'published' && doc.slug) {
    payload.logger.info(`Revalidating property at /projects/${doc.slug}`)
    revalidatePath(`/projects/${doc.slug}`)
  }
  // Unpublished, or the slug changed: refresh the old address too
  if (
    previousDoc?._status === 'published' &&
    previousDoc.slug &&
    (doc._status !== 'published' || previousDoc.slug !== doc.slug)
  ) {
    revalidatePath(`/projects/${previousDoc.slug}`)
  }
  return doc
}

export const revalidateProjectDelete: CollectionAfterDeleteHook<Project> = ({
  doc,
  req: { context },
}) => {
  if (!context.disableRevalidate && doc?.slug) {
    revalidateTag('header-projects', 'max')
    revalidatePath(`/projects/${doc.slug}`)
    revalidatePath('/projects')
  }
  return doc
}

/** Categories and templates are used by every property page: refresh them all. */
const refreshAll = (context: { disableRevalidate?: unknown }) => {
  if (!context.disableRevalidate) {
    revalidatePath('/projects/[slug]', 'page')
    revalidatePath('/projects')
  }
}

export const revalidateAllProjects: CollectionAfterChangeHook = ({ doc, req: { context } }) => {
  refreshAll(context)
  return doc
}

export const revalidateAllProjectsDelete: CollectionAfterDeleteHook = ({
  doc,
  req: { context },
}) => {
  refreshAll(context)
  return doc
}
