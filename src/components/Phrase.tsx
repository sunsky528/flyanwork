import { Fragment } from 'react'
import { splitWords } from '@/lib/words'

/** 只在词与词之间换行，不把一个词拆成两行（小方/本）。卡片标题等普通文字用它 */
export function Words({ text }: { text?: string | null }) {
  if (!text) return null
  return (
    <span className="break-keep wrap-anywhere">
      {splitWords(text).map((w, i) => (
        <Fragment key={i}>
          {i ? <wbr /> : null}
          {w}
        </Fragment>
      ))}
    </span>
  )
}

/**
 * 中文大标题断行：先按标点切成短语，每个短语尽量不被拆开；一行放不下时再按词换行。
 * 站主也可以在文字里直接换行（Shift+Enter 或 \n）来手动指定断行。
 */
export function Phrase({ text }: { text?: string | null }) {
  if (!text) return null
  const lines = text.split(/\n/)
  return (
    <>
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line
            .split(/(?<=[，。、；：！？,.;:!?])/)
            .filter(Boolean)
            .map((chunk, i) => (
              <span key={i} className="inline-block">
                <Words text={chunk} />
              </span>
            ))}
        </span>
      ))}
    </>
  )
}
