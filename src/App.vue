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
import { setChapterTheme, headerDarkRef } from './composables/useAtelierBus.js'

const chapterTriggers = []

onMounted(() => {
  try {
    initGsapScroll()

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
  } catch (err) {
    console.error('[gsap] init failed', err)
  }
})

onUnmounted(() => {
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
