<script setup>
// 公众号精选 - 文章卡片网格
import { ref, onMounted } from 'vue'

// 文章数据
const articles = ref([
  {
    tag: '项目复盘',
    title: '国轩高科企业文创：从品牌基因到产品落地的全流程拆解',
    summary: '我们如何将国轩高科的Logo基因、汉文化元素与现代产品工艺融合，完成一套完整的企业文创体系...',
    date: '2026.07'
  },
  {
    tag: '项目复盘',
    title: '中科大蜗壳IP：一个校园IP如何从0到1占领学生心智',
    summary: '蜗壳系列从IP原型设计到产品落地，经历了哪些关键决策？每一步踩了什么坑？...',
    date: '2026.06'
  },
  {
    tag: '行业观察',
    title: '做企业文创定制的人，为什么做着做着就想开文创店？',
    summary: '从B端项目制到C端零售，中间的鸿沟比你想象的大得多。用真实数据告诉你为什么不该冲动...',
    date: '2026.07'
  },
  {
    tag: '项目复盘',
    title: '武汉大学下半年文创策划：4个方向的创意推演',
    summary: '从楚文化到樱花IP，从毕业季到校庆礼，武大文创的四个推进方向...',
    date: '2026.06'
  },
  {
    tag: '行业观察',
    title: '高校文创开发的10维度文化扫描法：系统化挖掘IP素材',
    summary: '如何用10个维度穷尽一所高校的文化资源？这套方法论已经在8所高校验证过...',
    date: '2026.07'
  },
  {
    tag: '项目复盘',
    title: '包公IP新增品类：从设计方案到打样落地的全记录',
    summary: '包公IP延展产品的设计评审、供应商对接、打样反馈全流程复盘...',
    date: '2026.06'
  }
])

// 滚动淡入动画
onMounted(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible')
          observer.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  )
  document.querySelectorAll('.articles .reveal').forEach((el) => observer.observe(el))
})
</script>

<template>
  <section class="articles" id="articles">
    <div class="container">
      <div class="section-header reveal">
        <div class="section-label mono">JOURNAL</div>
        <h2 class="section-title serif">公众号精选</h2>
        <p class="section-subtitle">项目复盘 · 行业观察 · 实战经验</p>
      </div>
      <div class="articles-grid">
        <article
          v-for="(article, index) in articles"
          :key="index"
          class="article-card reveal"
        >
          <div class="article-cover">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <path d="M21 15l-5-5L5 21"/>
            </svg>
            <span>文章配图</span>
          </div>
          <div class="article-body">
            <span class="article-tag mono">{{ article.tag }}</span>
            <h3 class="article-title">{{ article.title }}</h3>
            <p class="article-summary">{{ article.summary }}</p>
            <div class="article-meta">
              <span class="mono">{{ article.date }}</span>
              <a href="javascript:void(0)">阅读原文 →</a>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.articles {
  border-top: 1px solid var(--line);
}

.articles-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--card-gap);
}

.article-card {
  background: var(--bg-elevated);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  transition: all 0.4s ease;
  cursor: pointer;
}

.article-card:hover {
  background: var(--bg-card);
  border-color: var(--line-strong);
  transform: translateY(-3px);
}

.article-cover {
  height: 160px;
  background: var(--bg-base);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 12px;
  border-bottom: 1px solid var(--line);
  position: relative;
  overflow: hidden;
}

.article-cover::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: 
    linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
  background-size: 24px 24px;
}

.article-cover svg {
  width: 32px;
  height: 32px;
  margin-bottom: 6px;
  opacity: 0.3;
  position: relative;
  z-index: 1;
}

.article-cover span {
  position: relative;
  z-index: 1;
}

.article-body {
  padding: 24px;
}

.article-tag {
  display: inline-block;
  padding: 3px 10px;
  background: var(--accent-glow);
  color: var(--accent);
  font-size: 11px;
  border-radius: 3px;
  margin-bottom: 14px;
}

.article-title {
  font-size: 17px;
  font-weight: 500;
  color: var(--text-primary);
  line-height: 1.5;
  margin-bottom: 10px;
  transition: color 0.3s ease;
}

.article-card:hover .article-title {
  color: var(--accent);
}

.article-summary {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.8;
  margin-bottom: 18px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--text-muted);
}

.article-meta a {
  color: var(--accent);
  transition: opacity 0.3s ease;
}

.article-meta a:hover {
  opacity: 0.7;
}

/* 移动端 */
@media (max-width: 767px) {
  .articles-grid {
    grid-template-columns: 1fr;
  }
}
</style>
