import assert from 'node:assert/strict'
import { test } from 'node:test'
import { toSlug, uniqueSlug } from './slug.ts'

test('网址重复时自动加编号', async () => {
  const used = new Set(['gift-box', 'gift-box-2'])
  const taken = async (s) => used.has(s)
  assert.equal(await uniqueSlug('gift-box', taken), 'gift-box-3')
  assert.equal(await uniqueSlug('tea', taken), 'tea')
  assert.equal(toSlug('Gift Box 礼盒!'), 'gift-box')
})
