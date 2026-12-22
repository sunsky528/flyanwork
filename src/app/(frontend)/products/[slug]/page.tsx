import type { Metadata } from 'next'
import Link from 'next/link'
import { BackLink } from '@/components/NavOrigin'
import { notFound } from 'next/navigation'
import { ArrowUpRight } from '@/components/Icons'
import { PageFont } from '@/components/PageFont'
import { PrevNext, neighbours } from '@/components/PrevNext'
import { RichTextBlock } from '@/components/RichText'
import { WeidianCard } from '@/components/WeidianCard'
import { WorkGallery } from '@/components/WorkGallery'
import { richTextSerifText } from '@/lib/brandFont'
import { getProductBySlug, getProducts, getSettings, mediaList } from '@/lib/payload'
import { specList } from '@/lib/specs'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const products = await getProducts()
  return products.filter((p) => p.slug).map((p) => ({ slug: p.slug! }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(decodeURIComponent(slug))
  if (!product) return {}
  const cover = mediaList(product.images)[0]
  return {
    title: product.title,
    description: product.tagline ?? undefined,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { title: product.title, description: product.tagline ?? undefined, images: cover?.url ? [cover.url] : undefined },
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  const [product, settings, all] = await Promise.all([
    getProductBySlug(decodeURIComponent(slug)),
    getSettings(),
    getProducts(),
  ])
  if (!product) notFound()

  const images = mediaList(product.images)
  const { index, prev, next } = neighbours(all, product)
  const buyUrl = product.weidianUrl || settings.weidianUrl
  const specs = specList(product)

  const serifText = [product.title, product.price, prev?.title, next?.title, richTextSerifText(product.description)].join('')
  return (
    <PageFont text={serifText}>
      <article className="container-page pt-6 md:pt-12">
        <BackLink fallbackHref="/products" fallbackLabel="全部商品" className="mb-6 md:mb-10" />

        <div className="grid gap-10 md:grid-cols-12 md:gap-12 lg:gap-20">
          <div className="md:col-span-7">
            <WorkGallery images={images} title={product.title} />
          </div>

          <div className="md:col-span-5">
            <div className="md:sticky md:top-28">
              <div className="intro">
                <p className="eyebrow" style={{ ['--i' as string]: 0 }}>
                  Product · No. {String(index + 1).padStart(2, '0')}
                </p>
                <h1 className="mt-2 text-title" style={{ ['--i' as string]: 1 }}>
                  {product.title}
                </h1>
                {product.price ? (
                  <p className="price price-lg mt-5" style={{ ['--i' as string]: 2 }}>
                    {product.price}
                  </p>
                ) : null}
                {product.tagline ? (
                  <p className="mt-4 text-[1.0625rem] leading-8 text-ink-soft" style={{ ['--i' as string]: 3 }}>
                    {product.tagline}
                  </p>
                ) : null}
              </div>

              <div className="mt-8 flex gap-3">
                {buyUrl ? (
                  <a href={buyUrl} target="_blank" rel="noopener" className="btn btn-primary flex-1 sm:flex-none">
                    前往微店购买
                    <ArrowUpRight width={16} height={16} />
                  </a>
                ) : (
                  <a href="#buy" className="btn btn-primary flex-1 sm:flex-none">
                    扫码购买
                  </a>
                )}
                <Link href={`/contact?subject=${encodeURIComponent(`商品：${product.title}`)}#message`} className="btn btn-ghost">
                  批量定制
                </Link>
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

              {product.description ? <RichTextBlock data={product.description} className="mt-10" /> : null}

              <div id="buy" className="mt-12 scroll-mt-28">
                <WeidianCard settings={settings} url={product.weidianUrl} compact />
              </div>
            </div>
          </div>
        </div>

        <PrevNext base="/products" prev={prev} next={next} label="其他商品" />
      </article>
    </PageFont>
  )
}
