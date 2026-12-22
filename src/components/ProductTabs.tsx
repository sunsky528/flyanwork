import Link from 'next/link'

const tabs = [
  { href: '/products', key: 'products', label: '商品', en: 'Products' },
  { href: '/materials', key: 'materials', label: '定制素材', en: 'Materials' },
] as const

/** 「产品」栏目内的切换：商品 / 定制素材 */
export function ProductTabs({ active, counts }: { active: 'products' | 'materials'; counts: Record<string, number> }) {
  return (
    <nav aria-label="产品分类" className="container-page">
      <ul className="flex gap-8 border-b border-line md:gap-12">
        {tabs.map((t) => (
          <li key={t.key}>
            <Link
              href={t.href}
              aria-current={t.key === active ? 'page' : undefined}
              className="tab-link"
            >
              <span className="font-serif text-lg md:text-xl">{t.label}</span>
              <span className="font-latin-only text-sm text-muted">
                {t.en} · {String(counts[t.key] ?? 0).padStart(2, '0')}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
