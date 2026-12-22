import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { anyone, authenticated } from '../lib/access'
import { blockMediaInUse } from '../hooks/mediaInUse'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

/** 为图片生成一个极小的模糊占位图（base64），前台加载大图前先显示它，避免空白和抖动 */
const generateBlur: CollectionBeforeChangeHook = async ({ data, req }) => {
  const file = req.file
  if (!file || !file.mimetype?.startsWith('image/') || file.mimetype === 'image/svg+xml') return data
  // 普通上传时文件在内存里（data）；浏览器直传 Blob 时 Payload 会把文件取回到临时文件（tempFilePath）
  const input = file.data?.length ? file.data : file.tempFilePath
  if (!input) return data
  try {
    const sharp = (await import('sharp')).default
    const buf = await sharp(input)
      .rotate()
      .resize(20, 20, { fit: 'inside' })
      .webp({ quality: 50 })
      .toBuffer()
    data.blurDataURL = `data:image/webp;base64,${buf.toString('base64')}`
  } catch (err) {
    req.payload.logger.warn({ err, msg: 'blur placeholder failed' })
  }
  return data
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: '图片', plural: '图片库' },
  admin: {
    group: '设置',
    hideAPIURL: true,
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
    description: '所有上传的图片都在这里。建议上传长边 2000 像素左右的 JPG / PNG / WebP；苹果手机的 HEIC 照片请先转成 JPG。',
  },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  upload: {
    // 不收 HEIC 和 SVG：浏览器或图片优化处理不了，传上来网站也显示不出来
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'],
    focalPoint: true,
    crop: true,
    // 后台缩略图走图片优化，列表一页不用下载十几张原图；SVG 不能走优化，直接用原文件
    adminThumbnail: ({ doc }) => {
      if (typeof doc.url !== 'string') return null
      return doc.mimeType === 'image/svg+xml' ? doc.url : `/_next/image?url=${encodeURIComponent(doc.url)}&w=256&q=75`
    },
  },
  hooks: {
    beforeChange: [generateBlur],
    afterChange: [revalidateAfterChange],
    beforeDelete: [blockMediaInUse],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: '图片描述',
      admin: { description: '简单描述图片内容（如“青瓷茶杯侧面”），有助于无障碍访问与搜索引擎。' },
    },
    { name: 'blurDataURL', type: 'text', admin: { hidden: true, disableListColumn: true, disableListFilter: true } },
  ],
}
