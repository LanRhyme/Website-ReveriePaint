<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { createWatercolorEngine } from '../webgl/watercolorEngine.js'
import { onChapterTheme, onScrollMotion, onPigmentSplash } from '../composables/useAtelierBus.js'

/**
 * 全屏水彩纸感画布
 * - 桌面端精指针 + 支持 WebGL + 非减弱动效：启动 Three.js Ping-Pong FBO 水彩渗墨引擎
 * - 触屏 / 减弱动效 / 无 WebGL：零 rAF 开销的静态暖纸晕染兜底
 */

const hostRef = ref(null)
const fallbackRef = ref(null)
const useStaticFallback = ref(true)

let engine = null
let unsubChapter = null
let unsubScroll = null
let unsubSplash = null
let resizeRaf = 0

const FALLBACK_PALETTE = [
  [158, 128, 102],
  [135, 143, 153],
  [184, 150, 133],
  [138, 148, 128],
  [173, 148, 117],
  [148, 135, 153]
]

const FALLBACK_BLOBS = [
  { x: 0.08, y: 0.04, r: 0.62, ci: 0, a: 0.095 },
  { x: 0.92, y: -0.04, r: 0.54, ci: 1, a: 0.085 },
  { x: 0.24, y: 0.72, r: 0.56, ci: 3, a: 0.075 },
  { x: 0.78, y: 0.58, r: 0.48, ci: 2, a: 0.068 },
  { x: 0.52, y: 0.24, r: 0.44, ci: 5, a: 0.05 },
  { x: 0.06, y: 0.44, r: 0.34, ci: 4, a: 0.045 }
]

function paintStaticFallback() {
  const canvas = fallbackRef.value
  if (!canvas) return
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  const w = window.innerWidth
  const h = window.innerHeight
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`

  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const min = Math.min(w, h)
  FALLBACK_BLOBS.forEach((b) => {
    const r = b.r * min
    const [red, green, blue] = FALLBACK_PALETTE[b.ci]
    const cx = b.x * w
    const cy = b.y * h
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, r)
    grad.addColorStop(0, `rgba(${red},${green},${blue},${b.a})`)
    grad.addColorStop(0.5, `rgba(${red},${green},${blue},${b.a * 0.42})`)
    grad.addColorStop(1, `rgba(${red},${green},${blue},0)`)
    ctx.fillStyle = grad
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
  })
}

function handlePointerMove(e) {
  engine?.onPointerMove(e.clientX, e.clientY)
}

function handleResize() {
  if (resizeRaf) cancelAnimationFrame(resizeRaf)
  resizeRaf = requestAnimationFrame(() => {
    resizeRaf = 0
    if (engine) {
      engine.resize()
    } else if (useStaticFallback.value) {
      paintStaticFallback()
    }
  })
}

onMounted(async () => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

  paintStaticFallback()
  window.addEventListener('resize', handleResize, { passive: true })

  if (finePointer && !reduced && hostRef.value) {
    const instance = await createWatercolorEngine(hostRef.value)
    if (instance) {
      engine = instance
      useStaticFallback.value = false
      window.addEventListener('pointermove', handlePointerMove, { passive: true })
      unsubChapter = onChapterTheme((chapter) => {
        engine?.setChapter(chapter)
      })
      unsubScroll = onScrollMotion((progress, velocity) => {
        engine?.setScrollProgress(progress, velocity)
      })
      unsubSplash = onPigmentSplash((nx, ny, color, radius, strength) => {
        engine?.splash(nx, ny, color, radius, strength)
      })
    }
  }
})

onUnmounted(() => {
  if (resizeRaf) cancelAnimationFrame(resizeRaf)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('pointermove', handlePointerMove)
  unsubChapter?.()
  unsubScroll?.()
  unsubSplash?.()
  engine?.dispose()
  engine = null
})
</script>

<template>
  <div class="paper-wash" aria-hidden="true">
    <div ref="hostRef" class="webgl-host"></div>
    <canvas v-show="useStaticFallback" ref="fallbackRef" class="static-wash"></canvas>
  </div>
</template>

<style scoped>
.paper-wash {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  contain: strict;
  mix-blend-mode: multiply;
}

.webgl-host,
.static-wash {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
}

@media (hover: none) and (pointer: coarse) {
  .paper-wash {
    mix-blend-mode: normal;
    opacity: 0.9;
  }
}
</style>
