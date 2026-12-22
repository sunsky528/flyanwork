import Link from 'next/link'
import { ArrowRight } from './Icons'
import { Phrase } from './Phrase'

export function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel,
}: {
  eyebrow: string
  title: string
  href?: string
  linkLabel?: string
}) {
  return (
    <div className="mb-10 flex items-end justify-between gap-6 md:mb-14" data-reveal>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-2 text-title"><Phrase text={title} /></h2>
      </div>
      {href ? (
        <Link href={href} className="group flex shrink-0 items-center gap-2 pb-2 text-sm tracking-[0.1em] text-ink-soft hover:text-ink">
          <span className="link-line">{linkLabel}</span>
          <ArrowRight width={16} height={16} className="transition-transform duration-500 group-hover:translate-x-1" />
        </Link>
      ) : null}
    </div>
  )
}

export function PageIntro({
  eyebrow,
  title,
  children,
  aside,
}: {
  eyebrow: string
  title: string
  children?: React.ReactNode
  /** 标题区下方的附加操作（如「展厅 / 列表」切换） */
  aside?: React.ReactNode
}) {
  return (
    <section className="container-page pb-10 pt-10 md:pb-14 md:pt-16">
      <div className="intro max-w-3xl">
        <p className="eyebrow" style={{ ['--i' as string]: 0 }}>{eyebrow}</p>
        <h1 className="mt-3 text-display" style={{ ['--i' as string]: 1 }}>
          <Phrase text={title} />
        </h1>
        {children ? (
          <div className="mt-6 max-w-xl text-[1.0625rem] leading-8 text-ink-soft" style={{ ['--i' as string]: 2 }}>
            {children}
          </div>
        ) : null}
        {aside ? (
          <div className="mt-8" style={{ ['--i' as string]: 3 }}>
            {aside}
          </div>
        ) : null}
      </div>
    </section>
  )
}
