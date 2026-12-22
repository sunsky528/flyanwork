import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { zh } from '@payloadcms/translations/languages/zh'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Works } from './collections/Works'
import { CaseSets } from './collections/CaseSets'
import { Products } from './collections/Products'
import { Materials } from './collections/Materials'
import { Services } from './collections/Services'
import { Posts } from './collections/Posts'
import { Messages } from './collections/Messages'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      title: '网站管理后台',
      titleSuffix: ' · 飞然后台',
      description: '飞然网站内容管理',
      icons: [{ rel: 'icon', type: 'image/png', url: '/brand/feiran-logo.png' }],
      openGraph: { title: '飞然 · 网站管理后台', description: '飞然网站内容管理', images: [{ url: '/brand/feiran-logo.png' }] },
    },
    components: {
      // 登录页与左上角用飞然的标志，替换 Payload 的标识
      graphics: {
        Logo: '/components/admin/Brand#BrandLogo',
        Icon: '/components/admin/Brand#BrandIcon',
      },
      beforeDashboard: ['/components/admin/Dashboard#Dashboard'],
    },
    avatar: 'default', // 不用 Gravatar（国内常被墙）
    importMap: { baseDir: path.resolve(dirname) },
    dateFormat: 'yyyy-MM-dd HH:mm',
  },
  i18n: {
    supportedLanguages: { zh },
    fallbackLanguage: 'zh',
  },
  collections: [Works, CaseSets, Products, Materials, Services, Posts, Messages, Media, Users],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL || '',
    },
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins: [
    vercelBlobStorage({
      // 线上（存在 BLOB_READ_WRITE_TOKEN）使用 Vercel Blob；本地开发存到 ./media
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: { disablePayloadAccessControl: true } },
      token: process.env.BLOB_READ_WRITE_TOKEN,
      addRandomSuffix: true,
      // 本地（未启用 Blob）与线上保持相同的数据库结构，迁移文件才能通用
      alwaysInsertFields: true,
      // 浏览器直传 Blob，绕过 Vercel 函数 4.5MB 的请求体限制（手机原图常超过这个大小）
      clientUploads: true,
    }),
  ],
})
