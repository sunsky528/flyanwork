import type { BasePayload } from 'payload'

/** 后台用的品牌信息：优先用「站点设置」里上传的标志，读不到时用内置的标志 */
async function brand(payload?: BasePayload) {
  const fallback = { name: '飞然', nameEn: 'FEIRAN', logo: '/brand/feiran-logo.png' }
  if (!payload) return fallback
  try {
    const s = await payload.findGlobal({ slug: 'site-settings', depth: 1 })
    const logo = s.logo && typeof s.logo === 'object' && s.logo.url ? s.logo.url : fallback.logo
    return { name: s.brandName || fallback.name, nameEn: s.brandNameEn || fallback.nameEn, logo }
  } catch {
    return fallback
  }
}

/** 登录页上方的品牌（替换 Payload 标志） */
export async function BrandLogo({ payload }: { payload?: BasePayload }) {
  const b = await brand(payload)
  return (
    <div className="feiran-brand">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="feiran-brand__logo" src={b.logo} alt="" width={56} height={56} />
      <span className="feiran-brand__text">
        <span className="feiran-brand__name">{b.name}</span>
        <span className="feiran-brand__sub">{b.nameEn ? `${b.nameEn} · ` : ''}网站管理后台</span>
      </span>
    </div>
  )
}

/** 后台左上角的小图标（替换 Payload 图标） */
export async function BrandIcon({ payload }: { payload?: BasePayload }) {
  const b = await brand(payload)
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="feiran-icon" src={b.logo} alt={b.name} width={24} height={24} />
  )
}
