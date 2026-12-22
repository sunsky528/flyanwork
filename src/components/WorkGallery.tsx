'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Media } from '@/payload-types'
import { CmsImage } from './CmsImage'
import { ArrowLeft, ArrowRight, Close } from './Icons'

/**
 * 作品图集
 * - 移动端：全宽横向滑动（scroll-snap），底部计数
 * - 桌面端：大图纵向排列，像在展厅里依次走过
 * - 点击任意图片：全屏查看细节（键盘 ← → Esc 可用）
 */
export function WorkGallery({ images, title }: { images: Media[]; title: string }) {
  const [current, setCurrent] = useState(0)
  const [zoom, setZoom] = useState<number | null>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  // 移动端滑动时更新计数
  useEffect(() => {
    const row = rowRef.current
    if (!row) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setCurrent(Number((e.target as HTMLElement).dataset.index))
        }
      },
      { root: row, threshold: 0.6 },
    )
    row.querySelectorAll('[data-index]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [images.length])

  const open = (i: number) => {
    setZoom(i)
    dialogRef.current?.showModal()
  }
  const close = useCallback(() => dialogRef.current?.close(), [])
  const step = useCallback(
    (d: number) => setZoom((z) => (z === null ? z : (z + d + images.length) % images.length)),
    [images.length],
  )

  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    const onKey = (e: KeyboardEvent) => {
      if (!dlg.open) return
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    // 关闭时保留当前图片，让淡出动画看得到它
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [step])

  // 手机端相册按首图比例定高（限制在 4:5 到 3:2 之间），横版图不会被裁掉主体
  const cover = images[0]
  const ratio = Math.min(1.5, Math.max(0.8, (cover?.width || 4) / (cover?.height || 5)))

  if (!images.length) return <div className="aspect-[4/5] bg-paper-deep" />

  return (
    <>
      {/* 移动端：横向滑动 */}
      <div className="md:hidden">
        <div ref={rowRef} className="snap-row -mx-5" aria-label={`${title} 图片，左右滑动查看`}>
          {images.map((m, i) => (
            <button
              key={m.id}
              type="button"
              data-index={i}
              {...(i === 0 ? { 'data-art-target': true } : {})}
              onClick={() => open(i)}
              className="relative bg-paper-deep"
              style={{ aspectRatio: ratio }}
              aria-label={`查看大图 ${i + 1}`}
            >
              <CmsImage media={m} sizes="100vw" priority={i === 0} />
            </button>
          ))}
        </div>
        {images.length > 1 ? (
          <div className="mt-4 flex items-center justify-between text-xs text-muted">
            <span className="font-latin-only tracking-widest">
              {String(current + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
            </span>
            <span className="flex gap-1.5" aria-hidden>
              {images.map((m, i) => (
                <span
                  key={m.id}
                  className={`h-px transition-all duration-500 ${i === current ? 'w-6 bg-ink' : 'w-3 bg-line-strong'}`}
                />
              ))}
            </span>
          </div>
        ) : null}
      </div>

      {/* 桌面端：纵向大图 */}
      <div className="hidden space-y-6 md:block">
        {images.map((m, i) => (
          <button
            key={m.id}
            type="button"
            onClick={() => open(i)}
            className="group block w-full cursor-zoom-in overflow-hidden rounded-[6px] bg-paper-deep"
            aria-label={`查看大图 ${i + 1}`}
            {...(i > 0 ? { 'data-reveal': true } : { 'data-art-target': true })}
          >
            <div className="img-zoom">
              <CmsImage media={m} layout="intrinsic" sizes="(min-width: 1280px) 760px, 58vw" priority={i === 0} quality={85} />
            </div>
          </button>
        ))}
      </div>

      {/* 全屏查看 */}
      <dialog
        ref={dialogRef}
        className="lightbox m-0 h-dvh max-h-none w-screen max-w-none bg-paper p-0 backdrop:bg-ink/40 open:flex open:flex-col"
        onClick={(e) => e.target === e.currentTarget && close()}
        aria-label="查看大图"
      >
        <div className="flex h-14 shrink-0 items-center justify-between px-4 md:px-8">
          <span className="font-latin-only text-sm tracking-widest text-muted">
            {zoom !== null ? `${String(zoom + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}` : ''}
          </span>
          <button type="button" onClick={close} className="grid size-11 place-items-center" aria-label="关闭">
            <Close />
          </button>
        </div>
        <div className="relative min-h-0 flex-1">
          {zoom !== null ? (
            <div key={zoom} className="lightbox-img absolute inset-0 m-auto" onClick={close}>
              <CmsImage
                key={images[zoom].id}
                media={images[zoom]}
                sizes="100vw"
                quality={85}
                className="!object-contain"
              />
            </div>
          ) : null}
        </div>
        {images.length > 1 ? (
          <div className="flex h-16 shrink-0 items-center justify-center gap-6">
            <button type="button" onClick={() => step(-1)} className="grid size-11 place-items-center" aria-label="上一张">
              <ArrowLeft />
            </button>
            <button type="button" onClick={() => step(1)} className="grid size-11 place-items-center" aria-label="下一张">
              <ArrowRight />
            </button>
          </div>
        ) : null}
      </dialog>
    </>
  )
}
