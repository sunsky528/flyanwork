import type { CheckboxField, CollectionBeforeChangeHook, Sort } from 'payload'
import { generateKeyBetween } from 'payload/shared'

/**
 * 内容顺序（案例 / 案例集 / 商品 / 定制素材 / 服务）：
 * 后台列表里拖动左侧把手排序，网站上的顺序与后台列表完全一致。
 * 新添加的内容自动排在最前面——不拖动时，就是“按添加时间从新到旧”。
 *
 * 用的是 Payload 自带的 orderable（隐藏字段 _order，分数索引）。
 */
export const CONTENT_SORT: Sort = '_order'

/** 新内容放到最前面（Payload 默认放到最后）。复制出来的内容同样放到最前面 */
export const putNewOnTop: CollectionBeforeChangeHook = async ({ data, operation, req, collection }) => {
  if (operation !== 'create' || data._order) return data
  const first = await req.payload.find({
    collection: collection.slug as never,
    depth: 0,
    limit: 1,
    pagination: false,
    req,
    sort: '_order',
    where: { _order: { exists: true } },
  })
  const firstKey = (first.docs[0] as { _order?: string } | undefined)?._order ?? null
  data._order = generateKeyBetween(null, firstKey)
  return data
}

/** 「在网站上显示」开关：关掉就是下架 / 草稿，内容仍保留在后台 */
export const visibleField = (
  description = '关掉后网站上就看不到了，内容仍保留在后台，随时可以重新打开。',
): CheckboxField => ({
  name: 'visible',
  type: 'checkbox',
  label: '在网站上显示',
  defaultValue: true,
  index: true,
  admin: { position: 'sidebar', description },
})

/** 列表一页显示 100 条（拖动排序只能在同一页内进行），并隐藏开发者用的 API 选项卡 */
export const listAdmin: { pagination: { defaultLimit: number; limits: number[] }; hideAPIURL: boolean } = {
  pagination: { defaultLimit: 100, limits: [100] },
  hideAPIURL: true,
}

/** 列表页顶部的一句话说明 */
export const ORDER_HINT = '拖动左侧把手调整顺序，网站上的顺序与这里一致；新添加的会排在最前面。'
