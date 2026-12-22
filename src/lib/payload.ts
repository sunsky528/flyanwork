import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import type { CaseSet, Material, Media, Post, Product, Service, SiteSetting, Work } from '@/payload-types'
import { CONTENT_SORT } from './ordering'

export const payloadClient = () => getPayload({ config })

/** 访客能看到的内容：打开了「在网站上显示」 */
const published = { visible: { equals: true } } as const

export const getSettings = cache(async (): Promise<SiteSetting> => {
  const payload = await payloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 1 })
})

/** 案例：与后台列表的拖动顺序一致（见 lib/ordering.ts） */
export const getWorks = cache(async (limit = 200): Promise<Work[]> => {
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'works',
    where: published,
    sort: CONTENT_SORT,
    limit,
    depth: 1,
    pagination: false,
    overrideAccess: false,
  })
  return res.docs.slice(0, limit)
})

export const getWorkBySlug = cache(async (slug: string): Promise<Work | null> => {
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'works',
    where: { and: [published, { slug: { equals: slug } }] },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return res.docs[0] ?? null
})

/* ───── 商品 / 定制素材 / 案例集：与案例相同的规则（仅显示中的；按后台拖动顺序） ───── */

type Listable = 'products' | 'materials' | 'case-sets'

async function listPublished<T>(collection: Listable, depth = 1): Promise<T[]> {
  const payload = await payloadClient()
  const res = await payload.find({
    collection,
    where: published,
    sort: CONTENT_SORT,
    depth,
    pagination: false,
    overrideAccess: false,
  })
  return res.docs as T[]
}

async function findPublishedBySlug<T>(collection: Listable, slug: string, depth = 1): Promise<T | null> {
  const payload = await payloadClient()
  const res = await payload.find({
    collection,
    where: { and: [published, { slug: { equals: slug } }] },
    limit: 1,
    depth,
    overrideAccess: false,
  })
  return (res.docs[0] as T | undefined) ?? null
}

export const getProducts = cache(() => listPublished<Product>('products'))
export const getProductBySlug = cache((slug: string) => findPublishedBySlug<Product>('products', slug))
export const getMaterials = cache(() => listPublished<Material>('materials'))
/** 素材详情需要展开「应用案例」的封面，所以多展开一层 */
export const getMaterialBySlug = cache((slug: string) => findPublishedBySlug<Material>('materials', slug, 2))
/** 案例集需要展开其中案例的封面 */
export const getCaseSets = cache(() => listPublished<CaseSet>('case-sets', 2))
export const getCaseSetBySlug = cache((slug: string) => findPublishedBySlug<CaseSet>('case-sets', slug, 2))

/** 关联到的案例里，只保留显示中的（被删除、隐藏、或访客无权读取的会是 id 或 null） */
export function publishedWorks(values: unknown): Work[] {
  return Array.isArray(values)
    ? values.filter((w): w is Work => Boolean(w && typeof w === 'object' && (w as Work).visible !== false))
    : []
}

/** 案例集封面：优先用自己的封面，否则用第一个案例的封面 */
export function caseSetCover(set: CaseSet): Media | null {
  return asMedia(set.cover) ?? mediaList(publishedWorks(set.works)[0]?.images)[0] ?? null
}

/** frame：在「展厅展品」里为这一行单独选的边框（没选就用内容自己的） */
export type GalleryEntry = { frame?: string | null } & (
  | { kind: 'work'; doc: Work }
  | { kind: 'set'; doc: CaseSet }
  | { kind: 'product'; doc: Product }
  | { kind: 'material'; doc: Material }
)

const KIND = { works: 'work', 'case-sets': 'set', products: 'product', materials: 'material' } as const

/**
 * 首页展厅的展品：按「站点设置 → 展厅展品」的顺序，只取显示中的。
 * 清单为空时退回最新的 12 个案例。
 */
export const getGalleryEntries = cache(async (): Promise<GalleryEntry[]> => {
  const payload = await payloadClient()
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const picks = (settings.galleryItems ?? []).flatMap(({ item, frame }) =>
    item
      ? [{ relationTo: item.relationTo, id: typeof item.value === 'object' ? item.value.id : item.value, frame }]
      : [],
  )
  if (!picks.length) return (await getWorks(12)).map((doc) => ({ kind: 'work', doc }))

  const byCollection = new Map<string, Map<number, unknown>>()
  for (const relationTo of Object.keys(KIND) as (keyof typeof KIND)[]) {
    const ids = picks.filter((p) => p.relationTo === relationTo).map((p) => p.id)
    if (!ids.length) continue
    const res = await payload.find({
      collection: relationTo,
      where: { and: [published, { id: { in: ids } }] },
      depth: 2,
      pagination: false,
      overrideAccess: false,
    })
    byCollection.set(relationTo, new Map(res.docs.map((d) => [d.id, d])))
  }
  return picks.flatMap((p) => {
    const doc = byCollection.get(p.relationTo)?.get(p.id)
    // 展厅里单独换的边框优先于内容自己的设置
    const frame = p.frame && p.frame !== 'auto' ? p.frame : undefined
    return doc ? [{ kind: KIND[p.relationTo], doc, frame } as GalleryEntry] : []
  })
})

export const getServices = cache(async (): Promise<Service[]> => {
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'services',
    where: published,
    sort: CONTENT_SORT,
    depth: 1,
    pagination: false,
    overrideAccess: false,
  })
  return res.docs
})

/** 文章：仅显示中的；按发布日期从新到旧 */
export const getPosts = cache(async (limit = 100): Promise<Post[]> => {
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'posts',
    where: published,
    sort: '-publishedAt',
    limit,
    depth: 1,
    overrideAccess: false,
  })
  return res.docs
})

export const getPostBySlug = cache(async (slug: string): Promise<Post | null> => {
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'posts',
    where: { and: [published, { slug: { equals: slug } }] },
    limit: 1,
    depth: 2,
    overrideAccess: false,
  })
  return res.docs[0] ?? null
})

/** 关联字段可能是 id（未展开）或已删除（null），统一收窄成对象 */
export function asMedia(value: unknown): Media | null {
  return value && typeof value === 'object' && 'url' in value ? (value as Media) : null
}

export function mediaList(values: unknown): Media[] {
  return Array.isArray(values) ? values.map(asMedia).filter((m): m is Media => Boolean(m?.url)) : []
}

export function formatDate(value?: string | null) {
  if (!value) return ''
  const d = new Date(value)
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
}

export const siteUrl = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')
