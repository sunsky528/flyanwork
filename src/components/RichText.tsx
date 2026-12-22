import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { DefaultNodeTypes, SerializedLinkNode } from '@payloadcms/richtext-lexical'
import {
  type JSXConvertersFunction,
  LinkJSXConverter,
  RichText as LexicalRichText,
} from '@payloadcms/richtext-lexical/react'
import type { Media } from '@/payload-types'
import { CmsImage } from './CmsImage'

const internalDocToHref = ({ linkNode }: { linkNode: SerializedLinkNode }) => {
  const doc = linkNode.fields.doc
  if (!doc) return '/'
  const slug = typeof doc.value === 'object' && doc.value && 'slug' in doc.value ? doc.value.slug : ''
  if (doc.relationTo === 'posts') return `/journal/${slug}`
  if (doc.relationTo === 'works') return `/works/${slug}`
  return '/'
}

const converters: JSXConvertersFunction<DefaultNodeTypes> = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({ internalDocToHref }),
  upload: ({ node }) => {
    const media = node.value as Media | number
    if (typeof media !== 'object' || !media?.url || !media.mimeType?.startsWith('image/')) return null
    return (
      <figure>
        <div className="overflow-hidden rounded-[6px] bg-paper-deep">
          <CmsImage media={media} layout="intrinsic" sizes="(min-width: 768px) 720px, 100vw" />
        </div>
        {media.alt ? <figcaption>{media.alt}</figcaption> : null}
      </figure>
    )
  },
})

export function RichText({ data, className = '' }: { data: unknown; className?: string }) {
  if (!data || typeof data !== 'object' || !('root' in data)) return null
  return (
    <LexicalRichText
      data={data as SerializedEditorState}
      converters={converters}
      disableContainer
      className={className}
    />
  )
}

export function RichTextBlock({ data, className = '' }: { data: unknown; className?: string }) {
  return (
    <div className={`prose-cn ${className}`}>
      <RichText data={data} />
    </div>
  )
}
