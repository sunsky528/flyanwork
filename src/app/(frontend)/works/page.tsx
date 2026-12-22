import type { Metadata } from 'next'
import Link from 'next/link'
import { PageFont } from '@/components/PageFont'
import { PageIntro } from '@/components/SectionHeading'
import { GalleryHome } from '@/components/gallery/GalleryHome'
import { gallerySerifText, preloadFirstArt, toItem } from '@/lib/galleryItems'
import { getCaseSets, getWorks } from '@/lib/payload'

export const metadata: Metadata = {
  title: '案例',
  description: '飞然精选案例：高校文创、企业礼品、文化空间与节庆礼盒，从策划到交付的全链路定制。',
  alternates: { canonical: '/works' },
}

const KICKER = '精选案例 · 从策划到交付'
const TITLE = '案例展厅'
const INTRO = '每个项目都由一个团队全程负责。走近任意一件，就能查看完整的案例。'

/**
 * 案例：默认是展厅视图——所有案例挂在环形走廊上，案例集排在最后；
 * 右下角（或开场按钮）可切换到列表视图 /works/list。
 * 列表里的案例卡片链接到 /works?case=slug，进来后直接走到那件案例面前。
 */
export default async function WorksPage() {
  const [works, sets] = await Promise.all([getWorks(), getCaseSets()])
  const items = [
    ...works.map((doc) => toItem({ kind: 'work', doc })),
    ...sets.map((doc) => toItem({ kind: 'set', doc })),
  ]

  if (!items.length) {
    return (
      <PageIntro eyebrow="Selected Works" title="案例">
        案例正在整理中，敬请期待。<Link href="/contact" className="link-line">先聊聊你的需求</Link>
      </PageIntro>
    )
  }

  preloadFirstArt(items)
  return (
    <PageFont text={gallerySerifText(items, TITLE, KICKER)}>
      <GalleryHome
        items={items}
        kicker={KICKER}
        title={TITLE}
        titleEn="Selected Works"
        intro={INTRO}
        actions={[
          { href: '/works/list', label: '列表浏览' },
          { href: '/contact', label: '预约咨询' },
        ]}
        listHref="/works/list"
        storageKey="gallery:works"
      />
    </PageFont>
  )
}
