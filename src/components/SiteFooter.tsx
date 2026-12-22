import Link from 'next/link'
import type { SiteSetting } from '@/payload-types'
import { navItems } from './nav'

export function SiteFooter({ settings }: { settings: SiteSetting }) {
  const year = new Date().getFullYear()
  return (
    <footer className="mt-24 border-t border-line md:mt-36">
      <div className="container-page grid gap-12 py-14 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <p className="font-serif text-2xl tracking-[0.2em]">{settings.brandName}</p>
          {settings.tagline ? (
            <p className="mt-4 max-w-sm text-[0.9375rem] leading-8 text-ink-soft">{settings.tagline.replace(/\s*\n\s*/g, '')}</p>
          ) : null}
        </div>
        <nav className="md:col-span-3" aria-label="页脚导航">
          <p className="label mb-4">导航</p>
          <ul className="grid grid-cols-2 gap-y-2 md:grid-cols-1">
            {navItems.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="link-line text-ink-soft hover:text-ink">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <p className="label mb-4">联系</p>
          <ul className="space-y-2 text-ink-soft">
            {settings.phone ? (
              <li>
                电话：
                <a className="link-line hover:text-ink" href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}>
                  {settings.phone}
                </a>
              </li>
            ) : null}
            {settings.location ? <li>地址：{settings.location}</li> : null}
            {settings.wechat ? <li>微信：{settings.wechat}</li> : null}
            {settings.email ? (
              <li>
                邮箱：
                <a className="link-line hover:text-ink" href={`mailto:${settings.email}`}>
                  {settings.email}
                </a>
              </li>
            ) : null}
            {settings.socialLinks?.map((s) => (
              <li key={s.id ?? s.platform}>
                {s.url ? (
                  <a className="link-line hover:text-ink" href={s.url} target="_blank" rel="noopener">
                    {s.platform}
                    {s.handle ? `：${s.handle}` : ''}
                  </a>
                ) : (
                  <>
                    {s.platform}
                    {s.handle ? `：${s.handle}` : ''}
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container-page">
        <div className="flex flex-col gap-2 border-t border-line py-6 text-xs tracking-wider text-muted sm:flex-row sm:justify-between">
        <span>
          © {year} {settings.brandName}
          {settings.brandNameEn ? ` · ${settings.brandNameEn}` : ''}
        </span>
        <span>文创 IP · 商务礼品 · 高校文创 · 节庆礼盒</span>
        </div>
      </div>
    </footer>
  )
}
