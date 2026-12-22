import Image from 'next/image'
import type { Media } from '@/payload-types'

type Props = {
  media: Media | null | undefined
  sizes: string
  className?: string
  priority?: boolean
  alt?: string
  /** 'fill' 填满父容器（父容器需定好比例）；'intrinsic' 按原图比例 */
  layout?: 'fill' | 'intrinsic'
  quality?: number
}

/**
 * 统一的 CMS 图片：响应式尺寸 + 懒加载 + 模糊占位，避免布局抖动。
 * 焦点（focal point）在后台可设置，裁切时以此为中心。
 */
export function CmsImage({ media, sizes, className, priority, alt, layout = 'fill', quality = 75 }: Props) {
  if (!media?.url) {
    return <div aria-hidden className={`bg-paper-deep ${layout === 'fill' ? 'absolute inset-0' : 'aspect-[4/5]'}`} />
  }
  const blur = media.blurDataURL
    ? { placeholder: 'blur' as const, blurDataURL: media.blurDataURL }
    : {}
  const objectPosition =
    typeof media.focalX === 'number' && typeof media.focalY === 'number'
      ? `${media.focalX}% ${media.focalY}%`
      : '50% 50%'
  const common = {
    src: media.url,
    alt: alt ?? media.alt ?? '',
    sizes,
    quality,
    priority,
    className,
    ...blur,
  }
  if (layout === 'intrinsic' && media.width && media.height) {
    return (
      <Image
        {...common}
        alt={common.alt}
        width={media.width}
        height={media.height}
        style={{ width: '100%', height: 'auto' }}
      />
    )
  }
  return <Image {...common} alt={common.alt} fill style={{ objectFit: 'cover', objectPosition }} />
}
