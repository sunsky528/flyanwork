'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { armArtTarget, canMorph } from '../ArtMorph'
import { ArrowLeft, ArrowRight } from '../Icons'
import type { GalleryControl } from './scene'
import { createGlContext, firstImageSizes, imageSrcSet } from './env'
import { kindAction, kindLabel, type GalleryItem } from './types'

type Props = {
  items: GalleryItem[]
  /** 没挂进展厅的案例：用 ?case=slug 点进来时临时挂上 */
  extras?: GalleryItem[]
  kicker: string
  title: string
  titleEn?: string | null
  intro?: string | null
  /** 开场文字下方的按钮：第一个是主按钮 */
  actions?: { href: string; label: string }[]
  /** 右下角「展厅 / 列表」切换里，列表指向哪里 */
  listHref?: string
  /** 记住走到哪儿的存储键：首页展厅与案例展厅各记各的 */
  storageKey?: string
}

const noExtras: GalleryItem[] = []
const defaultActions = [
  { href: '/works', label: '查看全部案例' },
  { href: '/products', label: '产品与素材' },
  { href: '/contact', label: '预约咨询' },
]

/**
 * 首页：可以“走进去”的环形展厅。展品可以是案例、案例集、商品或定制素材。
 * - 滚轮 / 拖动 / ← → 键：沿走廊行走
 * - 点击展品：走近细看；再次点击（或回车）：进入对应的详情页
 * - Esc 或点击空白：后退
 * 不支持 WebGL 的设备自动换成可横向滑动的“展墙”，不会出现“3D 不可用”的提示。
 * 带 ?case=slug 进来时（如从案例列表点进来），直接走到这件案例面前。
 */
export function GalleryHome({
  items,
  extras = noExtras,
  kicker,
  title,
  titleEn,
  intro,
  actions = defaultActions,
  listHref = '/works/list',
  storageKey = 'gallery:angle',
}: Props) {
  const ANGLE_KEY = storageKey
  const router = useRouter()
  const stageRef = useRef<HTMLDivElement>(null)
  const controlRef = useRef<GalleryControl | null>(null)
  const [mode, setMode] = useState<'loading' | '3d' | 'flat'>('loading')
  const [ready, setReady] = useState(false)
  const [focused, setFocused] = useState<number | null>(null)
  const [current, setCurrent] = useState(0)
  const [pill, setPill] = useState<{ x: number; y: number } | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [isTouch, setIsTouch] = useState(false)
  const [list, setList] = useState(items)
  const [startFocus, setStartFocus] = useState<number | undefined>(undefined)
  /** 点开展品时浮在原位置的图片：页面切换时由浏览器把它“搬”到详情页的大图位置 */
  const [flyer, setFlyer] = useState<{ src: string; rect: DOMRect } | null>(null)
  const listRef = useRef(items)
  const searchRef = useRef<string | null>(null)

  const open = useCallback(
    (index: number, rect?: DOMRect) => {
      const item = listRef.current[index]
      if (!item) return
      setLeaving(true)
      setPill(null)
      try {
        const angle = controlRef.current?.getAngle()
        if (angle !== undefined) sessionStorage.setItem(ANGLE_KEY, String(angle))
      } catch {}
      // 支持 View Transitions：展品原地浮起，随页面切换平滑移到详情页首图的位置
      if (rect && item.image && canMorph()) {
        setFlyer({ src: item.image.src, rect })
        armArtTarget()
        requestAnimationFrame(() => router.push(item.href))
        return
      }
      // 其他浏览器：展品从墙上“飞”向前方，同时展厅淡出
      if (rect && item.image && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const img = document.createElement('img')
        img.src = item.image.src
        img.alt = ''
        Object.assign(img.style, {
          position: 'fixed',
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          objectFit: 'cover',
          zIndex: '60',
          pointerEvents: 'none',
          transformOrigin: 'top left',
        })
        document.body.appendChild(img)
        const targetH = Math.min(window.innerHeight * 0.7, 720)
        const scale = targetH / rect.height
        const tx = window.innerWidth / 2 - (rect.left + (rect.width * scale) / 2)
        const ty = window.innerHeight / 2 - (rect.top + targetH / 2)
        img
          .animate(
            [
              { transform: 'none', opacity: 1 },
              { transform: `translate(${tx}px, ${ty}px) scale(${scale})`, opacity: 1, offset: 0.75 },
              { transform: `translate(${tx}px, ${ty}px) scale(${scale})`, opacity: 0 },
            ],
            { duration: 700, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' },
          )
          .finished.finally(() => setTimeout(() => img.remove(), 400))
        setTimeout(() => router.push(item.href), 420)
      } else {
        router.push(item.href)
      }
    },
    [router, ANGLE_KEY],
  )

  // 启动 3D 展厅（three.js 按需加载，不阻塞首屏）
  useEffect(() => {
    setIsTouch(window.matchMedia('(pointer: coarse)').matches)
    let cancelled = false
    // 带 ?case=slug 进来：直接走到这件案例面前；没挂在展厅里的案例临时挂到第一个画位
    let hung = items
    let focusIndex: number | undefined
    // 只在第一次读取网址参数（开发模式下副作用会执行两次，而下面会把 ?focus 从网址里去掉）
    if (searchRef.current === null) searchRef.current = window.location.search
    const params = new URLSearchParams(searchRef.current)
    const slug = params.get('case')
    // 从详情页点「返回展厅」：?focus=/works/xxx，回到这件展品面前；随后把网址恢复干净
    const focusHref = params.get('focus')
    if (focusHref) {
      const i = items.findIndex((x) => x.href === focusHref)
      if (i >= 0) focusIndex = i
      if (window.location.search) window.history.replaceState(null, '', window.location.pathname)
    } else if (slug) {
      const href = `/works/${slug}`
      const i = items.findIndex((x) => x.href === href)
      const extra = i < 0 ? extras.find((x) => x.href === href) : undefined
      if (i >= 0) focusIndex = i
      else if (extra) {
        hung = [extra, ...items]
        focusIndex = 0
      }
    }
    listRef.current = hung
    setList(hung)
    setStartFocus(focusIndex)
    const stage = stageRef.current
    if (!stage || !hung.length) {
      setMode('flat')
      setReady(true)
      return
    }
    // 先创建 WebGL 上下文：没有 GPU 加速时立即改用平面作品墙，连 three.js 都不用下载
    const gl = createGlContext(stage)
    if (!gl) {
      setMode('flat')
      setReady(true)
      return
    }
    ;(async () => {
      const mod = await import('./scene')
      if (cancelled) return
      // 等标题字体加载好，墙上的展签和标语才不会用错字体
      const probe = document.createElement('span')
      probe.className = 'font-serif'
      // 放进展厅内部，才能拿到本页的字体子集（含展品名）
      stage.appendChild(probe)
      const serifFamily = getComputedStyle(probe).fontFamily
      const sansFamily = getComputedStyle(document.body).fontFamily
      probe.remove()
      const text = kicker + hung.map((w) => w.title + w.meta + w.category + kindLabel[w.kind]).join('')
      await Promise.race([
        Promise.all([
          document.fonts.load(`500 44px ${serifFamily}`, text),
          document.fonts.load(`400 28px ${sansFamily}`, text),
        ]),
        new Promise((r) => setTimeout(r, 1800)),
      ]).catch(() => {})
      if (cancelled) return

      let startAngle: number | undefined
      try {
        const saved = sessionStorage.getItem(ANGLE_KEY)
        if (focusIndex === undefined && saved !== null && Number.isFinite(Number(saved))) startAngle = Number(saved)
      } catch {}

      try {
        const control = await mod.createGallery({
          container: stage,
          gl,
          items: hung,
          focusIndex,
          frieze: kicker,
          serifFamily,
          sansFamily,
          startAngle,
          reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          onFocusChange: (i) => {
            setFocused(i)
            if (i !== null) router.prefetch(hung[i].href)
          },
          onIndexChange: setCurrent,
          onOpen: (i, rect) => open(i, rect),
          onHover: setPill,
          onReady: () => !cancelled && setReady(true),
        })
        if (cancelled) {
          control.dispose()
          return
        }
        controlRef.current = control
        setMode('3d')
        // 纹理慢时也不要让访客一直等
        setTimeout(() => !cancelled && setReady(true), 1200)
      } catch (err) {
        console.warn('3D gallery unavailable, using flat wall', err)
        gl.canvas.remove()
        gl.context.getExtension('WEBGL_lose_context')?.loseContext()
        setMode('flat')
        setReady(true)
      }
    })()
    return () => {
      cancelled = true
      try {
        const angle = controlRef.current?.getAngle()
        if (angle !== undefined) sessionStorage.setItem(ANGLE_KEY, String(angle))
      } catch {}
      if (controlRef.current) controlRef.current.dispose()
      // 场景还没建好就离开了：手动释放事先创建的上下文
      else gl.context.getExtension('WEBGL_lose_context')?.loseContext()
      controlRef.current = null
    }
  }, [items, extras, kicker, router, open, ANGLE_KEY])

  // 键盘：← → 行走，回车打开，Esc 后退
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const c = controlRef.current
      if (!c || leaving) return
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName))) return
      if (document.documentElement.style.overflow === 'hidden') return // 移动端菜单打开时
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        c.step(1)
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        c.step(-1)
      } else if (e.key === 'Escape') {
        c.leave()
      } else if (e.key === 'Enter' && focused !== null && t?.tagName !== 'A' && t?.tagName !== 'BUTTON') {
        c.openFocused()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focused, leaving])

  const focusedItem = focused !== null ? list[focused] : null
  const shownItem = list[focused ?? current]
  const shown = focused ?? current
  const num = (i: number) => String(i + 1).padStart(2, '0')

  return (
    <section
      data-gallery-home
      aria-label="展厅"
      className="fixed inset-0 z-30 select-none overflow-hidden bg-paper"
    >
      {/* 3D 画布 */}
      <div
        ref={stageRef}
        className="absolute inset-0 cursor-grab touch-none data-[grabbing=true]:cursor-grabbing data-[over=art]:cursor-pointer"
      />

      {/* 无 WebGL 时：可横向滑动的展墙 */}
      {mode === 'flat' ? <FlatWall items={list} initial={startFocus} onOpen={open} /> : null}

      <div aria-hidden className="gallery-scrim" />

      {/* 入场帷幕 */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 bg-paper transition-opacity duration-[900ms] ease-out ${
          ready && !leaving ? 'opacity-0' : 'opacity-100'
        } ${leaving ? 'duration-500' : ''}`}
      />

      {/* 3D 还在布置时的提示：稍等片刻才出现，加载快时根本看不到 */}
      {mode !== 'flat' ? (
        <div aria-hidden className={`gallery-loader ${ready ? 'is-done' : ''}`}>
          <span>展厅布置中</span>
          <i />
        </div>
      ) : null}

      {flyer ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={flyer.src}
          alt=""
          className="gallery-flyer"
          style={{
            left: flyer.rect.left,
            top: flyer.rect.top,
            width: flyer.rect.width,
            height: flyer.rect.height,
            viewTransitionName: 'art',
          }}
        />
      ) : null}

      {/* 界面层 */}
      <div className={`gallery-ui pointer-events-none absolute inset-0 z-10 ${ready ? 'is-ready' : ''}`}>
        {mode === '3d' ? (
          <p className="gallery-hint rise" style={{ ['--step' as string]: 6 }} aria-hidden>
            {focusedItem ? (
              <>
                <span>{isTouch ? '再点一下展品，查看详情' : '再次点击展品，查看详情'}</span>
                <span>点击空白处后退</span>
              </>
            ) : (
              <>
                <span>{isTouch ? '左右滑动漫步' : '滚动或拖动漫步'}</span>
                <span>点击展品走近</span>
              </>
            )}
          </p>
        ) : null}

        <div className="gallery-caption" aria-live="polite">
          {focusedItem ? (
            <div key={`focus-${focused}`}>
              <p className="gallery-kicker">
                <span className="mask">
                  <span>
                    <b className="gallery-num">{num(focused ?? 0)}</b>
                    <span className={`gallery-kind gallery-kind-${focusedItem.kind}`}>{kindLabel[focusedItem.kind]}</span>
                    {focusedItem.category ? <span className="gallery-cat">{focusedItem.category}</span> : null}
                  </span>
                </span>
              </p>
              <h2 className="gallery-focus-title">
                <span className="mask">
                  <span style={{ ['--step' as string]: 1 }}>{focusedItem.title}</span>
                </span>
              </h2>
              {focusedItem.meta ? (
                <p
                  className={`gallery-client rise ${focusedItem.kind === 'product' ? 'is-price' : ''}`}
                  style={{ ['--step' as string]: 2 }}
                >
                  {focusedItem.meta}
                </p>
              ) : null}
              {focusedItem.subtitle ? (
                <p className="gallery-lede rise" style={{ ['--step' as string]: 3 }}>
                  {focusedItem.subtitle}
                </p>
              ) : null}
              <div className="gallery-actions rise" style={{ ['--step' as string]: 4 }}>
                <button
                  type="button"
                  className="gallery-btn pointer-events-auto"
                  onClick={() => controlRef.current?.openFocused()}
                >
                  {kindAction[focusedItem.kind]}
                  <ArrowRight width={16} height={16} />
                </button>
                <button
                  type="button"
                  className="gallery-link pointer-events-auto"
                  onClick={() => controlRef.current?.leave()}
                >
                  返回漫步
                  {isTouch ? null : <kbd>Esc</kbd>}
                </button>
              </div>
            </div>
          ) : (
            <div key="intro">
              <p className="gallery-kicker">
                <span className="mask">
                  <span style={{ ['--step' as string]: 1 }}>{kicker}</span>
                </span>
              </p>
              <h1 className="gallery-title">
                <span className="mask">
                  <span style={{ ['--step' as string]: 2 }}>{title}</span>
                </span>
              </h1>
              {intro ? (
                // 首屏最大的一段文字：首帧就可见（只做轻微位移），否则会推迟 LCP
                <p className="gallery-lede nudge">{intro}</p>
              ) : null}
              <div className="gallery-actions rise" style={{ ['--step' as string]: 5 }}>
                {actions.map((a, i) =>
                  i === 0 ? (
                    <Link key={a.href} href={a.href} className="gallery-btn pointer-events-auto">
                      {a.label}
                      <ArrowRight width={16} height={16} />
                    </Link>
                  ) : (
                    <Link key={a.href} href={a.href} className="gallery-link pointer-events-auto">
                      {a.label}
                    </Link>
                  ),
                )}
              </div>
            </div>
          )}
        </div>

        <div className="gallery-dock rise" style={{ ['--step' as string]: 5 }}>
          {list.length ? (
            <div className="gallery-now" aria-hidden>
              <span className="gallery-count">
                <b>{num(shown)}</b>/ {num(list.length - 1)}
                {titleEn ? <span className="ml-auto text-[11px] tracking-[0.24em] uppercase">{titleEn}</span> : null}
              </span>
              <span className="gallery-now-title">
                {shownItem ? <em className={`gallery-kind gallery-kind-${shownItem.kind}`}>{kindLabel[shownItem.kind]}</em> : null}
                {shownItem?.title}
              </span>
              <span className="gallery-progress">
                <i style={{ transform: `scaleX(${(shown + 1) / list.length})` }} />
              </span>
            </div>
          ) : null}
          {mode === '3d' ? (
            <div className="gallery-arrows pointer-events-auto" role="group" aria-label="在展厅中移动">
              <button type="button" className="gallery-arrow" aria-label="上一个" onClick={() => controlRef.current?.step(-1)}>
                <ArrowLeft width={18} height={18} />
              </button>
              <button type="button" className="gallery-arrow" aria-label="下一个" onClick={() => controlRef.current?.step(1)}>
                <ArrowRight width={18} height={18} />
              </button>
            </div>
          ) : null}
          <div className="gallery-switch pointer-events-auto" role="group" aria-label="浏览方式">
            <span aria-current="true">展厅</span>
            <Link href={listHref}>列表</Link>
          </div>
        </div>
      </div>

      {/* 鼠标停在已走近的作品上时的提示 */}
      <div
        aria-hidden
        className={`pointer-events-none fixed z-40 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ink px-4 py-2 text-xs tracking-[0.2em] text-paper transition-opacity duration-150 ${
          pill ? 'opacity-100' : 'opacity-0'
        }`}
        style={pill ? { left: pill.x, top: pill.y } : undefined}
      >
        {focusedItem ? kindAction[focusedItem.kind] : '查看详情'}
      </div>

      {/* 给读屏软件与搜索引擎的展品清单 */}
      <ul className="sr-only">
        {list.map((w) => (
          <li key={w.key}>
            <Link href={w.href}>
              {kindLabel[w.kind]}：{w.title}
              {w.subtitle ? `。${w.subtitle}` : ''}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** 不支持 WebGL 时的展墙：同样的边框样式，横向滑动浏览 */
function FlatWall({
  items,
  initial,
  onOpen,
}: {
  items: GalleryItem[]
  initial?: number
  onOpen: (i: number, rect?: DOMRect) => void
}) {
  const rowRef = useRef<HTMLUListElement>(null)
  useEffect(() => {
    if (initial === undefined) return
    const li = rowRef.current?.children[initial] as HTMLElement | undefined
    li?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [initial])
  return (
    <div className="flat-wall absolute inset-0">
      <ul
        ref={rowRef}
        className="snap-row h-full w-full items-start gap-[12vw] px-[18vw] pt-[14dvh] md:gap-[8vw] md:px-[30vw] md:pt-[13dvh]"
        // 鼠标滚轮也能横向浏览
        onWheel={(e) => {
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY
        }}
      >
        {items.map((w, i) => (
          <li key={w.key} className="!flex-[0_0_auto] snap-center">
            <button
              type="button"
              onClick={(e) => onOpen(i, e.currentTarget.querySelector('img')?.getBoundingClientRect())}
              className="group block text-left"
            >
              <span className={`flat-frame flat-frame-${w.frame}${w.kind === 'set' ? ' is-set' : ''}`}>
                {w.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={w.image.src}
                    srcSet={imageSrcSet(w.image)}
                    sizes={firstImageSizes}
                    crossOrigin="anonymous"
                    alt={w.title}
                    loading={i < 3 || i === initial ? 'eager' : 'lazy'}
                    fetchPriority={i === (initial ?? 0) ? 'high' : undefined}
                    className="block h-[24dvh] w-auto max-w-[60vw] object-cover md:h-[30dvh]"
                    style={{ aspectRatio: `${w.image.width} / ${w.image.height}` }}
                  />
                ) : (
                  <span className="block h-[24dvh] w-[19dvh] bg-paper-deep md:h-[30dvh] md:w-[24dvh]" />
                )}
              </span>
              <span className="mt-6 flex items-center gap-3 text-xs tracking-[0.2em] text-clay-deep">
                {kindLabel[w.kind]}
                {w.category ? <span className="text-muted">{w.category}</span> : null}
              </span>
              <span className="mt-1 block font-serif text-lg">{w.title}</span>
              {w.meta ? <span className="block text-sm text-muted">{w.meta}</span> : null}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
