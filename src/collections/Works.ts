import type { CollectionConfig } from 'payload'
import { authenticated, authenticatedOrVisible } from '../lib/access'
import { slugField } from '../lib/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { workCategories } from '../lib/categories'
import { frameField } from '../lib/frameField'
import { listAdmin, ORDER_HINT, putNewOnTop, visibleField } from '../lib/ordering'
import { specFields } from '../lib/specs'

export const Works: CollectionConfig = {
  slug: 'works',
  labels: { singular: '案例', plural: '案例' },
  orderable: true,
  admin: {
    ...listAdmin,
    group: '网站内容',
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'category', 'visible'],
    description: ORDER_HINT,
    listSearchableFields: ['title', 'tagline', 'client'],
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
            {
              type: 'row',
              fields: [
                { name: 'title', type: 'text', label: '案例名称', required: true, admin: { width: '50%' } },
                { name: 'client', type: 'text', label: '客户', admin: { width: '25%', placeholder: '如：奇瑞股份' } },
                {
                  name: 'category',
                  type: 'select',
                  label: '分类',
                  options: workCategories.map((c) => ({ ...c })),
                  admin: { width: '25%' },
                },
              ],
            },
            {
              name: 'tagline',
              type: 'textarea',
              label: '一句话介绍',
              admin: { rows: 2, description: '显示在案例卡片和首页展厅的展签上，40 字以内为宜。' },
            },
            {
              name: 'images',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              required: true,
              minRows: 1,
              label: '图片',
              admin: { description: '第一张是封面，也是挂在首页展厅里的那张。拖动可调整顺序。' },
            },
            { name: 'description', type: 'richText', label: '详细介绍' },
          ],
        },
        { label: '规格', fields: specFields() },
        { label: '展厅边框', fields: [frameField('work', 'images')] },
      ],
    },
    visibleField(),
    slugField('work'),
  ],
}
