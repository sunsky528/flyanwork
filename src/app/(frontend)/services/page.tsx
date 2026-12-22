import type { Metadata } from 'next'
import Link from 'next/link'
import { CmsImage } from '@/components/CmsImage'
import { ArrowRight, serviceIcon } from '@/components/Icons'
import { PageFont } from '@/components/PageFont'
import { Phrase } from '@/components/Phrase'
import { PageIntro } from '@/components/SectionHeading'
import { asMedia, getServices } from '@/lib/payload'

export const metadata: Metadata = {
  title: '服务',
  description: '专项策划、多元化设计、供应链落地与数字化服务：从策划到交付的一站式文创礼品定制。',
  alternates: { canonical: '/services' },
}

export default async function ServicesPage() {
  const services = await getServices()
  return (
    <PageFont text={'服务把下一次活动、礼赠或 IP 更新做成可沉淀的内容资产。' + services.map((s) => s.title).join('')}>
      <PageIntro eyebrow="Service Matrix" title="服务">
        四项能力，连接创意、工艺和交付。从需求梳理、创意设计、打样生产到交付售后，一个团队全程负责。
      </PageIntro>

      <section className="container-page">
        <div className="border-t border-line">
          {services.map((s, i) => {
            const img = asMedia(s.image)
            const Icon = serviceIcon[s.icon ?? 'gift'] ?? serviceIcon.gift
            return (
              <article
                key={s.id}
                id={String(s.id)}
                className="grid scroll-mt-28 gap-6 border-b border-line py-12 md:grid-cols-12 md:gap-8 md:py-20"
                data-reveal
              >
                <div className="md:col-span-1">
                  <span className="font-latin-only text-sm text-muted">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <div className="md:col-span-5 lg:col-span-4">
                  <span className="mb-6 grid size-12 place-items-center rounded-full bg-clay-soft text-clay-deep">
                    <Icon width={22} height={22} />
                  </span>
                  <h2 className="text-[1.75rem] leading-snug md:text-[2.125rem]">{s.title}</h2>
                  {s.summary ? <p className="mt-3 text-[1.0625rem] leading-8 text-ink-soft">{s.summary}</p> : null}
                </div>
                <div className="md:col-span-6 md:col-start-7 lg:col-span-6 lg:col-start-7">
                  {img ? (
                    <div className="relative mb-8 aspect-[4/3] overflow-hidden rounded-[6px] bg-paper-deep">
                      <CmsImage media={img} sizes="(min-width: 768px) 45vw, 100vw" />
                    </div>
                  ) : null}
                  {s.description ? (
                    <p className={`whitespace-pre-line text-[0.9375rem] leading-8 text-ink-soft ${img ? '' : 'md:pt-[4.5rem]'}`}>
                      {s.description}
                    </p>
                  ) : null}
                  {s.points?.length ? (
                    <ul className="mt-8 flex flex-wrap gap-2">
                      {s.points.map((p) => (
                        <li key={p} className="rounded-[4px] border border-line px-3 py-1.5 text-sm text-ink-soft">
                          {p}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>

        <div className="mt-20 flex flex-col items-start justify-between gap-6 rounded-[10px] bg-paper-deep/70 p-8 md:flex-row md:items-center md:p-12" data-reveal>
          <div>
            <h2 className="text-2xl md:text-3xl"><Phrase text="把下一次活动、礼赠或 IP 更新做成可沉淀的内容资产。" /></h2>
            <p className="mt-2 text-ink-soft">从初步需求到正式方案，飞然可以先协助梳理预算、场景、人群和交付周期。</p>
          </div>
          <Link href="/contact" className="btn btn-primary shrink-0">
            预约咨询 <ArrowRight width={16} height={16} />
          </Link>
        </div>
      </section>
    </PageFont>
  )
}
