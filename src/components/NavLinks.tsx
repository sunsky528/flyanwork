'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { isActive, navItems } from './nav'

export function NavLinks() {
  const pathname = usePathname()
  return (
    <ul className="flex items-center gap-9">
      {navItems.map((item) => {
        const active = isActive(item, pathname)
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className="link-line text-[0.9375rem] tracking-[0.12em] text-ink-soft transition-colors hover:text-ink aria-[current=page]:text-ink"
            >
              {item.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
