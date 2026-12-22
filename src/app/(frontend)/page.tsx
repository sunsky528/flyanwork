import type { Metadata } from 'next'
import { PageFont } from '@/components/PageFont'
import { GalleryHome } from '@/components/gallery/GalleryHome'
import { gallerySerifText, preloadFirstArt, toItem } from '@/lib/galleryItems'
import { getGalleryEntries, getSettings, getWorks } from '@/lib/payload'

export const metadata: Metadata = { alternates: { canonical: '/' } }

export default async function HomePage() {
  const [settings, entries, works] = await Promise.all([getSettings(), getGalleryEntries(), getWorks()])
  const items = entries.map(toItem)
  // 没挂进展厅的案例：从案例列表点进来时，临时挂到走廊的第一个画位上
  const hung = new Set(items.map((i) => i.key))
  const extras = works.map((doc) => toItem({ kind: 'work', doc })).filter((i) => !hung.has(i.key))

  preloadFirstArt(items)

  const title = settings.galleryTitle || settings.brandName
  const kicker = settings.galleryKicker || '以文造物 · 为域赋新'
  // 本页所有衬线字（标题、展签、墙上标语）一起做成字体子集
  const serifText = gallerySerifText([...items, ...extras], title, kicker)
  return (
    <PageFont text={serifText}>
      <GalleryHome
        items={items}
        extras={extras}
        kicker={kicker}
        title={title}
        titleEn={settings.galleryTitleEn}
        intro={settings.galleryIntro}
      />
    </PageFont>
  )
}
