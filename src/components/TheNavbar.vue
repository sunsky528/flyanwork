<script setup>
// 导航栏组件 - 固定顶部 + 滚动毛玻璃 + 移动端汉堡菜单
import { ref } from 'vue'
import { useScrollNavbar } from '../composables/useReveal'

const emit = defineEmits(['navigate'])

const menuActive = ref(false)

// 导航链接
const navLinks = [
  { id: 'hero', label: '首页' },
  { id: 'articles', label: '公众号精选' },
  { id: 'tools', label: '常用工具' },
  { id: 'recommend', label: '文创推荐' },
  { id: 'about', label: '关于我' }
]

// 启用导航栏滚动监听
useScrollNavbar()

// 点击导航链接
function handleNavigate(id) {
  emit('navigate', id)
  menuActive.value = false
}

// 切换汉堡菜单
function toggleMenu() {
  menuActive.value = !menuActive.value
}
</script>

<template>
  <header class="navbar" id="navbar">
    <div class="navbar-inner">
      <div class="navbar-logo" @click="handleNavigate('hero')">文创老兵手记</div>
      <nav class="navbar-nav" :class="{ open: menuActive }">
        <a
          v-for="link in navLinks"
          :key="link.id"
          @click="handleNavigate(link.id)"
        >{{ link.label }}</a>
      </nav>
      <button
        class="menu-toggle"
        :class="{ active: menuActive }"
        @click="toggleMenu"
        aria-label="菜单"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  height: 60px;
  transition: background 0.4s ease, border-color 0.4s ease;
  border-bottom: 1px solid transparent;
}

.navbar.scrolled {
  background: rgba(14, 14, 18, 0.8);
  backdrop-filter: blur(16px) saturate(1.2);
  -webkit-backdrop-filter: blur(16px) saturate(1.2);
  border-bottom: 1px solid var(--line);
}

.navbar-inner {
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 var(--container-padding);
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.navbar-logo {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
}

.navbar-logo::before {
  content: '';
  width: 6px;
  height: 6px;
  background: var(--accent);
  border-radius: 50%;
  box-shadow: 0 0 8px var(--accent-glow);
}

.navbar-nav {
  display: flex;
  gap: 36px;
  align-items: center;
}

.navbar-nav a {
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: color 0.3s ease;
  position: relative;
  padding: 4px 0;
}

.navbar-nav a:hover {
  color: var(--accent);
}

.navbar-nav a::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 1px;
  background: var(--accent);
  transition: width 0.4s ease;
}

.navbar-nav a:hover::after {
  width: 100%;
}

.menu-toggle {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
}

.menu-toggle span {
  display: block;
  width: 20px;
  height: 1.5px;
  background: var(--text-primary);
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.menu-toggle.active span:nth-child(1) {
  transform: translateY(6.5px) rotate(45deg);
}
.menu-toggle.active span:nth-child(2) {
  opacity: 0;
}
.menu-toggle.active span:nth-child(3) {
  transform: translateY(-6.5px) rotate(-45deg);
}

/* 移动端 */
@media (max-width: 767px) {
  .menu-toggle {
    display: flex;
  }

  .navbar-nav {
    position: absolute;
    top: 60px;
    left: 0;
    right: 0;
    background: rgba(14, 14, 18, 0.95);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    flex-direction: column;
    gap: 0;
    padding: 16px var(--container-padding);
    border-bottom: 1px solid var(--line);
    transform: translateY(-100%);
    opacity: 0;
    pointer-events: none;
    transition: transform 0.3s ease, opacity 0.3s ease;
  }

  .navbar-nav.open {
    transform: translateY(0);
    opacity: 1;
    pointer-events: auto;
  }

  .navbar-nav a {
    padding: 14px 0;
    border-bottom: 1px solid var(--line);
    width: 100%;
  }

  .navbar-nav a:last-child {
    border-bottom: none;
  }

  .navbar-nav a::after {
    display: none;
  }
}
</style>
