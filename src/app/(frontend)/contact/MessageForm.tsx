'use client'

import { useActionState, useEffect, useState } from 'react'
import { ArrowRight, Check } from '@/components/Icons'
import { sendMessage, type MessageState } from './actions'

const field =
  'mt-2 w-full rounded-[4px] border border-line-strong bg-card px-4 py-3 text-base text-ink transition-colors placeholder:text-muted/70 focus:border-ink focus:outline-none'

export function MessageForm() {
  const [state, action, pending] = useActionState<MessageState, FormData>(sendMessage, null)
  // 从案例、素材、商品页点「预约咨询 / 用这个素材定制」过来时，留言框自动带上主题
  const [subject, setSubject] = useState('')
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get('subject')
    if (s) setSubject(`我想咨询「${s.slice(0, 60)}」：\n`)
  }, [])

  if (state?.ok) {
    return (
      <div className="pop-in flex items-start gap-4 rounded-[10px] border border-line bg-card p-8" role="status">
        <span className="pop grid size-10 shrink-0 place-items-center rounded-full bg-clay-soft text-clay-deep">
          <Check width={20} height={20} />
        </span>
        <div>
          <p className="font-serif text-xl">已收到，谢谢你。</p>
          <p className="mt-2 text-ink-soft">我们会在工作日 24 小时内，通过你留下的方式回复。</p>
        </div>
      </div>
    )
  }

  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm text-ink-soft">称呼</span>
          <input name="name" required maxLength={60} autoComplete="name" className={field} placeholder="怎么称呼你" />
        </label>
        <label className="block">
          <span className="text-sm text-ink-soft">联系方式</span>
          <input
            name="contact"
            required
            maxLength={120}
            className={field}
            placeholder="微信 / 手机 / 邮箱"
          />
        </label>
      </div>
      <label className="block">
        <span className="text-sm text-ink-soft">想聊点什么</span>
        <textarea
          key={subject}
          defaultValue={subject}
          name="message"
          required
          rows={5}
          maxLength={2000}
          className={`${field} resize-y leading-7`}
          placeholder="例如：公司年会需要 80 份礼盒，预算每份 200 元左右，12 月中旬要用。"
        />
      </label>
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          网站 <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state?.error ? (
        <p key={state.error} className="pop-in text-sm text-clay-deep" role="alert">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="btn btn-primary w-full disabled:opacity-60 sm:w-auto">
        {pending ? <span aria-hidden className="spinner" /> : null}
        {pending ? '正在发送…' : '发送留言'}
        {!pending ? <ArrowRight width={16} height={16} /> : null}
      </button>
    </form>
  )
}
