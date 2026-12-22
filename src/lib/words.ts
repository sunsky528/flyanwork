const segmenter = new Intl.Segmenter('zh', { granularity: 'word' })
const isSingle = (s: string) => /^\p{Script=Han}$/u.test(s)

/**
 * 把中文标题切成“不该被拆开”的词，供断行使用。
 * 词典里没有的词会被切成单字（礼|盒、亚|克|力），这里把相连的单字合回去；落单的一个字并进前一个词（冰箱|贴）。
 */
export function splitWords(text: string): string[] {
  const out: string[] = []
  let run = 0 // 末尾词由几个连续单字组成；0 表示它是词典里的词
  for (const { segment } of segmenter.segment(text)) {
    if (!isSingle(segment)) {
      if (run === 1 && out.length > 1 && /\p{Script=Han}$/u.test(out[out.length - 2])) out.splice(-2, 2, out.slice(-2).join(''))
      out.push(segment)
      run = 0
    } else if (run) {
      out[out.length - 1] += segment
      run++
    } else {
      out.push(segment)
      run = 1
    }
  }
  if (run === 1 && out.length > 1 && /\p{Script=Han}$/u.test(out[out.length - 2])) out.splice(-2, 2, out.slice(-2).join(''))
  return out
}
