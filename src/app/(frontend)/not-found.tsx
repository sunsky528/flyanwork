import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[60vh] flex-col items-start justify-center py-24">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-title">这一页好像被收起来了</h1>
      <p className="mt-4 text-ink-soft">它可能已经下架，或者地址有误。</p>
      <div className="mt-10 flex gap-3">
        <Link href="/" className="btn btn-primary">回到首页</Link>
        <Link href="/works" className="btn btn-ghost">看看案例</Link>
      </div>
    </section>
  )
}
