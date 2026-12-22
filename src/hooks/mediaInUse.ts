import { APIError, type CollectionBeforeDeleteHook } from 'payload'

/** 哪些内容的哪些字段会用到图片（正文里插入的图片另外检查） */
const USES = {
  works: ['images'],
  'case-sets': ['cover'],
  products: ['images', 'qrCode'],
  materials: ['images'],
  services: ['image'],
  posts: ['coverImage'],
} as const
const SETTINGS = ['logo', 'heroImage', 'storyImage', 'weidianQrCode', 'ogImage'] as const

/** 正在使用的图片不能删：否则商品、案例会悄悄变成没有图，之后连保存和排序都会报错 */
export const blockMediaInUse: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const isIt = (v: unknown) => String(v) === String(id)
  const usedBy: string[] = []

  // shortcut: 每次删图读一遍全部内容，内容上千条后改成按字段查询
  for (const [slug, fields] of Object.entries(USES)) {
    const collection = slug as keyof typeof USES
    const { docs } = await req.payload.find({ collection, depth: 0, pagination: false, req })
    for (const doc of docs) {
      const data = doc as unknown as Record<string, unknown>
      let used = fields.some((f) => [data[f]].flat().some(isIt))
      JSON.stringify(data, (_, v) => {
        if (v?.type === 'upload' && isIt(v.value?.id ?? v.value)) used = true
        return v
      })
      if (used) usedBy.push(`「${doc.title}」`)
    }
  }
  const settings = await req.payload.findGlobal({ slug: 'site-settings', depth: 0, req })
  if (SETTINGS.some((f) => isIt(settings[f]))) usedBy.push('「站点设置」')

  if (usedBy.length) {
    const more = usedBy.length > 3 ? `等 ${usedBy.length} 处` : '中'
    throw new APIError(`这张图片正在${usedBy.slice(0, 3).join('、')}${more}使用，请先在那里换掉再删除。`, 400, null, true)
  }
}
