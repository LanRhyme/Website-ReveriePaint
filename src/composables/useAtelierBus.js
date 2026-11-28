import { ref } from 'vue'

/**
 * 画室全局交互事件总线
 * - 控制顶栏进入深咖暗色带时平滑反色
 * - 通知背景水彩着色器随滚动章节过渡色调
 */
const chapterListeners = new Set()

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
