import type { Access } from 'payload'

/** 仅已登录管理员 */
export const authenticated: Access = ({ req: { user } }) => Boolean(user)

/** 管理员可见全部；访客只能读取打开了「在网站上显示」的内容 */
export const authenticatedOrVisible: Access = ({ req: { user } }) => {
  if (user) return true
  return { visible: { equals: true } }
}

export const anyone: Access = () => true
