/** 案例分类（后台下拉选项与前台显示共用） */
export const workCategories = [
  { label: '高校文创', value: 'campus' },
  { label: '企业礼品', value: 'brand' },
  { label: '文化空间', value: 'culture' },
  { label: '节庆礼盒', value: 'festival' },
  { label: '其他', value: 'other' },
] as const

export const categoryLabel = (value?: string | null) => workCategories.find((c) => c.value === value)?.label ?? ''

/** 定制素材类型 */
export const materialKinds = [
  { label: '插画', value: 'illustration' },
  { label: '纹样', value: 'pattern' },
  { label: 'IP 形象', value: 'ip' },
  { label: '地标手绘', value: 'landmark' },
  { label: '其他', value: 'other' },
] as const

export const materialKindLabel = (value?: string | null) => materialKinds.find((c) => c.value === value)?.label ?? ''
