'use client'

import { useConfig, useRowLabel } from '@payloadcms/ui'
import { useEffect, useState } from 'react'
import { frameLabel, isFrameStyle } from '@/lib/frames'

const TYPES: Record<string, { label: string; tone: string }> = {
  works: { label: '案例', tone: 'work' },
  'case-sets': { label: '案例集', tone: 'set' },
  products: { label: '商品', tone: 'product' },
  materials: { label: '定制素材', tone: 'material' },
}

type Row = { item?: { relationTo?: string; value?: unknown } | null; frame?: string | null }

const titleCache = new Map<string, Promise<{ title: string; hidden: boolean } | null>>()

/** 「展厅展品」每一行的标题：序号 + 类型色标 + 名称 + 单独换过的边框（隐藏了的会标出来） */
export function GalleryRowLabel() {
  const { data, rowNumber } = useRowLabel<Row>()
  const { config } = useConfig()
  const relationTo = data?.item?.relationTo
  const raw = data?.item?.value
  const id = raw && typeof raw === 'object' ? String((raw as { id?: unknown }).id ?? '') : raw != null ? String(raw) : ''
  const [doc, setDoc] = useState<{ title: string; hidden: boolean } | null>(null)

  useEffect(() => {
    if (!relationTo || !id) {
      setDoc(null)
      return
    }
    const key = `${relationTo}/${id}`
    if (!titleCache.has(key)) {
      titleCache.set(
        key,
        fetch(`${config.serverURL}${config.routes.api}/${relationTo}/${id}?depth=0`, { credentials: 'include' })
          .then((r) => (r.ok ? r.json() : null))
          .then((d: { title?: string; visible?: boolean } | null) => (d ? { title: d.title ?? '', hidden: d.visible === false } : null))
          .catch(() => null),
      )
      // 几秒后作废：改完标题或显示状态再回来，看到的才是新的
      setTimeout(() => titleCache.delete(key), 5000)
    }
    let alive = true
    titleCache.get(key)!.then((d) => alive && setDoc(d))
    return () => {
      alive = false
    }
  }, [relationTo, id, config.serverURL, config.routes.api])

  const type = relationTo ? TYPES[relationTo] : undefined
  const num = String((rowNumber ?? 0) + 1).padStart(2, '0')
  return (
    <span className="gallery-row-label">
      <span className="gallery-row-label__num">{num}</span>
      {type ? <span className={`gallery-row-label__type is-${type.tone}`}>{type.label}</span> : null}
      <span className="gallery-row-label__title">{doc?.title || (id ? '…' : '未选择展品')}</span>
      {isFrameStyle(data?.frame) ? <span className="gallery-row-label__frame">{frameLabel(data.frame)}</span> : null}
      {doc?.hidden ? <span className="gallery-row-label__draft">已隐藏 · 不会展出</span> : null}
    </span>
  )
}
