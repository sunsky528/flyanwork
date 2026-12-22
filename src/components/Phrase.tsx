/**
 * 中文大标题断行：按标点把句子切成短语，每个短语尽量不被拆开，
 * 避免出现“温 / 柔”这种把一个词劈成两行的情况。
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
                {chunk}
              </span>
            ))}
        </span>
      ))}
    </>
  )
}
