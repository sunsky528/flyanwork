import type { Metadata } from 'next'
import { BackLink } from '@/components/NavOrigin'
import { notFound } from 'next/navigation'
import { CaseSetCard } from '@/components/Cards'
import { CmsImage } from '@/components/CmsImage'
import { ConsultCard } from '@/components/ConsultCard'
import { PageFont } from '@/components/PageFont'
import { Phrase } from '@/components/Phrase'
import { RichTextBlock } from '@/components/RichText'
import { SectionHeading } from '@/components/SectionHeading'
import { WorkCard } from '@/components/WorkCard'
import { richTextSerifText } from '@/lib/brandFont'
import { caseSetCover, getCaseSetBySlug, getCaseSets, publishedWorks } from '@/lib/payload'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const sets = await getCaseSets()
  return sets.filter((s) => s.slug).map((s) => ({ slug: s.slug! }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const set = await getCaseSetBySlug(decodeURIComponent(slug))
  if (!set) return {}
  const cover = caseSetCover(set)
  return {
    title: set.title,
    description: set.tagline ?? undefined,
    alternates: { canonical: `/collections/${set.slug}` },
    openGraph: { title: set.title, description: set.tagline ?? undefined, images: cover?.url ? [cover.url] : undefined },
  }
}

export default async function CaseSetPage({ params }: Props) {
  const { slug } = await params
  const [set, all] = await Promise.all([getCaseSetBySlug(decodeURIComponent(slug)), getCaseSets()])
  if (!set) notFound()

  const works = publishedWorks(set.works)
  const others = all.filter((s) => s.id !== set.id)
  const serifText = [
    set.title,
    '收录的案例其他案例集有类似的需求？',
    ...works.map((w) => w.title),
    ...others.map((s) => s.title),
    richTextSerifText(set.description),
  ].join('')

  return (
    <PageFont text={serifText}>
      <article>
        <header className="container-page pt-6 md:pt-12">
          <BackLink fallbackHref="/works/list" fallbackLabel="全部案例" className="mb-8 md:mb-12" />
          <div className="intro grid gap-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <p className="eyebrow" style={{ ['--i' as string]: 0 }}>
                Collection · {String(works.length).padStart(2, '0')} cases
              </p>
              <h1 className="mt-3 text-display" style={{ ['--i' as string]: 1 }}>
                <Phrase text={set.title} />
              </h1>
            </div>
            {set.tagline ? (
              <p className="text-[1.0625rem] leading-8 text-ink-soft md:col-span-4" style={{ ['--i' as string]: 2 }}>
                {set.tagline}
              </p>
            ) : null}
          </div>
        </header>

        <figure className="container-page mt-10 md:mt-16">
          <div data-art-target className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-paper-deep md:aspect-[2/1]">
            <CmsImage media={caseSetCover(set)} sizes="(min-width: 1312px) 1216px, 100vw" priority />
          </div>
        </figure>

        <div className="container-page mt-14 grid gap-12 md:mt-24 md:grid-cols-12">
          <div className="md:col-span-7">
            {set.description ? <RichTextBlock data={set.description} /> : null}
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <ConsultCard
              subject={`案例集：${set.title}`}
              title="有类似的需求？"
              body="把场景、人数、预算和时间告诉我们，先给你一版初步方案。"
              cta="预约咨询"
            />
          </div>
        </div>

        <section className="container-page mt-24 md:mt-32">
          <SectionHeading eyebrow={`Cases · ${String(works.length).padStart(2, '0')}`} title="收录的案例" />
          <ol className={`grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-8 md:gap-y-16 ${works.length === 2 ? '' : 'md:grid-cols-3'}`}>
            {works.map((w, i) => (
              <li key={w.id}>
                <WorkCard work={w} index={i} sizes={works.length === 2 ? '50vw' : '(min-width: 768px) 30vw, 50vw'} />
              </li>
            ))}
          </ol>
        </section>

        {others.length ? (
          <section className="container-page mt-24 md:mt-36">
            <div className="border-t border-line pt-16">
              <SectionHeading eyebrow="More collections" title="其他案例集" href="/works/list" linkLabel="全部案例" />
              <div className={`grid gap-12 md:gap-8 ${others.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
                {others.slice(0, 3).map((s) => (
                  <CaseSetCard key={s.id} set={s} sizes={others.length === 2 ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 30vw, 100vw'} />
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </article>
    </PageFont>
  )
}
