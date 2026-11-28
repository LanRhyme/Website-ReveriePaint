<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { gsap, createEditorialContext } from '../composables/useGsap.js'
import { useI18n } from '../composables/useI18n.js'

const { t } = useI18n()
const pillars = computed(() => t('origin.pillars') || [])
const originRef = ref(null)
let ctx = null

onMounted(() => {
  if (!originRef.value) return
  ctx = createEditorialContext(originRef.value, (reduced) => {
    if (reduced) return
    gsap.fromTo(
      '.origin-pillar',
      { opacity: 0, y: 14 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.origin-pillars', start: 'top 86%', once: true }
      }
    )
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>

<template>
  <section id="origin" ref="originRef" class="origin">
    <div class="shell">
      <header class="atelier-head">
        <h2 class="h-editorial">{{ t('origin.title') }}</h2>
        <p class="atelier-sub lede">{{ t('origin.sub') }}</p>
      </header>

      <div class="origin-pillars">
        <article v-for="(p, i) in pillars" :key="i" class="origin-pillar">
          <h3>{{ p.title }}</h3>
          <p class="body-text">{{ p.desc }}</p>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.origin {
  position: relative;
  padding-top: clamp(32px, 4.5vh, 56px);
  padding-bottom: clamp(44px, 6vh, 72px);
}

.origin-pillars {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  column-gap: clamp(24px, 3vw, 44px);
}

.origin-pillar {
  padding-top: 20px;
  border-top: 1px solid var(--line);
}

.origin-pillar h3 {
  font-size: 1rem;
  font-weight: 500;
  color: var(--ink);
}

.origin-pillar p {
  margin-top: 10px;
  font-size: 0.875rem;
  line-height: 1.8;
  color: var(--ink-mid);
}

@media (max-width: 840px) {
  .origin {
    padding: 36px 0 44px;
  }
  .origin-pillars {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 20px;
  }
  .origin-pillar {
    padding-top: 18px;
  }
}
</style>
