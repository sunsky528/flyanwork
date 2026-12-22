import { notFound } from 'next/navigation'

// 任何未匹配的地址都显示品牌化的 404 页面
export default function CatchAll() {
  notFound()
}
