'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from './Icons'

/**
 * 详情页的“返回”跟着来路走：
 * - 从展厅（首页 / 案例展厅）点进来 → 「返回展厅」，回去后直接站在刚才看的那件展品面前
 * - 从列表点进来 → 「返回列表」，回到刚才滚动到的位置
 * - 案例集 → 案例 → 返回案例集 → 再返回它自己的来路
 * - 详情页之间横向跳转（更多案例等）不改变来路；直接打开详情页时用默认的「全部…」
 *
 * 来路记在 sessionStorage 的一个小栈里（只在本标签页有效）。
 */

type Kind = 'gallery' | 'list'
type Entry = { href: string; kind: Kind; label: string; y: number }

const HUBS: Record<string, { kind: Kind; label: string }> = {
  '/': { kind: 'gallery', label: '返回展厅' },
  '/works': { kind: 'gallery', label: '返回案例展厅' },
  '/works/list': { kind: 'list', label: '返回案例列表' },
  '/products': { kind: 'list', label: '返回商品列表' },
  '/materials': { kind: 'list', label: '返回素材列表' },
  '/journal': { kind: 'list', label: '返回文章列表' },
}
const DETAIL = /^\/(works|products|materials|collections|journal)\/[^/]+$/
const isDetail = (p: string) => DETAIL.test(p) && !HUBS[p]
/** 案例集详情页里还能点进案例，它本身也是一个“来路” */
const isContainer = (p: string) => p.startsWith('/collections/')

const KEY = 'nav:origin'
const EVENT = 'nav-origin-change'
const pathOf = (href: string) => href.split(/[?#]/)[0] || '/'

function read(): Entry[] {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}
function write(stack: Entry[]) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(stack.slice(-8)))
  } catch {}
  window.dispatchEvent(new Event(EVENT))
}

/** 点击链接那一刻的滚动位置（离开列表页时用） */
let lastScroll: { href: string; y: number } | null = null
/** 点「返回列表」后要恢复的滚动位置 */
let pendingRestore: { path: string; y: number } | null = null

const here = () => location.pathname + location.search

/** 放在布局里：记录每次站内跳转的来路 */
export function NavMemory() {
  const pathname = usePathname()
  const prevRef = useRef<string | null>(null)

  useEffect(() => {
    const onClick = () => {
      lastScroll = { href: here(), y: window.scrollY }
    }
    window.addEventListener('click', onClick, true)
    return () => window.removeEventListener('click', onClick, true)
  }, [])

  // 布局阶段处理：返回列表时在新页面画出来之前就滚到原来的位置
  useLayoutEffect(() => {
    const cur = here()
    const prev = prevRef.current
    prevRef.current = cur

    if (pendingRestore && pendingRestore.path === pathname) {
      window.scrollTo(0, pendingRestore.y)
      pendingRestore = null
    }
    if (!prev) return
    const from = pathOf(prev)
    if (from === pathname) return

    let stack = read()
    const top = stack[stack.length - 1]
    if (HUBS[pathname]) {
      stack = [] // 回到了栏目首页：重新开始
    } else if (top && pathOf(top.href) === pathname) {
      stack.pop() // 回到了上一层
    } else if ((HUBS[from] || isContainer(from)) && isDetail(pathname)) {
      const hub = HUBS[from]
      const kind: Kind = hub?.kind ?? 'list'
      stack.push({
        // 展厅不带 ?case=…：回去时停在刚才的位置，而不是重新走到最初那件
        href: kind === 'gallery' ? from : prev,
        kind,
        label: hub?.label ?? '返回案例集',
        y: kind === 'list' && lastScroll?.href === prev ? lastScroll.y : 0,
      })
    } else if (!(isDetail(from) && isDetail(pathname))) {
      stack = [] // 从其他页面进来：没有来路
    }
    write(stack)
  }, [pathname])

  return null
}

/** 当前页面的来路（没有就是 null） */
function useOrigin() {
  const pathname = usePathname()
  const [origin, setOrigin] = useState<Entry | null>(null)
  useEffect(() => {
    const update = () => {
      const top = read().at(-1)
      setOrigin(top && pathOf(top.href) !== pathname ? top : null)
    }
    update()
    window.addEventListener(EVENT, update)
    return () => window.removeEventListener(EVENT, update)
  }, [pathname])
  return origin
}

const linkClass = 'group inline-flex items-center gap-2 text-sm tracking-[0.1em] text-muted hover:text-ink'

/** 详情页左上角的返回：有来路就回来路，否则去默认的列表 */
export function BackLink({
  fallbackHref,
  fallbackLabel,
  className = '',
  style,
}: {
  fallbackHref: string
  fallbackLabel: string
  className?: string
  style?: React.CSSProperties
}) {
  const origin = useOrigin()
  const pathname = usePathname()
  // 回展厅时带上 focus：直接站到刚才看的这件展品面前
  const href = origin
    ? origin.kind === 'gallery'
      ? `${origin.href}?focus=${encodeURIComponent(pathname)}`
      : origin.href
    : fallbackHref
  return (
    <Link
      href={href}
      // 回列表时自己恢复滚动位置；Next 默认会先滚到顶部
      scroll={origin?.kind === 'list' ? false : undefined}
      onClick={() => {
        if (origin?.kind === 'list') pendingRestore = { path: pathOf(origin.href), y: origin.y }
      }}
      className={`${linkClass} ${className}`}
      style={style}
    >
      <ArrowLeft width={16} height={16} className="transition-transform duration-500 group-hover:-translate-x-1" />
      {origin?.label ?? fallbackLabel}
    </Link>
  )
}

/** 案例详情页右上的「在展厅中查看」：从展厅进来时已经有「返回展厅」了，就不再重复 */
export function GalleryLink({ href }: { href: string }) {
  const origin = useOrigin()
  if (origin?.kind === 'gallery') return null
  return (
    <Link href={href} className={linkClass}>
      在展厅中查看
      <ArrowRight width={16} height={16} className="transition-transform duration-500 group-hover:translate-x-1" />
    </Link>
  )
}
