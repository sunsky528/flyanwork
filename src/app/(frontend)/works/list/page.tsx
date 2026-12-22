import type { Metadata } from 'next'
import Link from 'next/link'
import { PageFont } from '@/components/PageFont'
import { PageIntro } from '@/components/SectionHeading'
import { CaseSetCard } from '@/components/Cards'
import { WorkCard } from '@/components/WorkCard'
import { getCaseSets, getWorks } from '@/lib/payload'

export const metadata: Metadata = {
  title: '案例列表',
  description: '飞然精选案例：高校文创、企业礼品、文化空间与节庆礼盒，从策划到交付的全链路定制。',
  alternates: { canonical: '/works/list' },
}

/** 案例的列表视图（默认的「案例」是展厅视图：/works） */
export default async function WorksListPage() {
  const [works, sets] = await Promise.all([getWorks(), getCaseSets()])
  return (
    <PageFont text={'案例案例集全部案例' + works.map((w) => w.title).join('') + sets.map((s) => s.title).join('')}>
      <PageIntro
        eyebrow={`Selected Works · ${String(works.length).padStart(2, '0')}`}
        title="案例"
        aside={
          <div className="view-switch" role="group" aria-label="浏览方式">
            <Link href="/works">展厅</Link>
            <span aria-current="true">列表</span>
          </div>
        }
      >
        从策划、设计、打样到量产交付，每个项目都由一个团队全程负责。点开任意一个案例查看详情；想像逛展一样浏览，切换到「展厅」。
      </PageIntro>
      {sets.length ? (
        <section className="mb-16 md:mb-28" aria-labelledby="sets-heading">
          <div className="container-page">
            <div className="flex items-baseline justify-between border-t border-line pt-6">
              <h2 id="sets-heading" className="font-serif text-xl md:text-2xl">
                案例集
              </h2>
              <span className="font-latin-only text-sm text-muted">Collections · {String(sets.length).padStart(2, '0')}</span>
            </div>
          </div>
          {/* 手机上横向滑动，桌面三列 */}
          <div className="container-page mt-8 max-md:px-0">
            <ul className="snap-row gap-5 max-md:scroll-px-5 max-md:px-5 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible">
              {sets.map((s, i) => (
                <li key={s.id} className="!flex-[0_0_78%] md:!flex-auto" data-reveal style={{ ['--i' as string]: i }}>
                  <CaseSetCard set={s} sizes="(min-width: 768px) 30vw, 78vw" priority={i === 0} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="container-page">
        {sets.length ? (
          <div className="mb-8 flex items-baseline justify-between border-t border-line pt-6 md:mb-12">
            <h2 className="font-serif text-xl md:text-2xl">全部案例</h2>
            <span className="font-latin-only text-sm text-muted">All cases · {String(works.length).padStart(2, '0')}</span>
          </div>
        ) : null}
        {works.length ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8 md:gap-y-16">
            {works.map((w, i) => (
              <li key={w.id}>
                <WorkCard
                  work={w}
                  index={i}
                  sizes="(min-width: 768px) 30vw, 50vw"
                  priority={!sets.length && i < 2}
                  headingLevel={sets.length ? 'h3' : 'h2'}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-20 text-center text-muted">案例正在整理中，敬请期待。</p>
        )}
      </section>
    </PageFont>
  )
}
