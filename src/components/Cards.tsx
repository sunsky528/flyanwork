import Link from 'next/link'
import type { CaseSet, Material, Product } from '@/payload-types'
import { materialKindLabel } from '@/lib/categories'
import { caseSetCover, mediaList, publishedWorks } from '@/lib/payload'
import { CmsImage } from './CmsImage'
import { Words } from './Phrase'

type Heading = 'h2' | 'h3'

/** 商品卡片：统一 1:1 商品图 + 名称 / 价格 + 一句话介绍 */
export function ProductCard({
  product,
  index = 0,
  sizes,
  priority,
  headingLevel = 'h3',
}: {
  product: Product
  index?: number
  sizes: string
  priority?: boolean
  headingLevel?: Heading
}) {
  const H = headingLevel
  const [cover, second] = mediaList(product.images)
  return (
    <Link href={`/products/${product.slug}`} className="group block" data-reveal data-art style={{ ['--i' as string]: index % 3 }}>
      <div data-art-src className="img-zoom relative aspect-square overflow-hidden rounded-[4px] bg-paper-deep">
        <CmsImage media={cover} sizes={sizes} priority={priority} />
        {second ? (
          // 悬停时淡入第二张图（如细节图）
          <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 max-md:hidden">
            <CmsImage media={second} sizes={sizes} />
          </div>
        ) : null}
      </div>
      <div className="mt-4 flex flex-col gap-1 md:mt-5 md:flex-row md:items-baseline md:justify-between md:gap-4">
        <H className="font-serif max-md:line-clamp-2 md:truncate text-[1.0625rem] leading-snug md:text-xl"><Words text={product.title} /></H>
        {product.price ? <span className="price shrink-0">{product.price}</span> : null}
      </div>
      {product.tagline ? (
        <p className="mt-2 line-clamp-2 min-h-[3.25em] text-sm leading-[1.625] text-muted max-md:hidden">{product.tagline}</p>
      ) : null}
    </Link>
  )
}

/** 素材卡片：统一 1:1 画面，素材完整地放在一张“样稿纸”上（不裁切图案） */
export function MaterialCard({
  material,
  index = 0,
  sizes,
  priority,
  headingLevel = 'h3',
}: {
  material: Material
  index?: number
  sizes: string
  priority?: boolean
  headingLevel?: Heading
}) {
  const H = headingLevel
  const [cover] = mediaList(material.images)
  const kind = materialKindLabel(material.kind)
  return (
    <Link href={`/materials/${material.slug}`} className="group block" data-reveal data-art style={{ ['--i' as string]: index % 3 }}>
      <div data-art-src className="relative aspect-square overflow-hidden rounded-[4px] bg-paper-deep">
        <div className="sheet-card">
          <div className="img-zoom relative h-full w-full overflow-hidden">
            <CmsImage media={cover} sizes={sizes} priority={priority} className="!object-contain" />
          </div>
        </div>
        {kind ? <span className="tag absolute left-3 top-3 md:left-4 md:top-4">{kind}</span> : null}
      </div>
      <H className="mt-4 font-serif max-md:line-clamp-2 md:truncate text-[1.0625rem] leading-snug md:mt-5 md:text-xl"><Words text={material.title} /></H>
      <p className="mt-2 truncate text-xs tracking-wider text-muted md:text-[0.8125rem]">
        {material.applications?.length ? `可用于 ${material.applications.slice(0, 4).join(' · ')}` : '\u00a0'}
      </p>
    </Link>
  )
}

/** 案例集卡片：封面后面叠着两层，像一叠作品集 */
export function CaseSetCard({
  set,
  sizes,
  priority,
  headingLevel = 'h3',
}: {
  set: CaseSet
  sizes: string
  priority?: boolean
  headingLevel?: Heading
}) {
  const H = headingLevel
  const count = publishedWorks(set.works).length
  return (
    <Link href={`/collections/${set.slug}`} className="group block pr-3 pt-3" data-art>
      <div className="stack">
        <div data-art-src className="img-zoom relative aspect-[4/3] overflow-hidden rounded-[4px] bg-paper-deep">
          <CmsImage media={caseSetCover(set)} sizes={sizes} priority={priority} />
          <span className="stack-count">
            <b>{String(count).padStart(2, '0')}</b> 个案例
          </span>
        </div>
      </div>
      <p className="mt-5 text-xs tracking-[0.24em] text-clay-deep">案例集 · COLLECTION</p>
      <H className="mt-1.5 font-serif text-lg leading-snug md:text-[1.375rem]"><Words text={set.title} /></H>
      {set.tagline ? <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{set.tagline}</p> : null}
    </Link>
  )
}
