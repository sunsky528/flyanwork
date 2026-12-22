import type { FrameStyle } from '@/lib/frames'

/** 首页展厅的展品类型（不依赖 three.js，服务端也能用） */
export type GalleryKind = 'work' | 'set' | 'product' | 'material'

export type GalleryImage = {
  src: string
  srcSmall?: string
  width: number
  height: number
  /** 极小的模糊图（内联），原图到之前先显示它 */
  blur?: string | null
}

export type GalleryItem = {
  /** 唯一键：类型 + slug */
  key: string
  kind: GalleryKind
  /** 详情页地址 */
  href: string
  title: string
  /** 一句话介绍 */
  subtitle: string
  /** 展签右上角：案例分类 / 素材类型 */
  category: string
  /** 展签底部一行：客户 / 价格 / 可应用品类 / 共 N 个案例 */
  meta: string
  /** srcSmall：手机上用的小尺寸贴图 */
  image: GalleryImage | null
  /** 挂法（边框），已按类型补上默认值 */
  frame: FrameStyle
  /** 案例集：叠在封面后面的案例图（最多两张） */
  stack?: GalleryImage[]
}

export const kindLabel: Record<GalleryKind, string> = {
  work: '案例',
  set: '案例集',
  product: '商品',
  material: '定制素材',
}

/** 走近后的主按钮文字 */
export const kindAction: Record<GalleryKind, string> = {
  work: '查看案例',
  set: '浏览合集',
  product: '查看商品',
  material: '查看素材',
}
