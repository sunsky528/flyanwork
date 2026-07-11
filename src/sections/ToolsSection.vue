<script setup>
// 常用工具 - 工具卡片网格
import { onMounted } from 'vue'

const tools = [
  { icon: '🧮', name: '项目成本计算器', desc: '快速估算文创产品的成本和利润空间' },
  { icon: '📋', name: '报价单生成器', desc: '一键生成专业的文创项目报价方案' },
  { icon: '📁', name: '客户资料模板库', desc: '行业分类的客户需求调研模板' },
  { icon: '📝', name: '文创IP自测问卷', desc: '5分钟评估你的文创IP开发潜力' },
  { icon: '📊', name: '高校文创分级评估表', desc: '系统评估高校文创项目的优先级' },
  { icon: '🏭', name: '文创供应商匹配器', desc: '根据需求智能匹配最优供应商' }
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
  document.querySelectorAll('.tools .reveal').forEach((el) => observer.observe(el))
})
</script>

<template>
  <section class="tools" id="tools">
    <div class="container">
      <div class="section-header reveal">
        <div class="section-label mono">TOOLBOX</div>
        <h2 class="section-title serif">常用工具</h2>
        <p class="section-subtitle">提升效率的文创从业者工具箱</p>
      </div>
      <div class="tools-grid">
        <div
          v-for="(tool, index) in tools"
          :key="index"
          class="tool-card reveal"
        >
          <div class="tool-icon">{{ tool.icon }}</div>
          <h3 class="tool-name">{{ tool.name }}</h3>
          <p class="tool-desc">{{ tool.desc }}</p>
          <span class="tool-badge mono">即将上线</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tools {
  background: var(--bg-elevated);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.tools-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--card-gap);
}

.tool-card {
  background: var(--bg-card);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 28px 24px;
  transition: all 0.4s ease;
  position: relative;
}

.tool-card:hover {
  border-color: var(--accent-dim);
  background: var(--bg-base);
}

.tool-card:hover .tool-icon {
  color: var(--accent);
}

.tool-icon {
  font-size: 28px;
  margin-bottom: 18px;
  color: var(--text-secondary);
  transition: color 0.4s ease;
}

.tool-name {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.tool-desc {
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.7;
  margin-bottom: 18px;
}

.tool-badge {
  display: inline-block;
  padding: 3px 10px;
  background: rgba(255,255,255,0.04);
  color: var(--text-muted);
  font-size: 11px;
  border-radius: 3px;
  border: 1px solid var(--line);
}

/* 平板端 */
@media (max-width: 1023px) {
  .tools-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* 移动端 */
@media (max-width: 767px) {
  .tools-grid {
    grid-template-columns: 1fr;
  }
}
</style>
