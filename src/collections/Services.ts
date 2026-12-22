import type { CollectionConfig } from 'payload'
import { authenticated, authenticatedOrVisible } from '../lib/access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { listAdmin, ORDER_HINT, putNewOnTop, visibleField } from '../lib/ordering'

export const serviceIcons = [
  { label: '礼盒', value: 'gift' },
  { label: '画笔 / 定制', value: 'brush' },
  { label: '包裹 / 批量', value: 'package' },
  { label: '握手 / 合作', value: 'handshake' },
  { label: '叶子 / 自然', value: 'leaf' },
  { label: '星光 / 灵感', value: 'spark' },
] as const

export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: '服务', plural: '服务' },
  orderable: true,
  admin: {
    ...listAdmin,
    group: '网站内容',
    useAsTitle: 'title',
    defaultColumns: ['title', 'summary', 'visible'],
    description: ORDER_HINT,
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
      type: 'row',
      fields: [
        { name: 'title', type: 'text', label: '服务名称', required: true, admin: { width: '40%' } },
        {
          name: 'summary',
          type: 'text',
          label: '一句话概括',
          admin: { width: '60%', placeholder: '如：为企业年会、节日准备的整套礼品方案' },
        },
      ],
    },
    { name: 'description', type: 'textarea', label: '详细说明', admin: { rows: 5 } },
    {
      name: 'points',
      type: 'text',
      hasMany: true,
      label: '要点',
      admin: { description: '输入一条后按回车，如：起订量 30 件、7–15 天交付。' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: '配图',
          admin: { width: '50%', description: '选填。' },
        },
        {
          name: 'icon',
          type: 'select',
          label: '图标',
          defaultValue: 'gift',
          options: serviceIcons.map((i) => ({ ...i })),
          admin: { width: '50%', description: '没有配图时显示。' },
        },
      ],
    },
    visibleField(),
  ],
}
