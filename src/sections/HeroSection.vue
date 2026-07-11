<script setup>
// Hero 首页区 - 全屏高度 + 标题 + 双按钮 + 跳动箭头
const emit = defineEmits(['navigate'])
</script>

<template>
  <section class="hero" id="hero">
    <div class="hero-tag mono">CREATIVE VETERAN · SINCE 2019</div>
    <h1 class="hero-title serif">7年文创老兵<br>用产品讲述品牌故事</h1>
    <p class="hero-subtitle">服务高校与企业文创定制 · 从IP策划到产品落地的全链路服务商</p>
    <div class="hero-buttons">
      <button class="btn btn-primary mono" @click="emit('navigate', 'recommend')">查看案例</button>
      <button class="btn btn-outline mono" @click="emit('navigate', 'about')">联系我</button>
    </div>
    <div class="hero-arrow" @click="emit('navigate', 'articles')">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 9l6 6 6-6"/>
      </svg>
    </div>
  </section>
</template>

<style scoped>
.hero {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0 var(--container-padding);
  position: relative;
  overflow: hidden;
}

/* Hero 极淡装饰光晕 */
.hero::before {
  content: '';
  position: absolute;
  top: 30%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 600px;
  height: 600px;
  background: radial-gradient(circle, var(--accent-glow) 0%, transparent 60%);
  pointer-events: none;
}

.hero-tag {
  font-size: 11px;
  color: var(--accent);
  margin-bottom: 28px;
  text-transform: uppercase;
  position: relative;
  z-index: 2;
}

.hero-tag::before,
.hero-tag::after {
  content: '';
  display: inline-block;
  width: 24px;
  height: 1px;
  background: var(--accent-dim);
  vertical-align: middle;
  margin: 0 12px;
}

.hero-title {
  font-size: 42px;
  line-height: 1.4;
  color: var(--text-primary);
  margin-bottom: 24px;
  position: relative;
  z-index: 2;
  max-width: 640px;
}

.hero-subtitle {
  font-size: 15px;
  color: var(--text-secondary);
  line-height: 1.9;
  margin-bottom: 44px;
  max-width: 520px;
  position: relative;
  z-index: 2;
}

.hero-buttons {
  display: flex;
  gap: 16px;
  justify-content: center;
  flex-wrap: wrap;
  position: relative;
  z-index: 2;
}

/* Hero底部跳动箭头 */
.hero-arrow {
  position: absolute;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  cursor: pointer;
  animation: bounce 2.5s ease-in-out infinite;
  z-index: 2;
}

.hero-arrow svg {
  width: 22px;
  height: 22px;
  color: var(--text-muted);
}

@keyframes bounce {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(8px); }
}

/* 平板端 */
@media (max-width: 1023px) {
  .hero-title {
    font-size: 34px;
  }
}

/* 移动端 */
@media (max-width: 767px) {
  .hero-title {
    font-size: 28px;
  }

  .hero-tag::before,
  .hero-tag::after {
    width: 16px;
    margin: 0 8px;
  }

  .hero-buttons {
    flex-direction: column;
    width: 100%;
  }

  .hero-buttons .btn {
    width: 100%;
    text-align: center;
  }
}
</style>
