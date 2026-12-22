import type { Metadata } from 'next'
import Link from 'next/link'
import { BackLink, GalleryLink } from '@/components/NavOrigin'
import { notFound } from 'next/navigation'
import { ConsultCard } from '@/components/ConsultCard'
import { ArrowRight } from '@/components/Icons'
import { CmsImage } from '@/components/CmsImage'
import { PageFont } from '@/components/PageFont'
import { Phrase } from '@/components/Phrase'
import { RichTextBlock } from '@/components/RichText'
import { neighbours } from '@/components/PrevNext'
import { SectionHeading } from '@/components/SectionHeading'
import { WorkGallery } from '@/components/WorkGallery'
import { WorkCard, workGalleryHref } from '@/components/WorkCard'
import { richTextSerifText } from '@/lib/brandFont'
import { categoryLabel } from '@/lib/categories'
import { caseSetCover, getCaseSets, getWorkBySlug, getWorks, mediaList, publishedWorks } from '@/lib/payload'
import { specList } from '@/lib/specs'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const works = await getWorks()
  return works.filter((w) => w.slug).map((w) => ({ slug: w.slug! }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const work = await getWorkBySlug(decodeURIComponent(slug))
  if (!work) return {}
  const cover = mediaList(work.images)[0]
  return {
    title: work.title,
    description: work.tagline ?? undefined,
    alternates: { canonical: `/works/${work.slug}` },
    openGraph: { title: work.title, description: work.tagline ?? undefined, images: cover?.url ? [cover.url] : undefined },
  }
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params
  const [work, all, sets] = await Promise.all([getWorkBySlug(decodeURIComponent(slug)), getWorks(), getCaseSets()])
  if (!work) notFound()

  const images = mediaList(work.images)
  const { index: idx } = neighbours(all, work)
  // 更多案例：同分类的排在前面，凑满 3 个
  const others = all.filter((w) => w.id !== work.id)
  const more = [...others.filter((w) => w.category === work.category), ...others.filter((w) => w.category !== work.category)].slice(0, 3)
  // 图少时让图片列跟随滚动，避免左侧大片空白
  const stickyImages = images.length <= 2
  // 收录了这个案例的案例集
  const inSets = sets.filter((set) => publishedWorks(set.works).some((w) => w.id === work.id))
  const specs = specList(work, [
    { label: '客户', value: work.client },
    { label: '分类', value: categoryLabel(work.category) },
  ])

  const serifText = [
    work.title,
    ...more.map((w) => w.title),
    '有类似的需求？收录于更多案例',
    ...inSets.map((x) => x.title),
    richTextSerifText(work.description),
  ].join('')
  return (
    <PageFont text={serifText}>
    <article className="container-page pt-6 md:pt-12">
      <div className="mb-6 flex items-center justify-between gap-4 md:mb-10">
        <BackLink fallbackHref="/works/list" fallbackLabel="全部案例" />
        <GalleryLink href={workGalleryHref(work.slug)} />
      </div>

      <div className="grid gap-10 md:grid-cols-12 md:items-start md:gap-12 lg:gap-20">
        <div className={`md:col-span-7 ${stickyImages ? 'md:sticky md:top-28' : ''}`}>
          <WorkGallery images={images} title={work.title} />
        </div>

        <div className="md:col-span-5">
          <div className={stickyImages ? '' : 'md:sticky md:top-28'}>
            <div className="intro">
              <p className="eyebrow" style={{ ['--i' as string]: 0 }}>
                No. {String(idx + 1).padStart(2, '0')}
                {work.category ? ` · ${categoryLabel(work.category)}` : ''}
              </p>
              <h1 className="mt-2 text-title" style={{ ['--i' as string]: 1 }}>
                <Phrase text={work.title} />
              </h1>
              {work.tagline ? (
                <p className="mt-4 text-[1.0625rem] leading-8 text-ink-soft" style={{ ['--i' as string]: 2 }}>
                  {work.tagline}
                </p>
              ) : null}
            </div>

            {specs.length ? (
              <dl className="mt-10 border-t border-line">
                {specs.map((s) => (
                  <div key={s.label} className="grid grid-cols-[5rem_1fr] gap-4 border-b border-line py-3.5 text-[0.9375rem]">
                    <dt className="text-muted">{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {work.description ? <RichTextBlock data={work.description} className="mt-10" /> : null}

            {inSets.length ? (
              <div className="mt-10">
                <p className="text-xs tracking-[0.2em] text-muted">收录于</p>
                <ul className="mt-3 space-y-2">
                  {inSets.map((x) => (
                    <li key={x.id}>
                      <Link
                        href={`/collections/${x.slug}`}
                        data-art
                        className="group flex items-center gap-4 rounded-[4px] border border-line bg-card p-2.5 pr-4 transition-colors hover:border-line-strong"
                      >
                        <span data-art-src className="relative aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-[2px] bg-paper-deep">
                          <CmsImage media={caseSetCover(x)} sizes="64px" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-serif text-[1.0625rem]">{x.title}</span>
                          <span className="block text-xs text-muted">
                            案例集 · {publishedWorks(x.works).length} 个案例
                          </span>
                        </span>
                        <ArrowRight width={16} height={16} className="shrink-0 text-muted transition-transform duration-500 group-hover:translate-x-1" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-10">
              <ConsultCard
                subject={`案例：${work.title}`}
                title="有类似的需求？"
                body="把场景、人数、预算和时间告诉我们，先给你一版初步方案。"
                cta="预约咨询"
              />
            </div>
          </div>
        </div>
      </div>

      {more.length ? (
        <section className="mt-24 border-t border-line pt-10 md:mt-32 md:pt-14">
          <SectionHeading eyebrow="More cases" title="更多案例" href="/works/list" linkLabel="全部案例" />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8">
            {more.map((w, i) => (
              <li key={w.id} className={i === 2 ? 'max-md:hidden' : ''}>
                <WorkCard work={w} index={i} sizes="(min-width: 768px) 30vw, 50vw" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
    </PageFont>
  )
}
