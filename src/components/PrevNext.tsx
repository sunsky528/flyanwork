import Link from 'next/link'
import { ArrowLeft, ArrowRight } from './Icons'

type Item = { slug?: string | null; title: string } | null

/** 详情页底部：上一个 / 下一个 */
export function PrevNext({ base, prev, next, label }: { base: string; prev: Item; next: Item; label: string }) {
  if (!prev && !next) return null
  return (
    <nav className="mt-24 grid grid-cols-2 border-t border-line md:mt-36" aria-label={label}>
      <div className="border-r border-line py-8 pr-4">
        {prev ? (
          <Link href={`${base}/${prev.slug}`} className="group block">
            <span className="flex items-center gap-2 text-xs tracking-[0.15em] text-muted">
              <ArrowLeft width={14} height={14} /> 上一个
            </span>
            <span className="mt-2 block font-serif text-lg transition-colors group-hover:text-clay-deep md:text-2xl">
              {prev.title}
            </span>
          </Link>
        ) : null}
      </div>
      <div className="py-8 pl-4 text-right">
        {next ? (
          <Link href={`${base}/${next.slug}`} className="group block">
            <span className="flex items-center justify-end gap-2 text-xs tracking-[0.15em] text-muted">
              下一个 <ArrowRight width={14} height={14} />
            </span>
            <span className="mt-2 block font-serif text-lg transition-colors group-hover:text-clay-deep md:text-2xl">
              {next.title}
            </span>
          </Link>
        ) : null}
      </div>
    </nav>
  )
}

/** 列表中的上一个 / 下一个 */
export function neighbours<T extends { id: number | string }>(all: T[], current: T) {
  const i = all.findIndex((x) => x.id === current.id)
  return {
    index: i,
    prev: i > 0 ? all[i - 1] : null,
    next: i >= 0 && i < all.length - 1 ? all[i + 1] : null,
  }
}
