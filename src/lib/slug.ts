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

const randomId = () => Math.random().toString(36).slice(2, 8)

/**
 * slug 只保留英文/数字，避免中文 URL 被编码成一长串 %E4%BD...
 * 留空时：标题里有英文就用英文，否则生成短随机串（如 work-k3f9a2）。
 */
const formatSlug =
  (prefix: string): FieldHook =>
  ({ value, data, originalDoc, operation }) => {
    if (typeof value === 'string' && value.trim()) {
      const s = toSlug(value)
      if (s) return s
    }
    if (operation === 'create' || !originalDoc?.slug) {
      const fromTitle = typeof data?.title === 'string' ? toSlug(data.title) : ''
      return fromTitle || `${prefix}-${randomId()}`
    }
    return originalDoc.slug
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
