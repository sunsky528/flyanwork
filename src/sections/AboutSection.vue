<script setup>
// 关于我 - 左右分栏（个人简介 + 联系方式）
import { onMounted } from 'vue'

// 客户logo数量（占位）
const clientLogos = Array(8).fill('客户logo')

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
  document.querySelectorAll('.about .reveal').forEach((el) => observer.observe(el))
})
</script>

<template>
  <section class="about" id="about">
    <div class="container">
      <div class="section-header reveal">
        <div class="section-label mono">ABOUT</div>
        <h2 class="section-title serif">关于我</h2>
      </div>
      <div class="about-grid">
        <!-- 左侧：个人简介 + 客户logo墙 -->
        <div class="about-left reveal">
          <div class="about-intro">
            <p><strong>何飞</strong>，7年文创行业老兵，合肥飞然信息科技有限公司创始人。</p>
            <p>从2019年开始深耕高校文创与企业礼品定制领域，先后服务过中国科学技术大学、武汉大学、安徽医科大学、奇瑞汽车、安徽高速集团、国轩高科等数十家高校和企业。</p>
            <p>擅长从品牌文化挖掘、IP策划、产品设计到供应链落地的全链路服务。</p>
            <p>经营公众号「文创老兵手记」，分享文创行业的实战经验和行业观察。</p>
            <p>坚信一句话：<span class="accent-text">好的文创产品，不是把logo印在杯子上，而是让产品替品牌讲故事。</span></p>
          </div>
          <div class="client-wall-title mono">合作客户</div>
          <div class="client-wall">
            <div v-for="(logo, index) in clientLogos" :key="index" class="client-logo">{{ logo }}</div>
          </div>
        </div>

        <!-- 右侧：联系方式卡片 -->
        <div class="about-right reveal">
          <div class="contact-card">
            <h3>联系方式</h3>
            <div class="qr-placeholder"><span>微信二维码</span></div>
            <div class="contact-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>
              <span class="contact-item-text">加我微信</span>
            </div>
            <div class="contact-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              <span class="contact-item-text mono">hefei@example.com</span>
            </div>
            <div class="contact-social">
              <div class="social-icon" title="公众号">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>
              </div>
              <div class="social-icon" title="小红书">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v16H4z"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><path d="M8 15c1 1 2 1.5 4 1.5s3-.5 4-1.5"/></svg>
              </div>
            </div>
            <p class="contact-closing">如果您有文创定制需求<br>欢迎随时联系我</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about {
  background: var(--bg-elevated);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.about-grid {
  display: grid;
  grid-template-columns: 60% 40%;
  gap: 56px;
  align-items: flex-start;
}

.about-left .about-intro {
  font-size: 15px;
  color: var(--text-secondary);
  line-height: 2.1;
  margin-bottom: 40px;
}

.about-left .about-intro p {
  margin-bottom: 18px;
}

.about-left .about-intro strong {
  color: var(--text-primary);
  font-weight: 600;
}

.about-left .about-intro .accent-text {
  color: var(--accent);
  font-weight: 500;
}

.client-wall-title {
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 16px;
}

.client-wall {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.client-logo {
  aspect-ratio: 2 / 1;
  background: var(--bg-base);
  border: 1px solid var(--line);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 11px;
  transition: border-color 0.3s ease;
}

.client-logo:hover {
  border-color: var(--accent-dim);
}

/* 右侧联系方式卡片 */
.contact-card {
  background: var(--bg-base);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 32px 28px;
}

.contact-card h3 {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 28px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.contact-card h3::before {
  content: '';
  width: 3px;
  height: 14px;
  background: var(--accent);
  border-radius: 2px;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 22px;
}

.contact-item svg {
  width: 18px;
  height: 18px;
  color: var(--accent);
  flex-shrink: 0;
}

.contact-item-text {
  font-size: 14px;
  color: var(--text-secondary);
}

.qr-placeholder {
  width: 120px;
  height: 120px;
  background: var(--bg-elevated);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 11px;
  text-align: center;
  margin: 0 auto 24px;
  position: relative;
  overflow: hidden;
}

.qr-placeholder::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: 
    linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
  background-size: 12px 12px;
}

.qr-placeholder span {
  position: relative;
  z-index: 1;
}

.contact-social {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  justify-content: center;
}

.social-icon {
  width: 38px;
  height: 38px;
  background: var(--bg-elevated);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  color: var(--text-secondary);
}

.social-icon:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.social-icon svg {
  width: 18px;
  height: 18px;
}

.contact-closing {
  font-size: 13px;
  color: var(--text-muted);
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid var(--line);
  line-height: 1.8;
}

/* 平板端 */
@media (max-width: 1023px) {
  .client-wall {
    grid-template-columns: repeat(3, 1fr);
  }
}

/* 移动端 */
@media (max-width: 767px) {
  .about-grid {
    grid-template-columns: 1fr;
    gap: 40px;
  }

  .client-wall {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
