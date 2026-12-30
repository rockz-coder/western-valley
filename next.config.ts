import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)
import { redirects } from './redirects'

// Goldeneye: Vercel Blob is blocked on the Hobby plan, so the Media files are also kept in
// public/pictures (same file names). Requests for /api/media/file/<name> are answered from there
// when the file is in that folder; other files (new uploads) still go to Blob.
const SITE_PICTURES = (() => {
  try {
    return fs.readdirSync(path.join(dirname, 'public/pictures'))
  } catch {
    return []
  }
})()
const escapeName = (name: string) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const pictureRewrites = () => {
  const groups: string[][] = [[]]
  let length = 0
  for (const name of SITE_PICTURES) {
    const part = escapeName(name)
    if (length + part.length > 1500) {
      groups.push([])
      length = 0
    }
    groups[groups.length - 1].push(part)
    length += part.length + 1
  }
  return groups
    .filter((group) => group.length)
    .map((group) => ({ source: `/api/media/file/:file(${group.join('|')})`, destination: '/pictures/:file' }))
}

const NEXT_PUBLIC_SERVER_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.__NEXT_PRIVATE_ORIGIN || 'http://localhost:3000'

// Pushpo: demo copies (address on vercel.app, or local) tell search engines not to list them.
// Real domain in NEXT_PUBLIC_SERVER_URL = normal indexing.
const SITE_ADDRESS = process.env.NEXT_PUBLIC_SERVER_URL || NEXT_PUBLIC_SERVER_URL
const isDemoSite = /\.vercel\.app|localhost|127\.0\.0\.1/i.test(SITE_ADDRESS)

const nextConfig: NextConfig = {
  // Pushpo: "noindex" header on every page of a demo copy
  async headers() {
    if (!isDemoSite) return []
    return [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }]
  },
  // Temporarily required on Windows until Next.js fixes Turbopack Sass resolution.
  // See: https://github.com/vercel/next.js/issues/86431
  sassOptions: {
    loadPaths: ['./node_modules/@payloadcms/ui/dist/scss/'],
  },
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
    qualities: [100],
    remotePatterns: [
      ...[NEXT_PUBLIC_SERVER_URL /* 'https://example.com' */].map((item) => {
        const url = new URL(item)

        return {
          hostname: url.hostname,
          protocol: url.protocol.replace(':', '') as 'http' | 'https',
        }
      }),
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  reactStrictMode: true,
  // Goldeneye: pictures from public/pictures (see SITE_PICTURES)
  async rewrites() {
    return { beforeFiles: pictureRewrites(), afterFiles: [], fallback: [] }
  },
  redirects,
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
