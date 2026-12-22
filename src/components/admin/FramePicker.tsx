'use client'

import { FieldDescription, FieldLabel, useConfig, useField, useFormFields } from '@payloadcms/ui'
import type { SelectFieldClientProps } from 'payload'
import { useEffect, useState } from 'react'
import { defaultFrame, frameGroups, frameStyles, resolveFrame, type FrameKind, type FrameStyle } from '@/lib/frames'

type Props = SelectFieldClientProps & {
  /** 内容自己的边框字段：用这件内容的哪个图片字段做小样 */
  imageField?: string
  kind?: FrameKind
  /** 展厅展品行：同一行里的关联字段名（小样用关联内容的封面，「跟随」显示它自己的边框） */
  relationField?: string
}

const KIND: Record<string, FrameKind> = { works: 'work', 'case-sets': 'set', products: 'product', materials: 'material' }

type Linked = { src: string | null; frame: FrameStyle; kind: FrameKind }

/** 预览数据缓存（同一页面里多个字段共用）；几秒后作废，改完封面或边框再回来看到的才是新的 */
const expire = (cache: Map<string, unknown>, key: string) => setTimeout(() => cache.delete(key), 5000)
const mediaCache = new Map<string, Promise<string | null>>()
const docCache = new Map<string, Promise<Linked | null>>()

function idOf(value: unknown): string | null {
  const first = Array.isArray(value) ? value[0] : value
  if (first == null || first === '') return null
  if (typeof first === 'object') {
    const v = first as { id?: unknown; value?: unknown }
    if (v.id != null) return String(v.id)
    if (v.value != null) return idOf(v.value)
    return null
  }
  return String(first)
}

type MediaLike = { url?: string | null; thumbnailURL?: string | null } | number | string | null | undefined
const urlOf = (m: MediaLike) => (m && typeof m === 'object' ? (m.thumbnailURL ?? m.url ?? null) : null)

/** 关联内容的封面：案例 / 商品 / 素材取第一张图；案例集取封面，没有就取第一个案例的图 */
function coverOf(doc: Record<string, unknown>): string | null {
  const images = doc.images as MediaLike[] | undefined
  if (images?.length) return urlOf(images[0])
  const cover = urlOf(doc.cover as MediaLike)
  if (cover) return cover
  const works = doc.works as ({ images?: MediaLike[] } | number)[] | undefined
  for (const w of works ?? []) if (typeof w === 'object' && w.images?.length) return urlOf(w.images[0])
  return null
}

function usePreview(path: string, imageField?: string, relationField?: string): Linked | null {
  const { config } = useConfig()
  const api = `${config.serverURL}${config.routes.api}`
  const siblingPath = relationField ? path.split('.').slice(0, -1).concat(relationField).join('.') : imageField
  const raw = useFormFields(([fields]) => (siblingPath ? fields[siblingPath]?.value : undefined))
  const relationTo = relationField && raw && typeof raw === 'object' ? (raw as { relationTo?: string }).relationTo : undefined
  const id = idOf(raw)
  const [linked, setLinked] = useState<Linked | null>(null)

  useEffect(() => {
    if (!id || (relationField && !relationTo)) {
      setLinked(null)
      return
    }
    let alive = true
    let job: Promise<Linked | null>
    if (relationField && relationTo) {
      const key = `${relationTo}/${id}`
      if (!docCache.has(key)) {
        docCache.set(
          key,
          fetch(`${api}/${relationTo}/${id}?depth=2`, { credentials: 'include' })
            .then((r) => (r.ok ? r.json() : null))
            .then((doc: Record<string, unknown> | null) => {
              if (!doc) return null
              const kind = KIND[relationTo] ?? 'work'
              return { src: coverOf(doc), frame: resolveFrame(kind, doc.frame as string), kind }
            })
            .catch(() => null),
        )
        expire(docCache, key)
      }
      job = docCache.get(key)!
    } else {
      if (!mediaCache.has(id)) {
        mediaCache.set(
          id,
          fetch(`${api}/media/${id}?depth=0`, { credentials: 'include' })
            .then((r) => (r.ok ? r.json() : null))
            .then((doc: MediaLike) => urlOf(doc))
            .catch(() => null),
        )
        expire(mediaCache, id)
      }
      job = mediaCache.get(id)!.then((src) => ({ src, frame: 'black' as FrameStyle, kind: 'work' as FrameKind }))
    }
    job.then((v) => alive && setLinked(v))
    return () => {
      alive = false
    }
  }, [id, relationTo, relationField, api])
  return linked
}

type Tile = { value: string; frame: FrameStyle; label: string; note: string }

/**
 * 展厅边框选择器：每种边框一张小样，直接用内容的封面图预览挂上去的效果。
 * 边框按「木框与卡纸 / 金属框 / 无卡纸 · 现代 / 纸品与展示」分组。
 */
export function FramePicker(props: Props) {
  const { path, field, readOnly, imageField, relationField, kind = 'work' } = props
  const { value, setValue } = useField<string>({ potentiallyStalePath: path })
  const linked = usePreview(path, imageField, relationField)
  const preview = linked?.src ?? null
  const current = value || 'auto'
  const description = typeof field.admin?.description === 'string' ? field.admin.description : undefined
  const labelOf = (f: FrameStyle) => frameStyles.find((s) => s.value === f)?.label ?? ''

  // 「跟随」：内容自己的边框字段跟随类型默认；展厅展品行跟随这件内容自己选的边框
  const follow: Tile = relationField
    ? {
        value: 'auto',
        frame: linked?.frame ?? 'black',
        label: '跟随内容设置',
        note: linked ? `现在是：${labelOf(linked.frame)}` : '先选好展品',
      }
    : { value: 'auto', frame: defaultFrame[kind], label: '跟随类型', note: `默认：${labelOf(defaultFrame[kind])}` }

  const renderTile = (t: Tile) => {
    const selected = current === t.value
    return (
      <button
        key={t.value}
        type="button"
        role="radio"
        aria-checked={selected}
        disabled={readOnly}
        className={`frame-picker__tile${selected ? ' is-selected' : ''}`}
        onClick={() => setValue(t.value)}
      >
        <span className="frame-picker__wall">
          <span className={`fp fp-${t.frame}`}>
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" loading="lazy" />
            ) : (
              <span className="fp-placeholder" />
            )}
          </span>
        </span>
        <span className="frame-picker__label">{t.label}</span>
        <span className="frame-picker__note">{t.note}</span>
      </button>
    )
  }

  return (
    <div className="field-type frame-picker">
      <FieldLabel label={field.label} path={path} />
      {description ? <FieldDescription description={description} path={path} /> : null}
      <div role="radiogroup" aria-label={typeof field.label === 'string' ? field.label : '展厅边框'}>
        <div className="frame-picker__grid">{renderTile(follow)}</div>
        {frameGroups.map((g) => (
          <section key={g.value} className="frame-picker__group">
            <h4 className="frame-picker__group-title">{g.label}</h4>
            <div className="frame-picker__grid">
              {frameStyles
                .filter((f) => f.group === g.value)
                .map((f) => renderTile({ value: f.value, frame: f.value, label: f.label, note: f.note }))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
