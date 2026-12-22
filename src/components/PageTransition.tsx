'use client'

import { usePathname } from 'next/navigation'
import { ViewTransition } from 'react'

/**
 * 站内页面切换：旧页面快速淡出，新页面轻轻上浮淡入（浏览器 View Transitions，样式见 globals.css）。
 * - 首次加载不做动画（不拖慢首屏 LCP）；浏览器前进 / 后退按钮也不做动画（React 的约定，保留滚动位置）。
 * - 不支持 View Transitions 的浏览器直接切换，功能不受影响。
 * - 以路径作为 key：同一页面内的状态更新（如提交表单）不会触发整页动画。
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <ViewTransition key={pathname} enter="page-enter" exit="page-exit" default="none">
      <div>{children}</div>
    </ViewTransition>
  )
}
