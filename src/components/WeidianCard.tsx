import QRCode from 'qrcode'
import type { Product, SiteSetting } from '@/payload-types'
import { asMedia } from '@/lib/payload'
import { CmsImage } from './CmsImage'
import { CopyButton } from './CopyButton'
import { ArrowUpRight } from './Icons'

/**
 * 购买区：二维码（手机可长按识别）+ 打开链接 + 复制链接兜底。
 * 商品填了自己的链接或二维码就只用商品的，否则用「站点设置」里的店铺入口；只有链接时自动生成二维码。
 */
export async function WeidianCard({
  settings,
  product,
  compact = false,
}: {
  settings: SiteSetting
  /** 商品页传入；页面上方已有购买按钮，卡片里不再重复 */
  product?: Product
  compact?: boolean
}) {
  const own = product?.weidianUrl || product?.qrCode ? product : null
  const link = own ? own.weidianUrl : settings.weidianUrl
  const qr = asMedia(own ? own.qrCode : settings.weidianQrCode)
  if (!qr && !link) return null
  const generated = !qr && link ? await QRCode.toDataURL(link, { width: 528, margin: 2 }) : null
  const qrAlt = own ? `${own.title}的购买二维码` : '微店二维码'

  return (
    <div
      className={`flex flex-col gap-6 rounded-[10px] border border-line bg-card sm:flex-row sm:items-center ${
        compact ? 'p-5' : 'p-6 md:p-8'
      }`}
    >
      {qr || generated ? (
        <div className="relative mx-auto aspect-square w-40 shrink-0 overflow-hidden rounded-md bg-white p-2 sm:mx-0 md:w-44">
          <div className="relative size-full">
            {generated ? (
              <img src={generated} alt={qrAlt} className="size-full" />
            ) : (
              <CmsImage media={qr} sizes="176px" layout="fill" quality={85} alt={qrAlt} className="!object-contain" />
            )}
          </div>
        </div>
      ) : null}
      <div className="flex-1 text-center sm:text-left">
        <p className="label">{own ? '购买 · BUY' : '微店 · WEIDIAN'}</p>
        <p className="mt-2 font-serif text-xl leading-relaxed">
          {own ? '扫码购买这件商品' : settings.weidianHint || '微信扫码，进入微店选购'}
        </p>
        {qr || generated ? (
          <p className="mt-1 text-sm text-muted">在手机上可长按二维码识别</p>
        ) : null}
        {link ? (
          <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
            {product ? null : (
              <a href={link} target="_blank" rel="noopener" className="btn btn-primary">
                前往微店购买
                <ArrowUpRight width={16} height={16} />
              </a>
            )}
            <CopyButton value={link} label="复制链接" className="btn btn-ghost" />
          </div>
        ) : null}
      </div>
    </div>
  )
}
