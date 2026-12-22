import { BrandFont, brandFont } from '@/lib/brandFont'
import { getSettings } from '@/lib/payload'
import type { SiteSetting } from '@/payload-types'
import { navItems } from './nav'

/** 全站共用（页眉、页脚、菜单、404、购买卡片）的衬线文字 */
export function layoutFontText(s: SiteSetting) {
  return [
    s.brandName,
    ...navItems.map((n) => n.label),
    s.weidianHint || '微信扫码，进入微店选购',
    '扫码购买这件商品',
    '这一页好像被收起来了',
    '已收到，谢谢你。',
  ].join('')
}

export async function layoutFont() {
  const settings = await getSettings()
  return brandFont(layoutFontText(settings))
}

/** 页面级字体子集：传入本页以衬线体显示的全部文字 */
export async function PageFont({ text, children }: { text: string; children: React.ReactNode }) {
  const layout = await layoutFont()
  return (
    <BrandFont text={text} layoutFamily={layout.css ? layout.family : undefined}>
      {children}
    </BrandFont>
  )
}
