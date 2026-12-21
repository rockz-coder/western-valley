import type { GlobalAfterChangeHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

/* Goldeneye: refresh the All properties page after its texts change. */
export const revalidatePropertiesPage: GlobalAfterChangeHook = ({
  doc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info('Revalidating properties page')
    revalidateTag('global_properties-page', 'max')
    revalidatePath('/projects')
  }
  return doc
}
