import type { FieldHook, TextField } from 'payload'

export const toSlug = (input: string) =>
  input
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)

/** 网址重复时自动加 -2、-3…（同名内容、重复复制），而不是报错让人去改网址 */
export async function uniqueSlug(base: string, taken: (slug: string) => Promise<boolean>) {
  let slug = base
  for (let n = 2; await taken(slug); n++) slug = `${base}-${n}`
  return slug
}

const randomId = () => Math.random().toString(36).slice(2, 8)

/**
 * slug 只保留英文/数字，避免中文 URL 被编码成一长串 %E4%BD...
 * 留空时：标题里有英文就用英文，否则生成短随机串（如 work-k3f9a2）。
 */
const formatSlug =
  (prefix: string): FieldHook =>
  async ({ value, data, originalDoc, operation, collection, req }) => {
    const updating = operation === 'update'
    const typed = typeof value === 'string' ? toSlug(value) : ''
    if (updating && originalDoc?.slug && (!typed || typed === originalDoc.slug)) return originalDoc.slug
    const fromTitle = typeof data?.title === 'string' ? toSlug(data.title) : ''
    return uniqueSlug(typed || fromTitle || `${prefix}-${randomId()}`, async (slug) => {
      const { totalDocs } = await req.payload.count({
        collection: collection!.slug as 'works',
        where: { slug: { equals: slug }, ...(updating && originalDoc ? { id: { not_equals: originalDoc.id } } : {}) },
        req,
      })
      return totalDocs > 0
    })
  }

export const slugField = (prefix: string): TextField => ({
  name: 'slug',
  type: 'text',
  label: '网址',
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: '留空会自动生成，一般不用改。只能用英文、数字和连字符。',
  },
  hooks: { beforeValidate: [formatSlug(prefix)] },
})
