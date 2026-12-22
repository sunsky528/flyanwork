import type { Metadata } from 'next'
import { BackLink } from '@/components/NavOrigin'
import { notFound } from 'next/navigation'
import { CmsImage } from '@/components/CmsImage'
import { PageFont } from '@/components/PageFont'
import { Phrase } from '@/components/Phrase'
import { PrevNext, neighbours } from '@/components/PrevNext'
import { RichTextBlock } from '@/components/RichText'
import { WorkCard } from '@/components/WorkCard'
import type { Work } from '@/payload-types'
import { richTextSerifText } from '@/lib/brandFont'
import { asMedia, formatDate, getPostBySlug, getPosts } from '@/lib/payload'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const posts = await getPosts()
  return posts.filter((p) => p.slug).map((p) => ({ slug: p.slug! }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(decodeURIComponent(slug))
  if (!post) return {}
  const cover = asMedia(post.coverImage)
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    alternates: { canonical: `/journal/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt ?? undefined,
      publishedTime: post.publishedAt ?? undefined,
      images: cover?.url ? [cover.url] : undefined,
    },
  }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const [post, all] = await Promise.all([getPostBySlug(decodeURIComponent(slug)), getPosts()])
  if (!post) notFound()
  const { prev, next } = neighbours(all, post)

  const cover = asMedia(post.coverImage)
  // 已删除或已下架的案例不展示（关联可能是 null、id 或草稿状态）
  const related = (post.relatedWorks ?? []).filter(
    (w): w is Work => typeof w === 'object' && w !== null && w.visible !== false,
  )

  const serifText = [post.title, prev?.title, next?.title, '相关案例', ...related.map((w) => w.title), richTextSerifText(post.content)].join('')
  return (
    <PageFont text={serifText}>
    <article className="pt-10 md:pt-16">
      <header className="container-page">
        <div className="intro mx-auto max-w-[42rem]">
          <BackLink fallbackHref="/journal" fallbackLabel="全部文章" style={{ ['--i' as string]: 0 }} />
          <time
            className="mt-10 block font-latin-only text-sm tracking-wider text-muted"
            dateTime={post.publishedAt ?? undefined}
            style={{ ['--i' as string]: 1 }}
          >
            {formatDate(post.publishedAt)}
          </time>
          <h1 className="mt-3 text-[clamp(1.9rem,1.4rem+2.2vw,3rem)] leading-[1.3]" style={{ ['--i' as string]: 2 }}>
            <Phrase text={post.title} />
          </h1>
          {post.excerpt ? (
            <p className="mt-6 text-lg leading-9 text-ink-soft" style={{ ['--i' as string]: 3 }}>
              {post.excerpt}
            </p>
          ) : null}
        </div>
      </header>

      {cover ? (
        <div className="container-page mt-12 md:mt-16">
          <div className="relative mx-auto aspect-[16/10] max-w-5xl overflow-hidden bg-paper-deep max-md:-mx-5 md:rounded-[6px]">
            <CmsImage media={cover} sizes="(min-width: 1024px) 1024px, 100vw" priority />
          </div>
        </div>
      ) : null}

      <div className="container-page mt-12 md:mt-20">
        <RichTextBlock data={post.content} className="mx-auto max-w-[42rem]" />
      </div>

      {related.length ? (
        <section className="container-page mt-24 md:mt-32">
          <div className="mx-auto max-w-5xl border-t border-line pt-14">
            <p className="eyebrow">Works in this story</p>
            <h2 className="mt-2 text-2xl md:text-3xl">相关案例</h2>
            <div className={`mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-8 ${related.length === 2 ? '' : 'md:grid-cols-3'}`}>
              {related.map((w, i) => (
                <WorkCard key={w.id} work={w} index={i} sizes="(min-width: 1024px) 500px, 50vw" />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <div className="container-page">
        <div className="mx-auto max-w-5xl">
          <PrevNext base="/journal" prev={prev} next={next} label="其他文章" />
        </div>
      </div>
    </article>
    </PageFont>
  )
}
