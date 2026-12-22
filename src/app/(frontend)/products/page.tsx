import type { Metadata } from 'next'
import { ProductCard } from '@/components/Cards'
import { PageFont } from '@/components/PageFont'
import { ProductTabs } from '@/components/ProductTabs'
import { PageIntro } from '@/components/SectionHeading'
import { getMaterials, getProducts } from '@/lib/payload'

export const metadata: Metadata = {
  title: '商品',
  description: '飞然文创商品：校园风物、城市纪念、商务礼盒，可直接通过微店选购。',
  alternates: { canonical: '/products' },
}

export default async function ProductsPage() {
  const [products, materials] = await Promise.all([getProducts(), getMaterials()])
  return (
    <PageFont text={'产品商品定制素材' + products.map((p) => p.title).join('')}>
      <PageIntro eyebrow="Products" title="产品">
        现货商品可以直接在微店选购；定制素材可以用到你的礼品上，做成专属的一套。
      </PageIntro>
      <ProductTabs active="products" counts={{ products: products.length, materials: materials.length }} />
      <section className="container-page pt-12 md:pt-20">
        {products.length ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8 md:gap-y-16">
            {products.map((p, i) => (
              <li key={p.id}>
                <ProductCard product={p} index={i} sizes="(min-width: 768px) 30vw, 50vw" priority={i < 3} headingLevel="h2" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-20 text-center text-muted">商品正在上架中，敬请期待。</p>
        )}
      </section>
    </PageFont>
  )
}
