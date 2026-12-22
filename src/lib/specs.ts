import type { Field } from 'payload'

/**
 * 规格信息（案例、商品共用）：常用的材质 / 尺寸 / 工艺三格，
 * 其余的写在一个多行文本框里，每行一条「名称：内容」——比逐条添加表格行简单得多。
 */
export function specFields(): Field[] {
  return [
    {
      type: 'row',
      fields: [
        { name: 'material', type: 'text', label: '材质', admin: { width: '33.33%', placeholder: '如：特种纸 · 烫金' } },
        { name: 'size', type: 'text', label: '尺寸', admin: { width: '33.33%', placeholder: '如：A5（148 × 210 mm）' } },
        { name: 'craft', type: 'text', label: '工艺', admin: { width: '33.33%', placeholder: '如：锁线精装' } },
      ],
    },
    {
      name: 'moreSpecs',
      type: 'textarea',
      label: '其他规格',
      admin: {
        rows: 4,
        placeholder: '起订量：200 本\n内含：笔记本 · 书签 · 保温杯',
        description: '每行一条，名称和内容之间用冒号隔开。都不填也没关系，网站上会自动隐藏。',
      },
    },
  ]
}

type SpecSource = {
  material?: string | null
  size?: string | null
  craft?: string | null
  moreSpecs?: string | null
}

/** 「名称：内容」逐行解析；没有冒号的行整行作为内容 */
function parseLines(text: string | null | undefined) {
  return (text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^([^：:]{1,12})[：:]\s*(.+)$/)
      return m ? { label: m[1].trim(), value: m[2].trim() } : { label: '说明', value: line }
    })
}

/** 前台展示用：去掉空值后的规格列表 */
export function specList(doc: SpecSource, lead: { label: string; value?: string | null }[] = []) {
  return [
    ...lead,
    { label: '材质', value: doc.material },
    { label: '尺寸', value: doc.size },
    { label: '工艺', value: doc.craft },
    ...parseLines(doc.moreSpecs),
  ].filter((s): s is { label: string; value: string } => Boolean(s.value))
}
