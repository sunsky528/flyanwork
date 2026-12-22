/**
 * 展厅边框预设：后台上传内容时选择，首页 3D 展厅与平面展墙按同一套样式挂出。
 * 这个文件不依赖 Payload 和 three.js，前台、后台、3D 场景都能用。
 *
 * 新增一种边框需要同时改：这里的列表、scene.ts（3D 造型）、globals.css 的 .flat-frame-*（平面展墙）、
 * custom.scss 的 .fp-*（后台小样）。
 */

export const frameGroups = [
  { value: 'classic', label: '木框与卡纸' },
  { value: 'metal', label: '金属框' },
  { value: 'modern', label: '无卡纸 · 现代' },
  { value: 'paper', label: '纸品与展示' },
] as const

export const frameStyles = [
  // 木框与卡纸
  { value: 'black', group: 'classic', label: '黑色细框', note: '白卡纸 · 经典画廊' },
  { value: 'white', group: 'classic', label: '白色细框', note: '白卡纸 · 清爽明亮' },
  { value: 'museum', group: 'classic', label: '博物馆宽卡纸', note: '黑框 · 超宽留白' },
  { value: 'oak', group: 'classic', label: '原木框', note: '浅橡木 · 白卡纸' },
  { value: 'walnut', group: 'classic', label: '胡桃木框', note: '深木色 · 米色卡纸' },
  { value: 'ebony', group: 'classic', label: '黑檀宽框', note: '宽木边 · 亚麻衬边' },
  { value: 'navy', group: 'classic', label: '黛蓝框', note: '深蓝木框 · 白卡纸' },
  { value: 'red', group: 'classic', label: '朱红漆框', note: '漆色 · 米色卡纸' },
  // 金属框
  { value: 'silver', group: 'metal', label: '银色铝框', note: '极细铝边 · 白卡纸' },
  { value: 'champagne', group: 'metal', label: '香槟金细框', note: '细金属边 · 白卡纸' },
  { value: 'gold', group: 'metal', label: '金色古典框', note: '宽边 · 亚麻衬边' },
  // 无卡纸 · 现代
  { value: 'float', group: 'modern', label: '黑色浮框', note: '悬浮 · 深色凹槽' },
  { value: 'oakfloat', group: 'modern', label: '原木浮框', note: '悬浮 · 浅色凹槽' },
  { value: 'canvas', group: 'modern', label: '无框画布', note: '有厚度的画布' },
  { value: 'linen', group: 'modern', label: '亚麻裱板', note: '布面底板 · 无框' },
  { value: 'acrylic', group: 'modern', label: '亚克力', note: '透明面板 · 四角钉' },
  { value: 'glass', group: 'modern', label: '玻璃夹框', note: '透出墙面 · 细黑边' },
  // 纸品与展示
  { value: 'tape', group: 'paper', label: '纸张胶带', note: '贴在墙上的设计稿' },
  { value: 'pin', group: 'paper', label: '图钉海报', note: '白边印刷 · 图钉' },
  { value: 'polaroid', group: 'paper', label: '拍立得', note: '白卡相纸 · 下边宽' },
  { value: 'clip', group: 'paper', label: '木夹海报', note: '上下木条 · 挂绳' },
  { value: 'shadowbox', group: 'paper', label: '原木展示盒', note: '有进深 · 适合商品' },
  { value: 'scroll', group: 'paper', label: '立轴装裱', note: '卷轴 · 天杆地轴' },
] as const

export type FrameStyle = (typeof frameStyles)[number]['value']
export type FrameGroup = (typeof frameGroups)[number]['value']
export type FrameKind = 'work' | 'set' | 'product' | 'material'

/** 选「跟随类型」时，各类内容默认的挂法 */
export const defaultFrame: Record<FrameKind, FrameStyle> = {
  work: 'black',
  set: 'black',
  product: 'shadowbox',
  material: 'tape',
}

const known = new Set<string>(frameStyles.map((f) => f.value))
export const isFrameStyle = (value: unknown): value is FrameStyle => typeof value === 'string' && known.has(value)

export function resolveFrame(kind: FrameKind, value: string | null | undefined): FrameStyle {
  return isFrameStyle(value) ? value : defaultFrame[kind]
}

export const frameLabel = (value: FrameStyle) => frameStyles.find((f) => f.value === value)?.label ?? ''
