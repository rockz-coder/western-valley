import { postgresAdapter } from '@payloadcms/db-postgres'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { GalleryTags } from './collections/GalleryTags'
import { Projects } from './collections/Projects'
import { PropertyCategories } from './collections/PropertyCategories'
import { PropertyTypes } from './collections/PropertyTypes'
import { Users } from './collections/Users'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
// Goldeneye: texts of the All properties page
import { PropertiesPage } from './PropertiesPage/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      // Goldeneye: "Sign in" heading (design A1) instead of the template's welcome text
      beforeLogin: ['@/components/admin/Brand#LoginHeading'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      // Goldeneye: not shown any more — our own dashboard replaces the default one (views.dashboard below).
      beforeDashboard: ['@/components/BeforeDashboard'],
      // Goldeneye: admin redesign (project-sources A1–A4)
      Nav: '@/components/admin/Nav#GoldeneyeNav',
      graphics: {
        Logo: '@/components/admin/Brand#AdminLogo',
        Icon: '@/components/admin/Brand#AdminIcon',
      },
      providers: ['@/components/admin/AdminFonts#AdminFonts'],
      views: {
        dashboard: {
          Component: '@/components/admin/Dashboard#GoldeneyeDashboard',
        },
      },
    },
    // Goldeneye: the admin design is a light theme
    theme: 'light',
    meta: {
      titleSuffix: '· Western Valley admin',
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  collections: [
    Pages,
    Posts,
    Media,
    Categories,
    Users,
    // Goldeneye: "Properties" admin group
    Projects,
    PropertyTypes,
    PropertyCategories,
    GalleryTags,
  ],
  // Goldeneye: two content languages. English is the default; empty Bangla fields fall back to English.
  localization: {
    locales: [
      { label: 'English', code: 'en' },
      { label: 'বাংলা (Bangla)', code: 'bn' },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  cors: [getServerSideURL()].filter(Boolean),
  globals: [Header, Footer, PropertiesPage],
  plugins,
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
