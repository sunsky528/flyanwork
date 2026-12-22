'use server'

import { payloadClient } from '@/lib/payload'

export type MessageState = { ok: boolean; error?: string } | null

export async function sendMessage(_prev: MessageState, formData: FormData): Promise<MessageState> {
  // 蜜罐字段：真人看不到，机器人会填
  if (formData.get('website')) return { ok: true }

  const name = String(formData.get('name') ?? '').trim().slice(0, 60)
  const contact = String(formData.get('contact') ?? '').trim().slice(0, 120)
  const message = String(formData.get('message') ?? '').trim().slice(0, 2000)

  if (!name || !contact || message.length < 2) {
    return { ok: false, error: '请填写称呼、联系方式和留言内容。' }
  }

  try {
    const payload = await payloadClient()
    await payload.create({
      collection: 'messages',
      data: { name, contact, message },
      context: { disableRevalidate: true },
    })
    return { ok: true }
  } catch (err) {
    console.error(err)
    return { ok: false, error: '提交失败，请稍后再试，或直接通过微信 / 邮箱联系。' }
  }
}
