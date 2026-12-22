import type { SVGProps } from 'react'

/** 手绘风格的一组小图标，线宽统一 1.6，避免通用图标库的“模板感” */
type P = SVGProps<SVGSVGElement>
const base = (p: P): P => ({
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  ...p,
})

export const ArrowRight = (p: P) => (
  <svg {...base(p)}><path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5" /></svg>
)
export const ArrowLeft = (p: P) => (
  <svg {...base(p)}><path d="M20 12H5M10.5 6.5 5 12l5.5 5.5" /></svg>
)
export const ArrowUpRight = (p: P) => (
  <svg {...base(p)}><path d="M7 17 17 7M8.5 7H17v8.5" /></svg>
)
export const Copy = (p: P) => (
  <svg {...base(p)}><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" /></svg>
)
export const Check = (p: P) => (
  <svg {...base(p)}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
)
export const Menu = (p: P) => (
  <svg {...base(p)}><path d="M4 8h16M4 16h10" /></svg>
)
export const Close = (p: P) => (
  <svg {...base(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>
)
export const Mail = (p: P) => (
  <svg {...base(p)}><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
)
export const Chat = (p: P) => (
  <svg {...base(p)}><path d="M8.5 15.5c-3 0-5-2-5-4.6S6 6.3 9.2 6.3s5.7 2 5.7 4.6-2.5 4.6-5.7 4.6l-2.7 1.6.4-1.9" /><path d="M15.4 9.2c2.8.2 5.1 2 5.1 4.3 0 1.2-.6 2.2-1.6 3l.3 1.7-2.2-1.2c-.5.1-1 .2-1.6.2-1.8 0-3.4-.7-4.3-1.8" /></svg>
)
export const Phone = (p: P) => (
  <svg {...base(p)}><path d="M5.5 4.5h3l1.5 4-2 1.3a10 10 0 0 0 6.2 6.2l1.3-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5C10.6 19.4 4.6 13.4 4 6.1a1.5 1.5 0 0 1 1.5-1.6Z" /></svg>
)
export const Pin = (p: P) => (
  <svg {...base(p)}><path d="M12 20.5s6.5-5.6 6.5-10.6a6.5 6.5 0 0 0-13 0c0 5 6.5 10.6 6.5 10.6Z" /><circle cx="12" cy="10" r="2.3" /></svg>
)
export const Bag = (p: P) => (
  <svg {...base(p)}><path d="M5.5 8.5h13l-1 11h-11l-1-11Z" /><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" /></svg>
)

/* 服务图标 */
export const serviceIcon: Record<string, (p: P) => React.ReactElement> = {
  gift: (p) => (
    <svg {...base(p)}><rect x="4" y="9" width="16" height="11" rx="1" /><path d="M3.5 9h17v-2.5h-17V9ZM12 6.5V20M12 6.5C10.5 3.5 7 3.6 7.4 5.6 7.7 6.8 12 6.5 12 6.5Zm0 0c1.5-3 5-2.9 4.6-.9-.3 1.2-4.6.9-4.6.9Z" /></svg>
  ),
  brush: (p) => (
    <svg {...base(p)}><path d="M14.5 4.5 19.5 9.5 11 18l-5-5 8.5-8.5Z" /><path d="M6 13c-2 .5-2.5 3-2.5 6.5 3.5 0 6-.5 6.5-2.5" /></svg>
  ),
  package: (p) => (
    <svg {...base(p)}><path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4v-9Z" /><path d="m3.5 7.5 8.5 4 8.5-4M12 11.5v9M7.8 5.5l8.4 4" /></svg>
  ),
  handshake: (p) => (
    <svg {...base(p)}><path d="m2.5 11 3.5-4 4 1.5 3-1.5 4.5 1 4 3.5" /><path d="m6 7 1 6.5 4 4c.8.8 2 .8 2.6 0l4-4.5" /><path d="m10 8.5-2 3c-.5.8.3 1.8 1.2 1.4L12 11.5l3.5 3" /></svg>
  ),
  leaf: (p) => (
    <svg {...base(p)}><path d="M5 19c0-8 4.5-13.5 14.5-14-.5 10-6 14.5-14 14Z" /><path d="M5 19 13 11" /></svg>
  ),
  spark: (p) => (
    <svg {...base(p)}><path d="M12 3.5c.6 4.6 3.9 7.9 8.5 8.5-4.6.6-7.9 3.9-8.5 8.5-.6-4.6-3.9-7.9-8.5-8.5 4.6-.6 7.9-3.9 8.5-8.5Z" /></svg>
  ),
}
