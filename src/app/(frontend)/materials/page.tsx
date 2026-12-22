import type { Metadata } from 'next'
import { MaterialCard } from '@/components/Cards'
import { PageFont } from '@/components/PageFont'
import { ProductTabs } from '@/components/ProductTabs'
import { PageIntro } from '@/components/SectionHeading'
import { getMaterials, getProducts } from '@/lib/payload'

export const metadata: Metadata = {
  title: '定制素材',
  description: '飞然原创定制素材：插画、纹样、IP 形象与地标手绘，可应用到笔记本、帆布袋、徽章等礼品上。',
  alternates: { canonical: '/materials' },
}

export default async function MaterialsPage() {
  const [products, materials] = await Promise.all([getProducts(), getMaterials()])
  return (
    <PageFont text={'产品商品定制素材' + materials.map((m) => m.title).join('')}>
      <PageIntro eyebrow="Products" title="产品">
        现货商品可以直接在微店选购；定制素材可以用到你的礼品上，做成专属的一套。
      </PageIntro>
      <ProductTabs active="materials" counts={{ products: products.length, materials: materials.length }} />
      <section className="container-page pt-12 md:pt-20">
        {materials.length ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8 md:gap-y-16">
            {materials.map((m, i) => (
              <li key={m.id}>
                <MaterialCard material={m} index={i} sizes="(min-width: 768px) 24vw, 40vw" priority={i < 3} headingLevel="h2" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-20 text-center text-muted">素材正在整理中，敬请期待。</p>
        )}
      </section>
    </PageFont>
  )
}
