import type { CollectionConfig } from 'payload'
import { authenticated, authenticatedOrVisible } from '../lib/access'
import { slugField } from '../lib/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { materialKinds } from '../lib/categories'
import { frameField } from '../lib/frameField'
import { listAdmin, ORDER_HINT, putNewOnTop, visibleField } from '../lib/ordering'

/** 定制素材：插画、纹样、IP 形象、地标手绘等，客户可以选来做到自己的礼品上 */
export const Materials: CollectionConfig = {
  slug: 'materials',
  labels: { singular: '定制素材', plural: '定制素材' },
  orderable: true,
  admin: {
    ...listAdmin,
    group: '网站内容',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'visible'],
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
            {
              type: 'row',
              fields: [
                { name: 'title', type: 'text', label: '素材名称', required: true, admin: { width: '75%' } },
                {
                  name: 'kind',
                  type: 'select',
                  label: '类型',
                  options: materialKinds.map((c) => ({ ...c })),
                  admin: { width: '25%' },
                },
              ],
            },
            {
              name: 'tagline',
              type: 'textarea',
              label: '一句话介绍',
              admin: { rows: 2, description: '显示在素材卡片和首页展厅的展签上，40 字以内为宜。' },
            },
            {
              name: 'images',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              required: true,
              minRows: 1,
              label: '图片',
              admin: { description: '第一张是封面。可以放素材原稿，也可以放做到产品上的效果图。' },
            },
            {
              name: 'applications',
              type: 'text',
              hasMany: true,
              label: '可以用在',
              admin: { description: '输入一个品类后按回车，如：笔记本、帆布袋、徽章。' },
            },
            { name: 'description', type: 'richText', label: '详细介绍' },
            {
              name: 'relatedWorks',
              type: 'relationship',
              relationTo: 'works',
              hasMany: true,
              label: '用过这个素材的案例',
              admin: { description: '选填，显示在素材详情页底部。' },
            },
          ],
        },
        { label: '展厅边框', fields: [frameField('material', 'images')] },
      ],
    },
    visibleField(),
    slugField('material'),
  ],
}
