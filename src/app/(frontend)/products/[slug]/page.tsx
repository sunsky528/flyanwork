import type { Metadata } from 'next'
import Link from 'next/link'
import { ProductCard } from '@/components/Cards'
import { BackLink } from '@/components/NavOrigin'
import { notFound } from 'next/navigation'
import { ArrowUpRight } from '@/components/Icons'
import { PageFont } from '@/components/PageFont'
import { Phrase } from '@/components/Phrase'
import { RichTextBlock } from '@/components/RichText'
import { SectionHeading } from '@/components/SectionHeading'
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
  const index = all.findIndex((p) => p.id === product.id)
  // 更多商品：从下一件开始循环取，每件商品都有机会被看到
  const more = [...all.slice(index + 1), ...all.slice(0, Math.max(index, 0))].slice(0, 3)
  // 商品只有二维码时不给店铺链接，免得按钮和二维码去的不是同一处
  const buyUrl = product.weidianUrl || (product.qrCode ? null : settings.weidianUrl)
  const buyLabel = product.weidianUrl ? '立即购买' : '前往微店购买'
  const hasQr = Boolean(product.qrCode || settings.weidianQrCode)
  const consultHref = `/contact?subject=${encodeURIComponent(`商品：${product.title}`)}#message`
  const specs = specList(product)

  const serifText = [product.title, product.price, '更多商品', ...more.map((p) => p.title), ...more.map((p) => p.price), richTextSerifText(product.description)].join('')
  return (
    <PageFont text={serifText}>
      <article className="container-page pt-6 md:pt-12">
        <BackLink fallbackHref="/products" fallbackLabel="全部商品" className="mb-6 md:mb-10" />

        <div className="grid gap-10 md:grid-cols-12 md:gap-12 lg:gap-20">
          <div className="md:sticky md:top-28 md:col-span-7 md:self-start">
            <WorkGallery images={images} title={product.title} />
          </div>

          <div className="md:col-span-5">
            <div className="md:sticky md:top-28">
              <div className="intro">
                <p className="eyebrow" style={{ ['--i' as string]: 0 }}>
                  Product · No. {String(index + 1).padStart(2, '0')}
                </p>
                <h1 className="mt-2 text-title" style={{ ['--i' as string]: 1 }}>
                  <Phrase text={product.title} />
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

              {/* 手机上的按钮在底部购买栏 */}
              <div className="mt-8 hidden gap-3 md:flex">
                {buyUrl ? (
                  <a href={buyUrl} target="_blank" rel="noopener" className="btn btn-primary">
                    {buyLabel}
                    <ArrowUpRight width={16} height={16} />
                  </a>
                ) : null}
                <Link href={consultHref} className="btn btn-ghost">
                  批量定制
                </Link>
              </div>

              <div id="buy" className="mt-8 scroll-mt-20 md:mt-6">
                <WeidianCard settings={settings} product={product} compact />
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
            </div>
          </div>
        </div>

        {more.length ? (
          <section className="mt-20 border-t border-line pt-10 md:mt-32 md:pt-14">
            <SectionHeading eyebrow="More products" title="更多商品" href="/products" linkLabel="全部商品" />
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8">
              {more.map((p, i) => (
                <li key={p.id} className={i === 2 ? 'max-md:hidden' : ''}>
                  <ProductCard product={p} index={i} sizes="(min-width: 768px) 30vw, 50vw" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>

      {/* 手机底部购买栏：吸在屏幕底部，滚到页尾时停在页脚上方 */}
      <div className="container-page sticky bottom-0 z-30 mt-12 flex items-center gap-3 border-t border-line bg-paper/95 py-3 backdrop-blur-md md:hidden">
        {product.price ? <p className="price min-w-0 truncate pr-1 text-xl">{product.price}</p> : null}
        <Link href={consultHref} className="btn btn-ghost ml-auto shrink-0 px-4">
          批量定制
        </Link>
        {buyUrl ? (
          <a href={buyUrl} target="_blank" rel="noopener" className="btn btn-primary flex-1 whitespace-nowrap px-4">
            {buyLabel}
          </a>
        ) : hasQr ? (
          <a href="#buy" className="btn btn-primary flex-1 whitespace-nowrap px-4">
            扫码购买
          </a>
        ) : null}
      </div>
    </PageFont>
  )
}
