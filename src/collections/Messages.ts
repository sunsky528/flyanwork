import type { CollectionConfig } from 'payload'
import { authenticated } from '../lib/access'

/** 前台留言表单提交的内容（通过服务端动作写入，不对外开放 API 创建） */
export const Messages: CollectionConfig = {
  slug: 'messages',
  labels: { singular: '留言', plural: '留言' },
  admin: {
    group: '访客留言',
    hideAPIURL: true,
    useAsTitle: 'name',
    defaultColumns: ['name', 'contact', 'message', 'handled', 'createdAt'],
    description: '访客在「联系」页留下的信息。处理完勾选右侧「已处理」。',
  },
  defaultSort: '-createdAt',
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'name', type: 'text', label: '称呼', required: true },
    { name: 'contact', type: 'text', label: '联系方式', required: true },
    { name: 'message', type: 'textarea', label: '留言内容', required: true },
    { name: 'handled', type: 'checkbox', label: '已处理', defaultValue: false, admin: { position: 'sidebar' } },
  ],
}
