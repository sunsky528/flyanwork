import type { MetadataRoute } from 'next'
import { getCaseSets, getMaterials, getPosts, getProducts, getWorks, siteUrl } from '@/lib/payload'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [works, posts, products, materials, sets] = await Promise.all([
    getWorks(),
    getPosts(),
    getProducts(),
    getMaterials(),
    getCaseSets(),
  ])
  const statics = ['', '/works', '/works/list', '/products', '/materials', '/services', '/journal', '/about', '/contact'].map((p) => ({
    url: `${siteUrl}${p}`,
  }))
  return [
    ...statics,
    ...works.map((w) => ({ url: `${siteUrl}/works/${w.slug}`, lastModified: w.updatedAt })),
    ...sets.map((s) => ({ url: `${siteUrl}/collections/${s.slug}`, lastModified: s.updatedAt })),
    ...products.map((p) => ({ url: `${siteUrl}/products/${p.slug}`, lastModified: p.updatedAt })),
    ...materials.map((m) => ({ url: `${siteUrl}/materials/${m.slug}`, lastModified: m.updatedAt })),
    ...posts.map((p) => ({ url: `${siteUrl}/journal/${p.slug}`, lastModified: p.updatedAt })),
  ]
}
