import type { Metadata } from 'next'
import { CopyButton } from '@/components/CopyButton'
import { Chat, Mail, Phone, Pin } from '@/components/Icons'
import { PageFont } from '@/components/PageFont'
import { PageIntro } from '@/components/SectionHeading'
import { WeidianCard } from '@/components/WeidianCard'
import { getSettings } from '@/lib/payload'
import { MessageForm } from './MessageForm'

export const metadata: Metadata = {
  title: '联系',
  description: '电话、地址与咨询二维码，或直接留言，预约文创礼品定制咨询。',
  alternates: { canonical: '/contact' },
}

export default async function ContactPage() {
  const s = await getSettings()

  const items = [
    s.wechat && { icon: Chat, label: '微信', value: s.wechat, copy: true },
    s.email && { icon: Mail, label: '邮箱', value: s.email, href: `mailto:${s.email}`, copy: true },
    s.phone && { icon: Phone, label: '电话', value: s.phone, href: `tel:${s.phone.replace(/[^\d+]/g, '')}` },
    s.location && { icon: Pin, label: '地址', value: s.location },
  ].filter(Boolean) as {
    icon: typeof Chat
    label: string
    value: string
    href?: string
    copy?: boolean
  }[]

  return (
    <PageFont text="联系留言">
      <PageIntro eyebrow="Contact" title="联系">
        {s.contactNote}
      </PageIntro>

      <section className="container-page grid gap-16 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-5">
          <ul className="border-t border-line">
            {items.map(({ icon: Icon, label, value, href, copy }) => (
              <li key={label} className="flex items-center gap-4 border-b border-line py-5" data-reveal>
                <Icon width={20} height={20} className="shrink-0 text-muted" />
                <span className="w-12 shrink-0 text-sm text-muted">{label}</span>
                {href ? (
                  <a href={href} className="link-line min-w-0 flex-1 wrap-anywhere">
                    {value}
                  </a>
                ) : (
                  <span className="min-w-0 flex-1 wrap-anywhere">{value}</span>
                )}
                {copy ? (
                  <CopyButton
                    value={value}
                    className="flex shrink-0 items-center gap-1.5 rounded-[4px] px-2 py-1.5 text-xs text-muted transition-colors hover:bg-paper-deep hover:text-ink"
                  />
                ) : null}
              </li>
            ))}
            {s.socialLinks?.map((l) => (
              <li key={l.id ?? l.platform} className="flex items-center gap-4 border-b border-line py-5" data-reveal>
                <span className="w-[calc(20px+3rem+1rem)] shrink-0 text-sm text-muted">{l.platform}</span>
                {l.url ? (
                  <a href={l.url} target="_blank" rel="noopener" className="link-line min-w-0 flex-1 wrap-anywhere">
                    {l.handle || l.url}
                  </a>
                ) : (
                  <span className="min-w-0 flex-1 wrap-anywhere">{l.handle}</span>
                )}
              </li>
            ))}
          </ul>

          <div id="weidian" className="mt-12 scroll-mt-28" data-reveal>
            <WeidianCard settings={s} compact />
          </div>
        </div>

        <div className="md:col-span-6 md:col-start-7">
          <p id="message" className="eyebrow scroll-mt-28">Leave a message</p>
          <h2 className="mb-8 mt-2 text-2xl md:text-3xl">留言</h2>
          <MessageForm />
        </div>
      </section>
    </PageFont>
  )
}
