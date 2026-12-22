import type { Metadata, Viewport } from 'next'
import { Newsreader } from 'next/font/google'
import { ArtMorph } from '@/components/ArtMorph'
import { NavMemory } from '@/components/NavOrigin'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { layoutFontText } from '@/components/PageFont'
import { BrandFont } from '@/lib/brandFont'
import { asMedia, getSettings, siteUrl } from '@/lib/payload'
import './globals.css'

// 英文与数字的衬线体（斜体用于小标签）
const latin = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-latin',
  adjustFontFallback: false,
})

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  const og = asMedia(s.ogImage) ?? asMedia(s.heroImage)
  const tagline = (s.tagline ?? '').replace(/\s*\n\s*/g, '')
  const title = `${s.brandName}${s.brandNameEn ? ` · ${s.brandNameEn}` : ''}`
  return {
    metadataBase: new URL(siteUrl),
    title: { default: tagline ? `${title} — ${tagline}` : title, template: `%s · ${s.brandName}` },
    description: s.seoDescription || tagline || undefined,
    openGraph: {
      type: 'website',
      locale: 'zh_CN',
      siteName: s.brandName,
      images: og?.url ? [{ url: og.url, width: og.width ?? undefined, height: og.height ?? undefined }] : undefined,
    },
    alternates: { canonical: '/' },
  }
}

export const viewport: Viewport = {
  themeColor: '#f5f1ea',
  width: 'device-width',
  initialScale: 1,
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings()
  return (
    <html lang="zh-CN" className={latin.variable}>
      {/* 中文衬线体按页子集化内联，见 src/lib/brandFont.tsx */}
      <BrandFont as="body" className="paper-grain flex min-h-dvh flex-col" text={layoutFontText(settings)}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          跳到正文
        </a>
        <SiteHeader settings={settings} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter settings={settings} />
        <ArtMorph />
        <NavMemory />
      </BrandFont>
    </html>
  )
}
