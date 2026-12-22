// 运行：node --test src/lib/*.test.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { splitWords } from './words.ts'

test('词不会被拆开，原文不变', () => {
  const cases = {
    苏大风物打卡精装小方本: ['苏大风物', '打卡', '精装小方本'],
    樱花季亚克力冰箱贴: ['樱花', '季亚克力', '冰箱贴'],
    '从策划到交付，一个团队全程负责': ['从', '策划到', '交付', '，', '一个', '团队', '全程', '负责'],
    '¥59 起': ['¥', '59', ' ', '起'],
    '': [],
  }
  for (const [text, words] of Object.entries(cases)) {
    assert.deepEqual(splitWords(text), words)
    assert.equal(splitWords(text).join(''), text)
  }
})
