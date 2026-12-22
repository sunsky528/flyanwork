import { preload } from 'react-dom'
import { firstImageSizes, imageSrcSet } from '@/components/gallery/env'
import { kindAction, kindLabel, type GalleryImage, type GalleryItem } from '@/components/gallery/types'
import { categoryLabel, materialKindLabel } from '@/lib/categories'
import { resolveFrame } from '@/lib/frames'
import { caseSetCover, mediaList, publishedWorks, type GalleryEntry } from '@/lib/payload'
import type { Media } from '@/payload-types'

/**
 * 把案例 / 案例集 / 商品 / 定制素材统一成展厅里的“展品”（首页展厅与案例展厅共用）。
 */

/** 墙上的贴图走 Next 图片优化（WebP/AVIF、合适尺寸），而不是直接拉原图 */
const texture = (url: string, w: number) => `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=75`

export function toImage(m: Media | null | undefined, size: 'full' | 'thumb' = 'full'): GalleryImage | null {
  if (!m?.url || !m.width || !m.height) return null
  // 案例集后面叠放的画框大半被挡住，用小图就够了
  const [large, small] = size === 'full' ? [1080, 828] : [640, 384]
  return { src: texture(m.url, large), srcSmall: texture(m.url, small), width: m.width, height: m.height, blur: m.blurDataURL }
}

/** 四种内容统一成展厅里的“展品” */
export function toItem(entry: GalleryEntry): GalleryItem {
  const base = {
    key: `${entry.kind}-${entry.doc.id}`,
    kind: entry.kind,
    title: entry.doc.title,
    subtitle: entry.doc.tagline ?? '',
    frame: resolveFrame(entry.kind, entry.frame ?? entry.doc.frame),
  }
  switch (entry.kind) {
    case 'work':
      return {
        ...base,
        href: `/works/${entry.doc.slug}`,
        category: categoryLabel(entry.doc.category),
        meta: entry.doc.client ?? '',
        image: toImage(mediaList(entry.doc.images)[0]),
      }
    case 'product':
      return {
        ...base,
        href: `/products/${entry.doc.slug}`,
        category: '',
        meta: entry.doc.price ?? '',
        image: toImage(mediaList(entry.doc.images)[0]),
      }
    case 'material':
      return {
        ...base,
        href: `/materials/${entry.doc.slug}`,
        category: materialKindLabel(entry.doc.kind),
        meta: entry.doc.applications?.length ? `可用于 ${entry.doc.applications.slice(0, 3).join(' · ')}` : '',
        image: toImage(mediaList(entry.doc.images)[0]),
      }
    case 'set': {
      const works = publishedWorks(entry.doc.works)
      const cover = caseSetCover(entry.doc)
      return {
        ...base,
        href: `/collections/${entry.doc.slug}`,
        category: '',
        meta: `共 ${works.length} 个案例`,
        image: toImage(cover),
        // 叠在封面后面的两张：合集里其余案例的封面
        stack: works
          .map((w) => mediaList(w.images)[0])
          .filter((m) => m && m.id !== cover?.id)
          .slice(0, 2)
          .map((m) => toImage(m, 'thumb'))
          .filter((m): m is GalleryImage => Boolean(m)),
      }
    }
  }
}

/** 展厅页里所有衬线字（标题、展签、墙上标语）：一起做成字体子集 */
export function gallerySerifText(items: GalleryItem[], ...extra: string[]) {
  return [...extra, ...items.map((i) => i.title + i.meta), ...Object.values(kindLabel), ...Object.values(kindAction)].join('')
}

/** 第一张展品图在 HTML 里就开始下载：3D 贴图和平面展墙用的是同一个地址，哪种模式都能直接命中缓存 */
export function preloadFirstArt(items: GalleryItem[]) {
  const first = items[0]?.image
  if (!first) return
  preload(first.src, {
    as: 'image',
    imageSrcSet: imageSrcSet(first),
    imageSizes: firstImageSizes,
    fetchPriority: 'high',
    crossOrigin: 'anonymous',
  })
}
