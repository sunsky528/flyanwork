'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * “同一件东西”的过渡：点击列表卡片（或首页展厅里的展品）时，它的图片平滑地移到详情页的大图位置。
 *
 * 做法：被点击的图片临时取名 view-transition-name: art；详情页的首图带 data-art-target，
 * 在 <html class="vt-art"> 期间也叫 art（见 globals.css）。浏览器在页面切换时把两者配成一对做形变。
 * 只给一对元素取名，所以不会出现重名；切换完成后立即清理。
 *
 * 用法：链接加 data-art，链接里的图片容器加 data-art-src。
 */
export function ArtMorph() {
  const pathname = usePathname()

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = (e.target as Element | null)?.closest?.('a[data-art]')
      const src = link?.querySelector<HTMLElement>('[data-art-src]')
      if (!src) return
      markArtSource(src)
    }
    window.addEventListener('click', onClick, true)
    return () => window.removeEventListener('click', onClick, true)
  }, [])

  // 进入新页面后清理（新页面的快照早已拍好）
  useEffect(() => {
    const t = setTimeout(clearArt, 900)
    return () => clearTimeout(t)
  }, [pathname])

  return null
}

export function canMorph() {
  return (
    typeof document !== 'undefined' &&
    'startViewTransition' in document &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

let fallback: ReturnType<typeof setTimeout> | undefined

/** 把元素标记为形变的起点（同一时间只有一个） */
export function markArtSource(el: HTMLElement) {
  if (!canMorph()) return
  clearArt()
  el.style.viewTransitionName = 'art'
  el.dataset.artActive = ''
  armArtTarget()
}

/** 让下一个页面的首图（data-art-target）接住形变 */
export function armArtTarget() {
  // 当前页面自己的首图不参与（否则旧页面里会有两个 art）；只有新页面的首图接住形变
  document.querySelectorAll<HTMLElement>('[data-art-target]').forEach((el) => (el.dataset.artOld = ''))
  document.documentElement.classList.add('vt-art')
  // 导航被取消或很慢时也别一直挂着
  clearTimeout(fallback)
  fallback = setTimeout(clearArt, 5000)
}

function clearArt() {
  document.documentElement.classList.remove('vt-art')
  document.querySelectorAll<HTMLElement>('[data-art-active]').forEach((el) => {
    el.style.viewTransitionName = ''
    delete el.dataset.artActive
  })
  document.querySelectorAll<HTMLElement>('[data-art-old]').forEach((el) => delete el.dataset.artOld)
}
