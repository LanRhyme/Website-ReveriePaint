<script setup>
import { onMounted, onUnmounted } from 'vue'
import AppHeader from './components/AppHeader.vue'
import HeroSection from './components/HeroSection.vue'
import FeatureBlocks from './components/FeatureBlocks.vue'
import ColorToolkit from './components/ColorToolkit.vue'
import OriginStory from './components/OriginStory.vue'
import GetSection from './components/GetSection.vue'
import AppFooter from './components/AppFooter.vue'
import FluidCanvas from './components/FluidCanvas.vue'
import { ScrollTrigger, initGsapScroll } from './composables/useGsap.js'
import { getLenis } from './composables/useLenis.js'
import { setChapterTheme, emitScrollMotion, headerDarkRef } from './composables/useAtelierBus.js'

const chapterTriggers = []
let unbindLenisScroll = null
let lastFallbackY = 0
let scrollFallbackRaf = 0

function pushScrollSample(y, velocity = 0) {
  const max = document.documentElement.scrollHeight - window.innerHeight
  const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0
  emitScrollMotion(progress, velocity)
}

function onFallbackScroll() {
  if (scrollFallbackRaf) return
  scrollFallbackRaf = requestAnimationFrame(() => {
    scrollFallbackRaf = 0
    const y = window.scrollY
    const v = y - lastFallbackY
    lastFallbackY = y
    pushScrollSample(y, v)
  })
}

onMounted(() => {
  try {
    initGsapScroll()

    const lenis = getLenis()
    if (lenis) {
      const onLenis = ({ scroll, velocity }) => pushScrollSample(scroll, velocity)
      lenis.on('scroll', onLenis)
      unbindLenisScroll = () => lenis.off('scroll', onLenis)
    } else {
      lastFallbackY = window.scrollY
      window.addEventListener('scroll', onFallbackScroll, { passive: true })
    }

    const chapters = [
      { id: 'top', theme: 'hero' },
      { id: 'features', theme: 'features' },
      { id: 'toolkit', theme: 'toolkit' },
      { id: 'origin', theme: 'origin' },
      { id: 'get', theme: 'get' }
    ]

    chapters.forEach(({ id, theme }) => {
      const el = document.getElementById(id)
      if (!el) return
      chapterTriggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top 45%',
          end: 'bottom 45%',
          onEnter: () => setChapterTheme(theme),
          onEnterBack: () => setChapterTheme(theme)
        })
      )
    })

    requestAnimationFrame(() => ScrollTrigger.refresh())
  } catch (err) {
    console.error('[gsap] init failed', err)
  }
})

onUnmounted(() => {
  unbindLenisScroll?.()
  window.removeEventListener('scroll', onFallbackScroll)
  if (scrollFallbackRaf) cancelAnimationFrame(scrollFallbackRaf)
  chapterTriggers.forEach((st) => st.kill())
  chapterTriggers.length = 0
  headerDarkRef.value = false
})
</script>

<template>
  <FluidCanvas />
  <AppHeader />

  <main>
    <HeroSection />
    <FeatureBlocks />
    <ColorToolkit />
    <OriginStory />
    <GetSection />
  </main>

  <AppFooter />
</template>
