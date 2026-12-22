/**
 * 品牌中文衬线体（思源宋体 / Noto Serif SC Medium）的“按页子集化”。
 *
 * 完整字体约 15MB；按 Google Fonts 的切片方式，一个页面也要下载 0.5–1MB。
 * 这里在服务端渲染页面时（静态生成 / 后台改内容触发的再生成），只把本页标题等
 * 衬线文字里实际出现的字抽出来，生成十几 KB 的 woff2，内联进页面 HTML：
 * 无额外请求、无字体闪烁，首屏不再被字体拖慢。
 */
import { createHash } from 'crypto'
import { readFile } from 'fs/promises'
import path from 'path'
import subsetFont from 'subset-font'

const FONT_PATH = path.join(process.cwd(), 'fonts', 'NotoSerifSC-Medium.ttf')

let fontBuffer: Promise<Buffer> | null = null
const loadFont = () => (fontBuffer ??= readFile(FONT_PATH))

const cache = new Map<string, Promise<string | null>>()

export const SERIF_FALLBACK =
  "'Songti SC', 'Noto Serif CJK SC', 'Source Han Serif SC', 'STSong', serif"

/** 生成 @font-face CSS（内联 data URL）；失败时返回 null，页面退回系统宋体 */
async function fontFace(family: string, chars: string): Promise<string | null> {
  try {
    const sub = await subsetFont(await loadFont(), chars, { targetFormat: 'woff2' })
    return `@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${sub.toString('base64')}) format('woff2');font-weight:100 900;font-display:block}`
  } catch (err) {
    console.warn('[brandFont] subset failed', err)
    return null
  }
}

/** 收集文本里的字符（去重、排序，保证同样的文字得到同一个子集，便于缓存） */
function uniqueChars(text: string) {
  return [...new Set([...text.replace(/\s+/g, '')])].sort().join('')
}

export async function brandFont(text: string) {
  const chars = uniqueChars(text)
  const hash = createHash('sha1').update(chars).digest('hex').slice(0, 10)
  const family = `bs-${hash}`
  let css = cache.get(hash)
  if (!css) {
    css = chars ? fontFace(family, chars) : Promise.resolve(null)
    cache.set(hash, css)
  }
  return { family, css: await css }
}

/** 完整的衬线字体栈：英文数字用 Newsreader，中文依次用本页子集、全站子集、系统宋体 */
export function serifStack(...families: (string | null | undefined)[]) {
  const cjk = families.filter(Boolean).map((f) => `'${f}'`)
  return ['var(--font-latin)', ...cjk, SERIF_FALLBACK].join(', ')
}

/**
 * 包住一个页面：内联本页子集字体，并把 --font-serif 指向它。
 * `text` 传入本页所有以衬线体显示的文字（标题、作品名、引用等）。
 */
export async function BrandFont({
  text,
  layoutFamily,
  children,
  as: Tag = 'div',
  className,
}: {
  text: string
  layoutFamily?: string
  children: React.ReactNode
  as?: 'div' | 'body'
  className?: string
}) {
  const { family, css } = await brandFont(text)
  const style = { ['--font-serif' as string]: serifStack(css ? family : null, layoutFamily) }
  return (
    <Tag className={className} style={style}>
      {css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null}
      {children}
    </Tag>
  )
}

/** 从 Lexical 富文本里取出会以衬线体显示的文字（标题、引用） */
export function richTextSerifText(data: unknown): string {
  const out: string[] = []
  const walk = (node: unknown, serif: boolean) => {
    if (!node || typeof node !== 'object') return
    const n = node as { type?: string; text?: string; children?: unknown[]; root?: unknown }
    if (n.root) return walk(n.root, false)
    const isSerif = serif || n.type === 'heading' || n.type === 'quote'
    if (isSerif && typeof n.text === 'string') out.push(n.text)
    if (Array.isArray(n.children)) n.children.forEach((c) => walk(c, isSerif))
  }
  walk(data, false)
  return out.join('')
}
