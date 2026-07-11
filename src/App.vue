<script setup>
// 应用根组件 - 组合所有板块
import TheNavbar from './components/TheNavbar.vue'
import HeroSection from './sections/HeroSection.vue'
import ArticlesSection from './sections/ArticlesSection.vue'
import ToolsSection from './sections/ToolsSection.vue'
import RecommendSection from './sections/RecommendSection.vue'
import AboutSection from './sections/AboutSection.vue'
import TheFooter from './components/TheFooter.vue'

// 平滑滚动到指定板块（供子组件通过 emit 调用）
function scrollToSection(id) {
  const target = document.getElementById(id)
  if (target) {
    const offset = 60
    const top = target.getBoundingClientRect().top + window.pageYOffset - offset
    window.scrollTo({ top, behavior: 'smooth' })
  }
}
</script>

<template>
  <TheNavbar @navigate="scrollToSection" />
  <main>
    <HeroSection @navigate="scrollToSection" />
    <ArticlesSection />
    <ToolsSection />
    <RecommendSection />
    <AboutSection />
  </main>
  <TheFooter />
</template>
