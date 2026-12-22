import type { CollectionConfig } from 'payload'
import { authenticated, authenticatedOrVisible } from '../lib/access'
import { slugField } from '../lib/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { frameField } from '../lib/frameField'
import { listAdmin, ORDER_HINT, putNewOnTop, visibleField } from '../lib/ordering'

/** 案例集：把几个相关案例组成一个合集（如「高校文创合集」） */
export const CaseSets: CollectionConfig = {
  slug: 'case-sets',
  labels: { singular: '案例集', plural: '案例集' },
  orderable: true,
  admin: {
    ...listAdmin,
    group: '网站内容',
    useAsTitle: 'title',
    defaultColumns: ['title', 'works', 'visible'],
    description: ORDER_HINT,
    listSearchableFields: ['title', 'tagline'],
  },
  access: {
    read: authenticatedOrVisible,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    beforeChange: [putNewOnTop],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: '基本信息',
          fields: [
            { name: 'title', type: 'text', label: '合集名称', required: true, admin: { placeholder: '如：高校文创合集' } },
            {
              name: 'tagline',
              type: 'textarea',
              label: '一句话介绍',
              admin: { rows: 2, description: '显示在合集卡片和首页展厅的展签上，40 字以内为宜。' },
            },
            {
              name: 'works',
              type: 'relationship',
              relationTo: 'works',
              hasMany: true,
              required: true,
              minRows: 1,
              label: '包含的案例',
              admin: { description: '拖动可调整顺序。' },
            },
            {
              name: 'cover',
              type: 'upload',
              relationTo: 'media',
              label: '封面',
              admin: { description: '选填，留空就用第一个案例的封面。' },
            },
            { name: 'description', type: 'richText', label: '详细介绍' },
          ],
        },
        { label: '展厅边框', fields: [frameField('set', 'cover')] },
      ],
    },
    visibleField(),
    slugField('set'),
  ],
}
