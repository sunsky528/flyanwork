import type { Metadata } from 'next'
import Link from 'next/link'
import { CmsImage } from '@/components/CmsImage'
import { ArrowRight, ArrowUpRight } from '@/components/Icons'
import { PageFont } from '@/components/PageFont'
import { SectionHeading } from '@/components/SectionHeading'
import { WeidianCard } from '@/components/WeidianCard'
import { Phrase } from '@/components/Phrase'
import { asMedia, formatDate, getPosts, getServices, getSettings, getWorks } from '@/lib/payload'

export const metadata: Metadata = {
  title: '关于',
  description: '关于飞然：全链路文创礼品定制，从策划到交付。',
  alternates: { canonical: '/about' },
}

export default async function AboutPage() {
  const settings = await getSettings()
  const [works, services, posts] = await Promise.all([
    getWorks(1),
    getServices(),
    getPosts(3),
  ])
  const hero = asMedia(settings.heroImage) ?? asMedia(works[0]?.images?.[0])
  const storyImage = asMedia(settings.storyImage)
  const storyParas = (settings.storyBody ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  const weidianExternal = Boolean(settings.weidianUrl)

  const serifText = [
    settings.tagline,
    settings.storyTitle,
    '四项能力，连接创意、工艺和交付。文章',
    ...services.map((s) => s.title),
    ...posts.map((p) => p.title),
  ].join('')
  return (
    <PageFont text={serifText}>
      {/* ───── 第一屏 ───── */}
      <section className="container-page grid items-center gap-10 pb-16 pt-10 md:grid-cols-12 md:gap-8 md:pb-28 md:pt-16">
        <div className="intro md:col-span-6 lg:col-span-6">
          <p className="label" style={{ ['--i' as string]: 0 }}>
            {settings.brandName}
            {settings.brandNameEn ? <span className="ml-3 tracking-[0.12em]">{settings.brandNameEn.toUpperCase()}</span> : null}
          </p>
          <h1 className="mt-6 text-[clamp(1.85rem,0.9rem+2.6vw,3.25rem)] leading-[1.3]" style={{ ['--i' as string]: 1 }}>
            <Phrase text={settings.tagline} />
          </h1>
          <div className="mt-10 flex flex-wrap gap-3 max-md:hidden" style={{ ['--i' as string]: 2 }}>
            <Link href="/" className="btn btn-primary">
              走进展厅 <ArrowRight width={16} height={16} />
            </Link>
            <a
              href={settings.weidianUrl || '/contact#weidian'}
              {...(weidianExternal ? { target: '_blank', rel: 'noopener' } : {})}
              className="btn btn-ghost"
            >
              微店选购
            </a>
          </div>
        </div>

        <figure className="max-md:-mx-5 md:col-span-6">
          <div className="relative aspect-[4/5] overflow-hidden bg-paper-deep sm:aspect-[5/4] md:aspect-[6/7] md:rounded-[6px] lg:aspect-[5/5]">
            <CmsImage media={hero} sizes="(min-width: 768px) 50vw, 100vw" priority quality={75} />
          </div>
          {hero?.alt ? (
            <figcaption className="mt-3 flex items-center gap-3 text-xs tracking-wider text-muted max-md:px-5">
              <span className="h-px w-6 bg-line-strong" />
              {hero.alt}
            </figcaption>
          ) : null}
        </figure>

        <div className="flex gap-3 md:hidden">
          <Link href="/" className="btn btn-primary flex-1">
            走进展厅
          </Link>
          <a
            href={settings.weidianUrl || '/contact#weidian'}
            {...(weidianExternal ? { target: '_blank', rel: 'noopener' } : {})}
            className="btn btn-ghost flex-1"
          >
            微店选购
          </a>
        </div>
      </section>

      {/* ───── 品牌故事 ───── */}
      {storyParas.length ? (
        <section className="my-12 bg-paper-deep/70 py-20 md:my-20 md:py-32">
          <div className="container-page grid items-center gap-12 md:grid-cols-12 md:gap-8">
            {storyImage ? (
              <div className="md:col-span-5" data-reveal>
                <div className="relative aspect-[3/4] overflow-hidden rounded-[6px] bg-paper">
                  <CmsImage media={storyImage} sizes="(min-width: 768px) 40vw, 100vw" />
                </div>
              </div>
            ) : null}
            <div className={storyImage ? 'md:col-span-6 md:col-start-7' : 'md:col-span-8 md:col-start-3'}>
              <p className="eyebrow" data-reveal>Our Story</p>
              <h2 className="mt-3 text-title" data-reveal>
                <Phrase text={settings.storyTitle} />
              </h2>
              <div className="mt-8 space-y-5 text-[1.0625rem] leading-[2] text-ink-soft">
                {storyParas.map((p, i) => (
                  <p key={i} data-reveal>
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ───── 服务 ───── */}
      {services.length ? (
        <section className="container-page py-16 md:py-24">
          <SectionHeading eyebrow="Services" title="四项能力，连接创意、工艺和交付。" href="/services" linkLabel="服务详情" />
          <ol className="border-t border-line">
            {services.map((s, i) => (
              <li key={s.id} data-reveal>
                <Link
                  href={`/services#${s.id}`}
                  className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 border-b border-line py-7 md:grid-cols-[5rem_1fr_1.4fr_auto] md:py-9"
                >
                  <span className="font-latin-only text-sm text-muted">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="font-serif text-xl transition-colors group-hover:text-clay-deep md:text-2xl">{s.title}</h3>
                  <p className="col-start-2 mt-2 text-[0.9375rem] leading-7 text-muted md:col-start-3 md:mt-0">{s.summary}</p>
                  <ArrowUpRight
                    width={20}
                    height={20}
                    className="row-start-1 text-muted transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink max-md:col-start-3 md:col-start-4"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* ───── 文章 ───── */}
      {posts.length ? (
        <section className="container-page py-16 md:py-24">
          <SectionHeading eyebrow="Journal" title="文章" href="/journal" linkLabel="全部文章" />
          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            {posts.map((p, i) => {
              const cover = asMedia(p.coverImage)
              return (
                <Link key={p.id} href={`/journal/${p.slug}`} className="group block" data-reveal style={{ ['--i' as string]: i }}>
                  {cover ? (
                    <div className="img-zoom relative mb-5 aspect-[3/2] overflow-hidden rounded-[6px] bg-paper-deep">
                      <CmsImage media={cover} sizes="(min-width: 768px) 30vw, 100vw" />
                    </div>
                  ) : null}
                  <time className="font-latin-only text-sm text-muted" dateTime={p.publishedAt ?? undefined}>
                    {formatDate(p.publishedAt)}
                  </time>
                  <h3 className="mt-2 font-serif text-xl leading-snug transition-colors group-hover:text-clay-deep">{p.title}</h3>
                  {p.excerpt ? <p className="mt-3 line-clamp-2 text-[0.9375rem] leading-7 text-muted">{p.excerpt}</p> : null}
                </Link>
              )
            })}
          </div>
        </section>
      ) : null}

      {/* ───── 微店 ───── */}
      <section id="weidian" className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-3xl" data-reveal>
          <WeidianCard settings={settings} />
        </div>
      </section>
    </PageFont>
  )
}
