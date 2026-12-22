import type { Metadata } from 'next'
import { GalleryPage } from '@/components/gallery/GalleryPage'

export const metadata: Metadata = {
  title: '案例',
  description: '飞然精选案例：高校文创、企业礼品、文化空间与节庆礼盒，从策划到交付的全链路定制。',
  // 内容与首页相同，搜索引擎只收录首页；全部案例的文字列表在 /works/list
  alternates: { canonical: '/' },
}

/** 顶部导航「案例」：与首页同一个展厅。全部案例见 /works/list */
export default function WorksPage() {
  return <GalleryPage />
}
