export const navItems = [
  { href: '/works', label: '案例', en: 'Cases', also: ['/collections'] },
  { href: '/products', label: '产品', en: 'Products', also: ['/materials'] },
  { href: '/services', label: '服务', en: 'Services', also: [] },
  { href: '/journal', label: '文章', en: 'Journal', also: [] },
  { href: '/about', label: '关于', en: 'About', also: [] },
  { href: '/contact', label: '联系', en: 'Contact', also: [] },
] as const

/** 当前页面是否属于这个栏目（含子页面，如 /materials 属于「产品」、/collections 属于「案例」） */
export function isActive(item: (typeof navItems)[number], pathname: string) {
  return [item.href, ...item.also].some((h) => pathname === h || pathname.startsWith(h + '/'))
}
