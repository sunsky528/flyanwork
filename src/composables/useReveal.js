// 滚动淡入指令 - 基于 IntersectionObserver
// 用法：在元素上添加 v-reveal，元素自动获得 .reveal 类，进入视口时添加 .visible
import { onMounted, onUnmounted } from 'vue'

let observer = null
const elements = new Set()

function ensureObserver() {
  if (observer) return observer
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible')
          observer.unobserve(entry.target)
          elements.delete(entry.target)
        }
      })
    },
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  )
  return observer
}

export const vReveal = {
  mounted(el) {
    el.classList.add('reveal')
    onMounted(() => {
      const obs = ensureObserver()
      obs.observe(el)
      elements.add(el)
    })
  },
  unmounted(el) {
    if (observer) observer.unobserve(el)
    elements.delete(el)
  }
}

// 导航栏滚动监听 composable
export function useScrollNavbar() {
  let onScroll = null
  onMounted(() => {
    onScroll = () => {
      const navbar = document.getElementById('navbar')
      if (navbar) {
        if (window.scrollY > 20) {
          navbar.classList.add('scrolled')
        } else {
          navbar.classList.remove('scrolled')
        }
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
  })
  onUnmounted(() => {
    if (onScroll) window.removeEventListener('scroll', onScroll)
  })
}
