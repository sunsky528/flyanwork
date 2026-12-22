import type { Metadata } from 'next'
import Link from 'next/link'
import { CmsImage } from '@/components/CmsImage'
import { PageFont } from '@/components/PageFont'
import { Phrase, Words } from '@/components/Phrase'
import { PageIntro } from '@/components/SectionHeading'
import { asMedia, formatDate, getPosts } from '@/lib/payload'

export const metadata: Metadata = {
  title: '文章',
  description: '飞然的项目方法、交付标准与展厅故事。',
  alternates: { canonical: '/journal' },
}

export default async function JournalPage() {
  const posts = await getPosts()
  const [lead, ...rest] = posts
  const leadCover = asMedia(lead?.coverImage)

  return (
    <PageFont text={'文章' + posts.map((p) => p.title).join('')}>
      <PageIntro eyebrow="Journal" title="文章">
        项目方法、交付标准与展厅里的故事。
      </PageIntro>

      <section className="container-page">
        {!lead ? <p className="py-20 text-center text-muted">第一篇文章正在写。</p> : null}

        {lead ? (
          <Link href={`/journal/${lead.slug}`} className="group grid gap-8 border-t border-line pt-10 md:grid-cols-12 md:gap-10 md:pt-14" data-reveal>
            {leadCover ? (
              <div className="img-zoom relative aspect-[3/2] overflow-hidden rounded-[6px] bg-paper-deep md:col-span-7">
                <CmsImage media={leadCover} sizes="(min-width: 768px) 55vw, 100vw" priority />
              </div>
            ) : null}
            <div className={`flex flex-col justify-center ${leadCover ? 'md:col-span-5' : 'md:col-span-8'}`}>
              <p className="label">最新</p>
              <h2 className="mt-4 text-title transition-colors group-hover:text-clay-deep"><Phrase text={lead.title} /></h2>
              {lead.excerpt ? <p className="mt-5 leading-8 text-ink-soft">{lead.excerpt}</p> : null}
              <time className="mt-6 font-latin-only text-sm text-muted" dateTime={lead.publishedAt ?? undefined}>
                {formatDate(lead.publishedAt)}
              </time>
            </div>
          </Link>
        ) : null}

        {rest.length ? (
          <ul className="mt-16 border-t border-line md:mt-24">
            {rest.map((p) => {
              const cover = asMedia(p.coverImage)
              return (
                <li key={p.id} data-reveal>
                  <Link
                    href={`/journal/${p.slug}`}
                    className="group grid grid-cols-[1fr_6rem] items-center gap-5 border-b border-line py-8 sm:grid-cols-[7rem_1fr_9rem] md:gap-10 md:py-10"
                  >
                    <time
                      className="font-latin-only text-sm text-muted max-sm:col-span-2 max-sm:row-start-1"
                      dateTime={p.publishedAt ?? undefined}
                    >
                      {formatDate(p.publishedAt)}
                    </time>
                    <div className="max-sm:row-start-2">
                      <h3 className="font-serif text-xl leading-snug transition-colors group-hover:text-clay-deep md:text-2xl">
                        <Words text={p.title} />
                      </h3>
                      {p.excerpt ? (
                        <p className="mt-2 line-clamp-2 text-[0.9375rem] leading-7 text-muted">{p.excerpt}</p>
                      ) : null}
                    </div>
                    <div className="img-zoom relative aspect-[4/3] overflow-hidden rounded-[4px] bg-paper-deep max-sm:row-start-2">
                      {cover ? <CmsImage media={cover} sizes="(min-width: 640px) 144px, 96px" /> : null}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : null}
      </section>
    </PageFont>
  )
}
