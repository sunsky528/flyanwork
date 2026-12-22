import Link from 'next/link'
import type { Work } from '@/payload-types'
import { categoryLabel } from '@/lib/categories'
import { mediaList } from '@/lib/payload'
import { CmsImage } from './CmsImage'
import { Words } from './Phrase'

/** 在案例展厅里走到这件案例面前（案例详情页的「在展厅中查看」） */
export const workGalleryHref = (slug?: string | null) => (slug ? `/works?case=${encodeURIComponent(slug)}` : '/works')

/**
 * 案例卡片：统一 4:3 封面 + 分类 / 客户 + 名称 + 一句话描述。
 * 文字区域固定行数，同一行的卡片上下对齐。
 */
export function WorkCard({
  work,
  index = 0,
  sizes,
  priority,
  headingLevel = 'h3',
}: {
  work: Work
  index?: number
  sizes: string
  priority?: boolean
  /** 列表页直接位于 h1 之下时用 h2，保持标题层级连续 */
  headingLevel?: 'h2' | 'h3'
}) {
  const Heading = headingLevel
  const [cover] = mediaList(work.images)
  const category = categoryLabel(work.category)
  return (
    // 列表里点案例：直接进入详情页（封面平滑移到详情页首图的位置）
    <Link
      href={`/works/${work.slug}`}
      className="group block"
      data-reveal
      data-art
      style={{ ['--i' as string]: index % 3 }}
    >
      <div data-art-src className="img-zoom relative aspect-[4/3] overflow-hidden rounded-[4px] bg-paper-deep">
        <CmsImage media={cover} sizes={sizes} priority={priority} />
        <span className="card-cue" aria-hidden>
          查看案例
        </span>
      </div>
      <p className="mt-4 flex items-center gap-2 truncate text-xs tracking-[0.14em] text-muted md:mt-5">
        {category ? <span className="text-clay-deep">{category}</span> : null}
        {category && work.client ? <span aria-hidden className="h-2.5 w-px bg-line-strong" /> : null}
        {work.client ? <span className="truncate">{work.client}</span> : null}
      </p>
      <Heading className="mt-2 line-clamp-2 font-serif text-[1.0625rem] leading-snug md:line-clamp-1 md:text-xl">
        <Words text={work.title} />
      </Heading>
      {work.tagline ? (
        <p className="mt-2 line-clamp-2 min-h-[3.25em] text-sm leading-[1.625] text-muted max-md:hidden">{work.tagline}</p>
      ) : null}
    </Link>
  )
}
