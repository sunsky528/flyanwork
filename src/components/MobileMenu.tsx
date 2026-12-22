'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Close, Menu } from './Icons'
import { isActive, navItems } from './nav'

/** 移动端：全屏菜单，大字号导航，而不是缩小的桌面导航条 */
export function MobileMenu({ brandName }: { brandName: string }) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const pathname = usePathname()

  useEffect(() => setMounted(true), [])

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button
        type="button"
        className="-mr-2 grid size-11 place-items-center text-ink md:hidden"
        aria-label="打开菜单"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Menu width={26} height={26} />
      </button>

      {/* 渲染到 body：页眉的毛玻璃（backdrop-filter）会把 fixed 子元素困在页眉里 */}
      {mounted ? createPortal(
      <div
        role="dialog"
        aria-modal="true"
        aria-label="网站导航"
        className={`fixed inset-0 z-[70] flex flex-col bg-paper transition-[opacity,visibility] duration-500 md:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        <div className="container-page flex h-16 items-center justify-between">
          <span className="font-serif text-lg tracking-[0.2em]">{brandName}</span>
          <button
            type="button"
            className="-mr-2 grid size-11 place-items-center"
            aria-label="关闭菜单"
            onClick={() => setOpen(false)}
          >
            <Close width={26} height={26} />
          </button>
        </div>
        <nav className="container-page flex flex-1 flex-col justify-center pb-16">
          <ul className="space-y-2">
            {navItems.map((item, i) => {
              const active = isActive(item, pathname)
              return (
                <li
                  key={item.href}
                  className="transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{
                    transitionDelay: open ? `${120 + i * 60}ms` : '0ms',
                    opacity: open ? 1 : 0,
                    transform: open ? 'none' : 'translateY(16px)',
                  }}
                >
                  <Link
                    href={item.href}
                    className="flex items-baseline justify-between border-b border-line py-5"
                  >
                    <span className={`font-serif text-[2rem] ${active ? 'text-clay-deep' : ''}`}>{item.label}</span>
                    <span className="eyebrow">{item.en}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>,
      document.body,
      ) : null}
    </>
  )
}
