<script setup>
// 文创推荐 - 我们的作品 + 值得关注
import { onMounted } from 'vue'

// 我们的作品
const works = [
  { name: '中科大蜗壳系列', client: '中国科学技术大学', desc: '校徽徽章、学霸套装、新生礼盒' },
  { name: '武汉大学文创', client: '武汉大学', desc: '毕业季系列、樱花IP周边、校庆纪念品' },
  { name: '国轩高科企业文创', client: '国轩高科', desc: '企业礼盒、办公用品、IP周边' },
  { name: '包公IP延展系列', client: '自主IP', desc: '冰箱贴、帆布袋、手办、文创礼盒' },
  { name: '高速集团办公套装', client: '安徽高速集团', desc: '办公文创、IP潮玩、节庆礼品' },
  { name: '蚌埠医学院百年校庆', client: '蚌埠医学院', desc: '校庆纪念品、校友礼盒、文创周边' }
]

// 值得关注
const watches = [
  { name: '茶颜悦色 × 岳麓书院联名', reason: '文化IP与茶饮品牌的完美跨界', source: '品牌联名' },
  { name: '故宫文具系列', reason: '传统文化IP的文具品类标杆', source: '产品参考' },
  { name: '甘肃博物馆"马踏飞燕"玩偶', reason: '丑萌IP的出圈教科书', source: '营销案例' },
  { name: '《文创产品开发实战》课程', reason: '高校文创开发方法论系统课', source: '知识学习' }
]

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
  document.querySelectorAll('.recommend .reveal').forEach((el) => observer.observe(el))
})
</script>

<template>
  <section class="recommend" id="recommend">
    <div class="container">
      <div class="section-header reveal">
        <div class="section-label mono">PORTFOLIO</div>
        <h2 class="section-title serif">文创推荐</h2>
        <p class="section-subtitle">我们做过的好产品，和值得关注的文创好物</p>
      </div>

      <!-- 子区域A：我们的作品 -->
      <h3 class="sub-section-title reveal">我们的作品</h3>
      <div class="works-grid">
        <div
          v-for="(work, index) in works"
          :key="'work-' + index"
          class="work-card reveal"
        >
          <div class="work-cover"><span>产品图</span></div>
          <div class="work-body">
            <h4 class="work-name">{{ work.name }}</h4>
            <p class="work-client mono">{{ work.client }}</p>
            <p class="work-desc">{{ work.desc }}</p>
          </div>
        </div>
      </div>

      <!-- 子区域B：值得关注 -->
      <h3 class="sub-section-title reveal">值得关注</h3>
      <div class="watch-list reveal">
        <div
          v-for="(item, index) in watches"
          :key="'watch-' + index"
          class="watch-item"
        >
          <span class="watch-name">{{ item.name }}</span>
          <span class="watch-reason">{{ item.reason }}</span>
          <span class="watch-source mono">{{ item.source }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.recommend {
  border-top: 1px solid var(--line);
}

.works-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--card-gap);
  margin-bottom: 72px;
}

.work-card {
  background: var(--bg-elevated);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  transition: all 0.4s ease;
  cursor: pointer;
}

.work-card:hover {
  border-color: var(--line-strong);
  transform: translateY(-3px);
}

.work-cover {
  height: 150px;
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

.work-cover::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: 
    linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
  background-size: 24px 24px;
}

.work-cover span {
  position: relative;
  z-index: 1;
}

.work-body {
  padding: 20px;
}

.work-name {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 4px;
  transition: color 0.3s ease;
}

.work-card:hover .work-name {
  color: var(--accent);
}

.work-client {
  font-size: 12px;
  color: var(--accent);
  margin-bottom: 8px;
}

.work-desc {
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.6;
}

/* 值得关注列表 */
.watch-list {
  background: var(--bg-elevated);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
}

.watch-item {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--line);
  transition: all 0.3s ease;
}

.watch-item:last-child {
  border-bottom: none;
}

.watch-item:hover {
  background: var(--bg-card);
  padding-left: 28px;
}

.watch-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  flex-shrink: 0;
  min-width: 200px;
}

.watch-reason {
  font-size: 13px;
  color: var(--text-secondary);
  flex: 1;
}

.watch-source {
  display: inline-block;
  padding: 3px 10px;
  background: rgba(255,255,255,0.03);
  color: var(--text-muted);
  font-size: 11px;
  border-radius: 3px;
  border: 1px solid var(--line);
  flex-shrink: 0;
}

/* 平板端 */
@media (max-width: 1023px) {
  .works-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* 移动端 */
@media (max-width: 767px) {
  .works-grid {
    grid-template-columns: 1fr;
  }

  .watch-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .watch-name {
    min-width: auto;
  }
}
</style>
