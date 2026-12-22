import { PageFont } from '@/components/PageFont'
import { gallerySerifText, preloadFirstArt, toItem } from '@/lib/galleryItems'
import { getGalleryEntries, getSettings, getWorks } from '@/lib/payload'
import { GalleryHome } from './GalleryHome'

/** 展厅页：首页和顶部导航「案例」（/works）是同一个展厅，展品都在后台「站点设置 → 首页展厅」里挑选 */
export async function GalleryPage() {
  const [settings, entries, works] = await Promise.all([getSettings(), getGalleryEntries(), getWorks()])
  const items = entries.map(toItem)
  // 没挂进展厅的案例：从案例详情点「在展厅中查看」时，临时挂到走廊的第一个画位上
  const hung = new Set(items.map((i) => i.key))
  const extras = works.map((doc) => toItem({ kind: 'work', doc })).filter((i) => !hung.has(i.key))

  preloadFirstArt(items)

  const title = settings.galleryTitle || settings.brandName
  const kicker = settings.galleryKicker || '以文造物 · 为域赋新'
  // 本页所有衬线字（标题、展签、墙上标语）一起做成字体子集
  const serifText = gallerySerifText([...items, ...extras], title, kicker)
  return (
    <PageFont text={serifText}>
      <GalleryHome items={items} extras={extras} kicker={kicker} title={title} intro={settings.galleryIntro} />
    </PageFont>
  )
}
