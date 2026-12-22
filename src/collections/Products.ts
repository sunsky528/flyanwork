import type { CollectionConfig } from 'payload'
import { authenticated, authenticatedOrVisible } from '../lib/access'
import { slugField } from '../lib/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { frameField } from '../lib/frameField'
import { extractLink, validateLink } from '../lib/link'
import { listAdmin, ORDER_HINT, putNewOnTop, visibleField } from '../lib/ordering'
import { specFields } from '../lib/specs'

/** 商品：可直接购买的成品，详情页带价格与购买入口 */
export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: '商品', plural: '商品' },
  orderable: true,
  admin: {
    ...listAdmin,
    group: '网站内容',
    useAsTitle: 'title',
    defaultColumns: ['title', 'price', 'visible'],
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
                { name: 'title', type: 'text', label: '商品名称', required: true, admin: { width: '65%' } },
                { name: 'price', type: 'text', label: '价格', admin: { width: '35%', placeholder: '如：¥168 / ¥168 起' } },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'weidianUrl',
                  type: 'text',
                  label: '购买链接',
                  validate: validateLink,
                  hooks: { beforeChange: [extractLink] },
                  admin: {
                    width: '50%',
                    placeholder: 'https://weidian.com/item.html?itemID=…',
                    description: '微店等平台的商品链接，可以直接粘贴整段分享文字。填好后网站会自动生成二维码。',
                  },
                },
                {
                  name: 'qrCode',
                  type: 'upload',
                  relationTo: 'media',
                  label: '商品二维码',
                  admin: {
                    width: '50%',
                    description: '选填。填了链接可以不传；传了就优先显示这张。两项都留空时，显示店铺二维码。',
                  },
                },
              ],
            },
            {
              name: 'tagline',
              type: 'textarea',
              label: '一句话介绍',
              admin: { rows: 2, description: '显示在商品卡片和首页展厅的展签上，40 字以内为宜。' },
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
        { label: '展厅边框', fields: [frameField('product', 'images')] },
      ],
    },
    visibleField(),
    slugField('product'),
  ],
}
