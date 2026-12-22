import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // 中文标题字体子集化（src/lib/brandFont.tsx）：字体文件与 wasm 需要随函数一起部署，供内容更新后的页面再生成使用
  serverExternalPackages: ['subset-font', 'harfbuzzjs', 'fontverter', 'wawoff2'],
  outputFileTracingIncludes: {
    '/**': ['./fonts/**/*'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 85],
    deviceSizes: [420, 640, 828, 1080, 1440, 1920],
    imageSizes: [96, 160, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
    ],
    localPatterns: [{ pathname: '/api/media/file/**' }, { pathname: '/**' }],
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
