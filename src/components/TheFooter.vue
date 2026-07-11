<script setup>
// 页脚 - 深色背景 + 版权信息
</script>

<template>
  <footer class="footer">
    <div class="footer-inner">
      <span class="mono">&copy;2026 文创老兵手记 · 合肥飞然信息科技有限公司</span>
      <span class="mono">皖ICP备XXXXXXXX号</span>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: var(--bg-base);
  padding: 40px 0;
  border-top: 1px solid var(--line);
}

.footer-inner {
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 var(--container-padding);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--text-muted);
}

.footer-inner span:first-child {
  display: flex;
  align-items: center;
  gap: 8px;
}

.footer-inner span:first-child::before {
  content: '';
  width: 4px;
  height: 4px;
  background: var(--accent);
  border-radius: 50%;
}

/* 移动端 */
@media (max-width: 767px) {
  .footer-inner {
    flex-direction: column;
    gap: 10px;
    text-align: center;
  }

  .footer-inner span:first-child::before {
    display: none;
  }
}
</style>
