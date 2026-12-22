import type { Metadata } from 'next'
import { BackLink } from '@/components/NavOrigin'
import { notFound } from 'next/navigation'
import { ConsultCard } from '@/components/ConsultCard'
import { PageFont } from '@/components/PageFont'
import { Phrase } from '@/components/Phrase'
import { PrevNext, neighbours } from '@/components/PrevNext'
import { RichTextBlock } from '@/components/RichText'
import { SectionHeading } from '@/components/SectionHeading'
import { WorkCard } from '@/components/WorkCard'
import { WorkGallery } from '@/components/WorkGallery'
import { richTextSerifText } from '@/lib/brandFont'
import { materialKindLabel } from '@/lib/categories'
import { getMaterialBySlug, getMaterials, mediaList, publishedWorks } from '@/lib/payload'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const materials = await getMaterials()
  return materials.filter((m) => m.slug).map((m) => ({ slug: m.slug! }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const material = await getMaterialBySlug(decodeURIComponent(slug))
  if (!material) return {}
  const cover = mediaList(material.images)[0]
  return {
    title: material.title,
    description: material.tagline ?? undefined,
    alternates: { canonical: `/materials/${material.slug}` },
    openGraph: { title: material.title, description: material.tagline ?? undefined, images: cover?.url ? [cover.url] : undefined },
  }
}

export default async function MaterialPage({ params }: Props) {
  const { slug } = await params
  const [material, all] = await Promise.all([getMaterialBySlug(decodeURIComponent(slug)), getMaterials()])
  if (!material) notFound()

  const images = mediaList(material.images)
  const { index, prev, next } = neighbours(all, material)
  const kind = materialKindLabel(material.kind)
  const used = publishedWorks(material.relatedWorks)

  const serifText = [
    material.title,
    prev?.title,
    next?.title,
    '用过这个素材的案例想把这个素材做到你的礼品上？',
    ...used.map((w) => w.title),
    richTextSerifText(material.description),
  ].join('')
  return (
    <PageFont text={serifText}>
      <article className="container-page pt-6 md:pt-12">
        <BackLink fallbackHref="/materials" fallbackLabel="全部素材" className="mb-6 md:mb-10" />

        <div className="grid gap-10 md:grid-cols-12 md:gap-12 lg:gap-20">
          <div className="md:col-span-7">
            <WorkGallery images={images} title={material.title} />
          </div>

          <div className="md:col-span-5">
            <div className="md:sticky md:top-28">
              <div className="intro">
                <p className="eyebrow" style={{ ['--i' as string]: 0 }}>
                  Material · No. {String(index + 1).padStart(2, '0')}
                </p>
                <h1 className="mt-2 text-title" style={{ ['--i' as string]: 1 }}>
                  <Phrase text={material.title} />
                </h1>
                {kind ? (
                  <p className="mt-4" style={{ ['--i' as string]: 2 }}>
                    <span className="tag">{kind}</span>
                  </p>
                ) : null}
                {material.tagline ? (
                  <p className="mt-4 text-[1.0625rem] leading-8 text-ink-soft" style={{ ['--i' as string]: 3 }}>
                    {material.tagline}
                  </p>
                ) : null}
              </div>

              {material.applications?.length ? (
                <div className="mt-10 border-t border-line pt-5">
                  <p className="text-sm text-muted">可应用品类</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {material.applications.map((a) => (
                      <li key={a} className="chip">
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {material.description ? <RichTextBlock data={material.description} className="mt-10" /> : null}

              <div className="mt-10">
                <ConsultCard
                  subject={`定制素材：${material.title}`}
                  title="想把这个素材做到你的礼品上？"
                  body="告诉我们用途、数量和时间，设计师会根据素材给出适配的品类和打样方案。"
                  cta="用这个素材定制"
                />
              </div>
            </div>
          </div>
        </div>

        {used.length ? (
          <section className="mt-24 md:mt-36">
            <SectionHeading eyebrow="Applied in" title="用过这个素材的案例" />
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8">
              {used.map((w, i) => (
                <WorkCard key={w.id} work={w} index={i} sizes="(min-width: 768px) 30vw, 50vw" />
              ))}
            </div>
          </section>
        ) : null}

        <PrevNext base="/materials" prev={prev} next={next} label="其他素材" />
      </article>
    </PageFont>
  )
}
