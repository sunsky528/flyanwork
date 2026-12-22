import { APIError, type CollectionBeforeDeleteHook, type CollectionConfig } from 'payload'
import { authenticated } from '../lib/access'

/** 至少留一个管理员：删光之后，任何人打开后台都能注册成管理员 */
const keepOneAdmin: CollectionBeforeDeleteHook = async ({ req }) => {
  const { totalDocs } = await req.payload.count({ collection: 'users', req })
  if (totalDocs <= 1) throw new APIError('这是唯一的管理员，不能删除。请先添加另一位管理员。', 400, null, true)
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: '管理员', plural: '管理员' },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7,
    maxLoginAttempts: 8,
    lockTime: 10 * 60 * 1000,
  },
  admin: { useAsTitle: 'email', group: '设置', hideAPIURL: true },
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
    admin: ({ req: { user } }) => Boolean(user),
  },
  hooks: { beforeDelete: [keepOneAdmin] },
  fields: [{ name: 'name', type: 'text', label: '称呼' }],
}
