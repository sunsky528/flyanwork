import type { Metadata } from 'next'
import { GalleryPage } from '@/components/gallery/GalleryPage'

export const metadata: Metadata = { alternates: { canonical: '/' } }

export default function HomePage() {
  return <GalleryPage />
}
