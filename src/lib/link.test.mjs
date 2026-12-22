// 运行：node --test src/lib/link.test.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { extractLink, validateLink } from './link.ts'

test('从分享文字里取出网址', () => {
  const get = (value) => extractLink({ value })
  assert.equal(get(' https://weidian.com/item.html?itemID=1 '), 'https://weidian.com/item.html?itemID=1')
  assert.equal(get('【微店】笔记本 https://k.youshop10.com/aB3点击链接购买'), 'https://k.youshop10.com/aB3')
  assert.equal(get(''), '')
  assert.equal(get(undefined), undefined)
})

test('没有网址时提示，留空可以', () => {
  assert.equal(validateLink(''), true)
  assert.equal(validateLink('看看 https://a.com'), true)
  for (const bad of ['weidian.com/x', 'javascript:alert(1)']) assert.equal(typeof validateLink(extractLink({ value: bad })), 'string')
})
