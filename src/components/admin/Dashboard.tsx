import type { BasePayload } from 'payload'

type Props = { payload?: BasePayload; user?: { name?: string | null; email?: string | null } | null }

const ADMIN = '/admin'

/**
 * 后台首页最上方：常用操作。把最常做的几件事放在一眼能看到的地方，
 * 不用先弄明白左侧菜单的结构。
 */
export async function Dashboard({ payload, user }: Props) {
  let unread = 0
  try {
    if (payload) unread = (await payload.count({ collection: 'messages', where: { handled: { not_equals: true } } })).totalDocs
  } catch {}

  const actions = [
    { href: `${ADMIN}/collections/works/create`, title: '添加案例', note: '上传图片、写介绍、选边框' },
    { href: `${ADMIN}/collections/products/create`, title: '添加商品', note: '价格、图片和微店链接' },
    { href: `${ADMIN}/globals/site-settings`, title: '布置首页展厅', note: '挑选走廊上挂的展品' },
    {
      href: `${ADMIN}/collections/messages`,
      title: unread ? `处理留言 · ${unread} 条未处理` : '查看留言',
      note: unread ? '访客在联系页留下的需求' : '暂时没有新留言',
      badge: unread > 0,
    },
  ]
  const hello = user?.name || user?.email?.split('@')[0] || ''

  return (
    <section className="feiran-dash">
      <div className="feiran-dash__head">
        <div>
          <h1 className="feiran-dash__title">{hello ? `你好，${hello}` : '你好'}</h1>
          <p className="feiran-dash__lede">改完内容点右上角「保存」，网站马上更新。列表里拖动左侧把手就能调整网站上的顺序。</p>
        </div>
        <a className="feiran-dash__site" href="/" target="_blank" rel="noopener">
          打开网站 ↗
        </a>
      </div>
      <ul className="feiran-dash__grid">
        {actions.map((a) => (
          <li key={a.href}>
            <a className={`feiran-dash__card${a.badge ? ' has-badge' : ''}`} href={a.href}>
              <span className="feiran-dash__card-title">{a.title}</span>
              <span className="feiran-dash__card-note">{a.note}</span>
            </a>
          </li>
        ))}
      </ul>
      <h2 className="feiran-dash__all">全部内容</h2>
    </section>
  )
}
