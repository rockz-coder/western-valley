/**
 * Pushpodhara: part of every cache key, new for each deploy on Vercel.
 * The cache there outlives a deploy, so without it the menu of the previous version stays.
 */
export const deployKey = process.env.VERCEL_DEPLOYMENT_ID || 'local'
