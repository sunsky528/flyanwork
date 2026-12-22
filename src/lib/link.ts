import type { FieldHook, TextFieldSingleValidation } from 'payload'

// 只认 ASCII：微店等平台的分享文字里，网址后面常常直接跟着中文
const URL_IN_TEXT = /https?:\/\/[\x21-\x7e]+/i

/** 链接输入框：可以粘贴整段分享文字，保存时只留下网址 */
export const validateLink: TextFieldSingleValidation = (value) =>
  !value || URL_IN_TEXT.test(value) || '没有找到网址，请粘贴以 https:// 开头的链接'

// 这个钩子先于校验执行：找不到网址时要保留原文，否则会被悄悄清空而不报错
export const extractLink: FieldHook = ({ value }) =>
  typeof value === 'string' ? (value.match(URL_IN_TEXT)?.[0] ?? value) : value
