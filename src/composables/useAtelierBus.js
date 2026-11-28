import { ref } from 'vue'

/**
 * 画室全局交互事件总线
 * - 控制顶栏进入深咖暗色带时平滑反色
 * - 通知背景水彩着色器随滚动章节过渡色调
 */
const chapterListeners = new Set()
const scrollListeners = new Set()
const splashListeners = new Set()

export const headerDarkRef = ref(false)
export const currentChapterRef = ref('hero')

export function setChapterTheme(theme) {
  if (!theme) return
  currentChapterRef.value = theme
  chapterListeners.forEach((fn) => {
    try {
      fn(theme)
    } catch (err) {
      console.error('[atelierBus] chapter listener failed', err)
    }
  })
}

export function onChapterTheme(fn) {
  chapterListeners.add(fn)
  return () => chapterListeners.delete(fn)
}

export function emitScrollMotion(progress, velocity = 0) {
  scrollListeners.forEach((fn) => {
    try {
      fn(progress, velocity)
    } catch (err) {
      console.error('[atelierBus] scroll listener failed', err)
    }
  })
}

export function onScrollMotion(fn) {
  scrollListeners.add(fn)
  return () => scrollListeners.delete(fn)
}

export function emitPigmentSplash(nx, ny, rgbOrHex, radius = 0.12, strength = 0.42) {
  splashListeners.forEach((fn) => {
    try {
      fn(nx, ny, rgbOrHex, radius, strength)
    } catch (err) {
      console.error('[atelierBus] splash listener failed', err)
    }
  })
}

export function onPigmentSplash(fn) {
  splashListeners.add(fn)
  return () => splashListeners.delete(fn)
}
