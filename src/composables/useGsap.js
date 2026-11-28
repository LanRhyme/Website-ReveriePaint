import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getLenis } from './useLenis.js'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.config({ ignoreMobileResize: true })
}

let initialized = false
let lenisBound = false

export function initGsapScroll() {
  if (typeof window === 'undefined') return

  const lenis = getLenis()
  if (lenis && !lenisBound) {
    lenis.on('scroll', ScrollTrigger.update)
    lenisBound = true
  }

  if (initialized) return

  // 防止切换后台标签恢复时 GSAP 时间步长跳变
  gsap.ticker.lagSmoothing(0)

  window.addEventListener('lenis:scroll', () => {
    const activeLenis = getLenis()
    if (activeLenis && !lenisBound) {
      activeLenis.on('scroll', ScrollTrigger.update)
      lenisBound = true
    }
    ScrollTrigger.update()
  })

  const refresh = () => ScrollTrigger.refresh()
  if (document.readyState === 'complete') {
    requestAnimationFrame(refresh)
  } else {
    window.addEventListener('load', refresh, { once: true })
  }

  if (document.fonts?.ready) {
    document.fonts.ready.then(refresh)
  }

  initialized = true
}

/**
 * 安全创建带作用域的 GSAP 动画上下文，减弱动效模式直接跳过入场过渡
 */
export function createEditorialContext(rootEl, setupFn) {
  if (typeof window === 'undefined' || !rootEl) return null
  return gsap.context(() => {
    setupFn(prefersReducedMotion())
  }, rootEl)
}

export function isFineHoverPointer(e) {
  if (typeof window === 'undefined') return false
  if (e) {
    if (e.pointerType && e.pointerType !== 'mouse') return false
    if ('sourceCapabilities' in e && e.sourceCapabilities?.firesTouchEvents) return false
  }
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export { gsap, ScrollTrigger }
