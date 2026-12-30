import { BlogPage, blogMetadata } from '@/views/BlogPage'

// Pushpodhara: the page itself lives in src/views/BlogPage.tsx
export default function Page() {
  return <BlogPage locale="en" />
}

export const metadata = blogMetadata('en')
