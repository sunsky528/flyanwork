import type { SiteSetting } from '@/payload-types'
import { asMedia } from '@/lib/payload'
import { CmsImage } from './CmsImage'
import { CopyButton } from './CopyButton'
import { ArrowUpRight } from './Icons'

/**
 * 微店转化区：二维码（手机可长按识别）+ 打开链接 + 复制链接兜底。
 * 二维码与链接均来自后台「站点设置」。
 */
export function WeidianCard({
  settings,
  url,
  compact = false,
}: {
  settings: SiteSetting
  /** 优先使用的链接（如单件作品的商品链接） */
  url?: string | null
  compact?: boolean
}) {
  const qr = asMedia(settings.weidianQrCode)
  const link = url || settings.weidianUrl || ''
  if (!qr && !link) return null

  return (
    <div
      className={`flex flex-col gap-6 rounded-[10px] border border-line bg-card sm:flex-row sm:items-center ${
        compact ? 'p-5' : 'p-6 md:p-8'
      }`}
    >
      {qr ? (
        <div className="relative mx-auto aspect-square w-40 shrink-0 overflow-hidden rounded-md bg-white p-2 sm:mx-0 md:w-44">
          <div className="relative size-full">
            <CmsImage media={qr} sizes="176px" layout="fill" quality={85} alt="微店二维码" />
          </div>
        </div>
      ) : null}
      <div className="flex-1 text-center sm:text-left">
        <p className="label">微店 · WEIDIAN</p>
        <p className="mt-2 font-serif text-xl leading-relaxed">{settings.weidianHint || '微信扫码，进入微店选购'}</p>
        {qr ? (
          <p className="mt-1 text-sm text-muted">在手机上可长按二维码识别</p>
        ) : null}
        {link ? (
          <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
            <a href={link} target="_blank" rel="noopener" className="btn btn-primary">
              前往微店购买
              <ArrowUpRight width={16} height={16} />
            </a>
            <CopyButton value={link} label="复制链接" className="btn btn-ghost" />
          </div>
        ) : null}
      </div>
    </div>
  )
}
