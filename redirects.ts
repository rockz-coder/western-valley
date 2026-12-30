import type { NextConfig } from 'next'

/** Western Valley: addresses of the old website and of the first demo → the new pages. */
const MOVED: Record<string, string> = {
  // old website westernvalleybd.com
  '/about-us': '/about',
  '/board-of-directors': '/about#people',
  '/career': '/careers',
  '/contact-us': '/contact',
  '/documents': '/how-to-buy',
  '/services': '/how-to-buy',
  '/gallery': '/site-today',
  '/project-gallery': '/site-today',
  '/gallery/:path*': '/site-today',
  '/portfolio/:path*': '/the-town',
  '/property/:path*': '/plots-and-prices',
  // first demo of this website
  '/projects/:path*': '/the-town',
  '/posts/:path*': '/blog',
  '/search': '/',
  '/book-a-visit': '/contact#visit',
  '/installment-calculator': '/plots-and-prices',
  '/buyers-guide': '/how-to-buy',
  '/after-sales': '/contact',
  '/plot-owner-stories': '/',
  '/home': '/',
  '/home-2': '/',
  '/home-3': '/',
}

export const redirects: NextConfig['redirects'] = async () => {
  const internetExplorerRedirect = {
    destination: '/ie-incompatible.html',
    has: [
      {
        type: 'header' as const,
        key: 'user-agent',
        value: '(.*Trident.*)', // all ie browsers
      },
    ],
    permanent: false,
    source: '/:path((?!ie-incompatible.html$).*)', // all pages except the incompatibility page
  }

  return [
    internetExplorerRedirect,
    ...Object.entries(MOVED).flatMap(([source, destination]) => [
      { source, destination, permanent: true },
      {
        source: `/bn${source}`,
        destination: destination === '/' ? '/bn' : `/bn${destination}`,
        permanent: true,
      },
    ]),
  ]
}
