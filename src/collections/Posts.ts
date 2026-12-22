import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { authenticated, authenticatedOrVisible } from '../lib/access'
import { slugField } from '../lib/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { listAdmin, visibleField } from '../lib/ordering'

/** 第一次在网站上显示时自动填写发布日期（之后可手动修改） */
const setPublishedAt: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (data.visible !== false && !data.publishedAt && !originalDoc?.publishedAt) {
    data.publishedAt = new Date().toISOString()
  }
  return data
}

/** 文章按发布日期从新到旧排列 */
export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: '文章', plural: '文章' },
  admin: {
    ...listAdmin,
    group: '网站内容',
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', 'visible'],
    description: '按发布日期从新到旧排列。还没写完的文章，把右侧「在网站上显示」关掉再保存即可。',
    listSearchableFields: ['title', 'excerpt'],
  },
  defaultSort: '-publishedAt',
  access: {
    read: authenticatedOrVisible,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    beforeChange: [setPublishedAt],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    { name: 'title', type: 'text', label: '标题', required: true },
    {
      name: 'excerpt',
      type: 'textarea',
      label: '摘要',
      admin: { rows: 3, description: '显示在文章列表和分享卡片上，60–120 字为宜。' },
    },
    {
      name: 'content',
      type: 'richText',
      label: '正文',
      required: true,
      admin: {
        description: '行首输入“## ”变标题、“- ”变列表、“> ”变引用；可以直接插入图片。',
      },
    },
    visibleField('关掉就是草稿：网站上看不到，写完再打开。'),
    {
      name: 'publishedAt',
      type: 'date',
      label: '发布日期',
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'yyyy-MM-dd' },
        description: '第一次显示时自动填写，也可以手动改。',
      },
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
      label: '封面图',
      admin: { position: 'sidebar' },
    },
    {
      name: 'relatedWorks',
      type: 'relationship',
      relationTo: 'works',
      hasMany: true,
      label: '相关案例',
      admin: { position: 'sidebar', description: '选填，显示在文末。' },
    },
    slugField('post'),
  ],
}
