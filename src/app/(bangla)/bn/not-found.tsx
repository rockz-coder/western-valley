import Link from 'next/link'
import React from 'react'

import { Button } from '@/components/ui/button'

// Pushpodhara: "page not found" for the Bangla pages
export default function NotFound() {
  return (
    <div className="container py-28">
      <div className="prose max-w-none">
        <h1 style={{ marginBottom: 0 }}>৪০৪</h1>
        <p className="mb-4">পাতাটি খুঁজে পাওয়া যায়নি।</p>
      </div>
      <Button asChild variant="default">
        <Link href="/bn">হোমে ফিরুন</Link>
      </Button>
    </div>
  )
}
