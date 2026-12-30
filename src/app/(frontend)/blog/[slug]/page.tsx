import { PostPage, postMetadata, postStaticParams } from '@/views/BlogPage'

// Pushpodhara: the page itself lives in src/views/BlogPage.tsx
export const generateStaticParams = postStaticParams

type Args = { params: Promise<{ slug: string }> }

export default async function Page({ params }: Args) {
  return <PostPage locale="en" slug={(await params).slug} />
}

export const generateMetadata = async ({ params }: Args) => postMetadata((await params).slug, 'en')
