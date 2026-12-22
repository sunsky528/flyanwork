import Image from 'next/image'
import Link from 'next/link'
import { asMedia } from '@/lib/payload'
import type { SiteSetting } from '@/payload-types'
import { MobileMenu } from './MobileMenu'
import { NavLinks } from './NavLinks'

export function SiteHeader({ settings }: { settings: SiteSetting }) {
  const logo = asMedia(settings.logo)
  // 页眉与手机菜单共用，打开菜单时标志不会消失
  const brand = (
    <>
      {logo?.url ? (
        <Image
          src={logo.url}
          alt=""
          width={40}
          height={40}
          sizes="40px"
          priority
          className="size-9 rounded-[6px] bg-white object-contain p-[3px] md:size-10"
        />
      ) : null}
      <span className="font-serif text-xl tracking-[0.22em] md:text-[1.375rem]">{settings.brandName}</span>
    </>
  )
  return (
    <header style={{ viewTransitionName: 'site-header' }} className="site-header sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md supports-[backdrop-filter]:bg-paper/70">
      <div className="container-page flex h-16 items-center justify-between md:h-20">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${settings.brandName} 首页`}>
          {brand}
          {settings.brandNameEn ? (
            <span className="eyebrow hidden text-sm sm:inline">{settings.brandNameEn}</span>
          ) : null}
        </Link>
        <nav className="hidden items-center md:flex" aria-label="主导航">
          <NavLinks />
        </nav>
        <MobileMenu brand={brand} />
      </div>
    </header>
  )
}
