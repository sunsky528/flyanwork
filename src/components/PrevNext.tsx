import Link from 'next/link'
import { ArrowLeft, ArrowRight } from './Icons'
import { Words } from './Phrase'

type Item = { slug?: string | null; title: string } | null

/** 详情页底部：上一个 / 下一个 */
export function PrevNext({ base, prev, next, label }: { base: string; prev: Item; next: Item; label: string }) {
  if (!prev && !next) return null
  return (
    <nav className={`mt-24 grid border-t border-line md:mt-36 ${prev && next ? 'grid-cols-2' : ''}`} aria-label={label}>
      {prev ? (
        <div className={`py-8 pr-4 ${next ? 'border-r border-line' : ''}`}>
          <Link href={`${base}/${prev.slug}`} className="group block">
            <span className="flex items-center gap-2 text-xs tracking-[0.15em] text-muted">
              <ArrowLeft width={14} height={14} /> 上一个
            </span>
            <span className="mt-2 block font-serif text-lg transition-colors group-hover:text-clay-deep md:text-2xl">
              <Words text={prev.title} />
            </span>
          </Link>
        </div>
      ) : null}
      {next ? (
        <div className="py-8 pl-4 text-right">
          <Link href={`${base}/${next.slug}`} className="group block">
            <span className="flex items-center justify-end gap-2 text-xs tracking-[0.15em] text-muted">
              下一个 <ArrowRight width={14} height={14} />
            </span>
            <span className="mt-2 block font-serif text-lg transition-colors group-hover:text-clay-deep md:text-2xl">
              <Words text={next.title} />
            </span>
          </Link>
        </div>
      ) : null}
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
