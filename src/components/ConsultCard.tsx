import Link from 'next/link'
import { ArrowRight } from './Icons'
import { Phrase } from './Phrase'

/** 案例 / 素材详情页的咨询入口：带上主题，联系页的留言框会自动填好 */
export function ConsultCard({ subject, title, body, cta }: { subject: string; title: string; body: string; cta: string }) {
  return (
    <div className="consult">
      <p className="text-xs tracking-[0.24em] text-clay-deep">CONSULT · 预约定制</p>
      <p className="mt-3 font-serif text-xl leading-relaxed md:text-2xl"><Phrase text={title} /></p>
      <p className="mt-2 text-sm leading-7 text-ink-soft">{body}</p>
      <Link href={`/contact?subject=${encodeURIComponent(subject)}#message`} className="btn btn-primary mt-6">
        {cta}
        <ArrowRight width={16} height={16} />
      </Link>
    </div>
  )
}
