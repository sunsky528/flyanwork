/**
 * 首页展厅的环境判断与 WebGL 上下文创建。
 * 这个文件不依赖 three.js，可以在 three.js 下载之前就决定走 3D 还是平面作品墙。
 */

type GalleryImage = { src: string; srcSmall?: string }

const SMALL_QUERY = '(max-width: 819px), (orientation: portrait) and (max-width: 1100px)'

/** 手机或竖屏平板：贴图用小图、关闭倒影和多重采样 */
export const isSmallViewport = () => window.matchMedia(SMALL_QUERY).matches

/** 画布像素密度上限：手机 1.5，其余 2 */
export const glPixelRatio = () => Math.min(window.devicePixelRatio, isSmallViewport() ? 1.5 : 2)

/** 与 3D 展厅的取图规则一致：手机 / 竖屏平板用 828 宽，其余用 1080 宽 */
export const imageSrcSet = (image: GalleryImage) =>
  image.srcSmall ? `${image.srcSmall} 828w, ${image.src} 1080w` : `${image.src} 1080w`

export const firstImageSizes =
  '(max-width: 819px) 276px, (orientation: portrait) and (max-width: 1100px) 276px, 1080px'

/**
 * 直接创建展厅要用的 WebGL2 上下文（之后原样交给 three.js，不会重复创建）。
 * 没有 GPU 加速（软件渲染）或不支持 WebGL2 时返回 null，调用方改用平面作品墙——
 * 这样连 three.js 都不用下载。
 */
export function createGlContext(container: HTMLElement) {
  try {
    const canvas = document.createElement('canvas')
    // 在创建上下文之前就设成最终尺寸，避免创建后再重新分配一次绘图缓冲（很慢）
    canvas.width = Math.max(1, Math.floor(container.clientWidth * glPixelRatio()))
    canvas.height = Math.max(1, Math.floor(container.clientHeight * glPixelRatio()))
    // 与 three.js 默认的上下文参数保持一致
    const context = canvas.getContext('webgl2', {
      alpha: false,
      depth: true,
      stencil: false,
      antialias: !isSmallViewport(),
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
      // 软件渲染时 3D 会很卡，直接改用平面作品墙
      failIfMajorPerformanceCaveat: true,
    })
    return context ? { canvas, context } : null
  } catch {
    return null
  }
}
